"use client"

import { Drawer } from "@base-ui/react/drawer"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { CircleCheckIcon, EllipsisIcon, LoaderCircleIcon, PencilIcon, SendIcon, Trash2Icon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { createClient } from "@/utils/supabase/client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/LanguageContext"
import {
  LISTING_APPROVAL_STATUS_VALUES,
  isListingApprovalSetupMissing,
  isPendingListingApproval,
} from "@/lib/listing-approval"
import {
  hasConflictingUnresolvedListingWrite,
  isAmbiguousListingWriteError,
  OWNED_LISTING_STATUS_ACTIONS,
  parseListingRequiredFieldViolation,
  replayAmbiguousListingWrite,
  shouldRetainUnresolvedListingWrite,
} from "@/lib/listing-integrity.mjs"
import {
  LISTING_WRITE_ACTIONS,
  abortOwnedListingWriteIntent,
  clearListingWriteJournal,
  drainOwnedListingImageCleanup,
  hashListingWriteSignature,
  listingWriteJournalKey,
  prepareListingWriteJournal,
} from "@/lib/listing-write-recovery.mjs"
import { translations } from "@/lib/translations"

export function DashboardListingActions({
  id,
  slug,
  title = "",
  mobile = false,
  status,
  contentRevision = 1,
  submittedForReviewAt = null,
  moderationReviewedAt = null,
}) {
  const router = useRouter()
  const supabase = createClient()
  const { language } = useLanguage()
  const t = translations[language]
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const triggerRef = useRef(null)
  const pendingStatusOperationRef = useRef(null)
  const pendingRetirementOperationRef = useRef(null)
  const isPendingReview = isPendingListingApproval({
    status,
    submittedForReviewAt,
    moderationReviewedAt,
  })
  const canEditListing = !isPendingReview
  const canSubmitForReview =
    status === "draft" || status === LISTING_APPROVAL_STATUS_VALUES.rejected
  const canMarkAsSold = status === "active"
  const canReopenListing = status === "sold"

  async function handleUpdateStatus(action) {
    setIsMenuOpen(false)
    setIsUpdatingStatus(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setIsUpdatingStatus(false)
      router.push("/login")
      return
    }

    if (pendingRetirementOperationRef.current) {
      setIsUpdatingStatus(false)
      toast.error(t.errorGeneric)
      return
    }

    if (hasConflictingUnresolvedListingWrite(pendingStatusOperationRef.current, action)) {
      setIsUpdatingStatus(false)
      toast.error(t.errorGeneric)
      return
    }
    if (pendingStatusOperationRef.current?.action !== action) {
      pendingStatusOperationRef.current = {
        action,
        signature: action,
        operationId: crypto.randomUUID(),
        unresolvedDbOperation: null,
      }
    }
    const operation = pendingStatusOperationRef.current
    const statusWrite = await replayAmbiguousListingWrite(() => supabase.rpc(
      "transition_owned_listing_status_idempotent",
      {
        p_operation_id: operation.operationId,
        p_listing_id: id,
        p_action: action,
      },
    ))
    const { error } = statusWrite

    setIsUpdatingStatus(false)

    if (error) {
      const unresolvedStatus = shouldRetainUnresolvedListingWrite(
        operation,
        "transition",
        statusWrite,
      )
      operation.unresolvedDbOperation = unresolvedStatus ? "transition" : null
      if (!unresolvedStatus && !isAmbiguousListingWriteError(error)) {
        pendingStatusOperationRef.current = null
      }
      if (isListingApprovalSetupMissing(error)) {
        console.error("Listing approval setup is incomplete:", error.message)
        toast.error(t.listingApprovalSetupRequired)
      } else if (parseListingRequiredFieldViolation(error).length > 0) {
        toast.error(t.listingRequiredFieldsUnavailable)
      } else {
        console.error("Failed to update listing status:", error.message)
        toast.error(t.errorGeneric)
      }
      return
    }

    operation.unresolvedDbOperation = null
    pendingStatusOperationRef.current = null
    router.refresh()
  }

  async function handleDelete() {
    setIsDeleting(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setIsDeleting(false)
      setIsDeleteDialogOpen(false)
      router.push("/login")
      return
    }

    if (pendingStatusOperationRef.current) {
      setIsDeleting(false)
      toast.error(t.errorGeneric)
      return
    }

    const signatureHash = await hashListingWriteSignature(JSON.stringify({
      action: LISTING_WRITE_ACTIONS.retire,
      listingId: id,
      contentRevision,
    }))
    const journalKey = listingWriteJournalKey(LISTING_WRITE_ACTIONS.retire, id)
    const imageBucket = supabase.storage.from("listing-images")
    const prepared = await prepareListingWriteJournal({
      supabase,
      bucket: imageBucket,
      storage: globalThis.localStorage,
      key: journalKey,
      action: LISTING_WRITE_ACTIONS.retire,
      signatureHash,
      listingId: id,
      expectedContentRevision: contentRevision,
    })
    if (prepared.error) {
      console.error("Failed to prepare listing retirement:", prepared.error.message)
      setIsDeleting(false)
      toast.error(t.errorGeneric)
      return
    }
    if (prepared.previousCompleted) {
      pendingRetirementOperationRef.current = null
      setIsDeleting(false)
      setIsDeleteDialogOpen(false)
      router.refresh()
      return
    }

    const operation = prepared.entry
    pendingRetirementOperationRef.current = operation
    const retireWrite = await replayAmbiguousListingWrite(() => supabase.rpc(
      "commit_owned_listing_retire_intent",
      {
        p_operation_id: operation.operationId,
        p_signature_hash: signatureHash,
      },
    ))
    if (retireWrite.error) {
      if (!retireWrite.hadAmbiguousAttempt) {
        const aborted = await abortOwnedListingWriteIntent(
          supabase,
          operation.operationId,
          signatureHash,
        )
        if (!aborted.error) {
          clearListingWriteJournal(
            globalThis.localStorage,
            journalKey,
            operation.operationId,
          )
          pendingRetirementOperationRef.current = null
        }
      }
      console.error("Failed to retire listing:", retireWrite.error.message)
      setIsDeleting(false)
      toast.error(t.errorGeneric)
      return
    }

    const cleanupResult = await drainOwnedListingImageCleanup({
      supabase,
      bucket: imageBucket,
    })
    if (cleanupResult.error) {
      console.error("Failed to remove retired listing image files:", cleanupResult.error.message)
      setIsDeleting(false)
      toast.error(t.errorGeneric)
      return
    }

    clearListingWriteJournal(globalThis.localStorage, journalKey, operation.operationId)
    pendingRetirementOperationRef.current = null
    setIsDeleting(false)
    setIsDeleteDialogOpen(false)
    router.refresh()
  }

  const statusAction = canSubmitForReview
    ? { action: OWNED_LISTING_STATUS_ACTIONS.submitForReview, label: status === LISTING_APPROVAL_STATUS_VALUES.rejected ? t.resubmitForReview : t.submitForReview }
    : canMarkAsSold
      ? { action: OWNED_LISTING_STATUS_ACTIONS.markSold, label: t.markAsSold }
      : canReopenListing
        ? { action: OWNED_LISTING_STATUS_ACTIONS.reopenForReview, label: t.reopenListing }
        : null

  const StatusIcon = canMarkAsSold ? CircleCheckIcon : SendIcon
  const Menu = mobile ? Drawer.Root : DropdownMenu
  const trigger = (
    <Button
      ref={triggerRef}
      type="button"
      variant="outline"
      size="icon"
      className="size-[44px] shrink-0 rounded-full bg-white dark:bg-background"
      aria-label={`${isUpdatingStatus ? t.saving : t.actions} — ${title}`}
      disabled={isUpdatingStatus || isDeleting}
    >
      {isUpdatingStatus ? <LoaderCircleIcon className="animate-spin" /> : <EllipsisIcon className="size-5" />}
    </Button>
  )

  function confirmDeletion() {
    setIsMenuOpen(false)
    setIsDeleteDialogOpen(true)
  }

  function closeMenu(event) {
    if (isDeleteDialogOpen) event.preventDefault()
  }

  return (
    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
      <Menu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        {mobile ? (
          <>
            <Drawer.Trigger render={trigger} />
            <Drawer.Portal>
              <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/20 opacity-[calc(1-var(--drawer-swipe-progress,0))] backdrop-blur-xs transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[swiping]:transition-none motion-reduce:transition-none" />
              <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
                <Drawer.Popup
                  data-slot="listing-actions-drawer"
                  finalFocus={isDeleteDialogOpen ? false : triggerRef}
                  className="flex max-h-[85dvh] w-full translate-y-[var(--drawer-swipe-movement-y,0px)] flex-col rounded-t-3xl border-t bg-background px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-foreground outline-none transition-transform duration-200 ease-out data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full data-[swiping]:transition-none motion-reduce:transition-none"
                >
                  <div className="flex shrink-0 touch-none justify-center pt-2 pb-1" aria-hidden="true">
                    <div className="h-1.5 w-12 rounded-full bg-muted-foreground/35" />
                  </div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <Drawer.Title className="line-clamp-2 text-base font-semibold wrap-anywhere">{title}</Drawer.Title>
                    <Drawer.Description className="sr-only">{t.actions}</Drawer.Description>
                    <Drawer.Close
                      aria-label={language === "fr" ? "Fermer" : "Close"}
                      render={<Button variant="ghost" size="icon" className="size-11 rounded-full" />}
                    >
                      <XIcon />
                    </Drawer.Close>
                  </div>
                  <Drawer.Content className="flex flex-col gap-3 overflow-y-auto overscroll-contain">
                    {canEditListing && (
                      <Button asChild variant="outline" className="justify-start px-4">
                        <Link href={`/listings/${slug}/edit`}><PencilIcon />{t.editListing}</Link>
                      </Button>
                    )}
                    {statusAction && (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-12 justify-start px-4 text-left whitespace-normal"
                        onClick={() => handleUpdateStatus(statusAction.action)}
                      >
                        <StatusIcon />{statusAction.label}
                      </Button>
                    )}
                    <Button type="button" variant="destructive" className="justify-start px-4" onClick={confirmDeletion}>
                      <Trash2Icon />{t.delete}
                    </Button>
                  </Drawer.Content>
                </Drawer.Popup>
              </Drawer.Viewport>
            </Drawer.Portal>
          </>
        ) : (
          <>
            <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={6}
              collisionPadding={12}
              onCloseAutoFocus={closeMenu}
              aria-label={`${t.actions} — ${title}`}
              className="w-max min-w-[158px] max-w-[min(280px,calc(100vw-1.5rem))] rounded-xl p-1.5"
            >
              {canEditListing && (
                <DropdownMenuItem asChild className="min-h-[44px] gap-3 text-[14px]">
                  <Link href={`/listings/${slug}/edit`}><PencilIcon />{t.editListing}</Link>
                </DropdownMenuItem>
              )}
              {statusAction && (
                <DropdownMenuItem className="min-h-[44px] gap-3 text-[14px]" onSelect={() => handleUpdateStatus(statusAction.action)}>
                  <StatusIcon />{statusAction.label}
                </DropdownMenuItem>
              )}
              {(canEditListing || statusAction) && <DropdownMenuSeparator />}
              <DropdownMenuItem variant="destructive" className="min-h-[44px] gap-3 text-[14px]" onSelect={confirmDeletion}>
                <Trash2Icon />{t.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </>
        )}
      </Menu>

      <AlertDialogContent onCloseAutoFocus={(event) => {
        event.preventDefault()
        triggerRef.current?.focus()
      }}>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.deleteThisListing}</AlertDialogTitle>
          <AlertDialogDescription>
            {t.deleteListingDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>{t.cancel}</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? t.deleting : t.deleteListing}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
