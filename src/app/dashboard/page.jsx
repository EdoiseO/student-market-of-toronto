import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Settings2Icon, ShieldAlertIcon, UserRoundIcon } from "lucide-react";

import { DashboardTableClient } from "@/components/dashboard-table-client";
import { normalizeCategoryValue } from "@/lib/categories";
import {
  LISTING_APPROVAL_STATUS_VALUES,
  isListingApprovalSetupMissing,
} from "@/lib/listing-approval";
import { formatListingPrice } from "@/lib/listing-price.mjs";
import { translations } from "@/lib/translations";
import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const DASHBOARD_LISTING_SELECT = `
  id,
  slug,
  title,
  price,
  category,
  status,
  content_revision,
  retired_at,
  moderation_feedback,
  moderation_reviewed_at,
  submitted_for_review_at,
  location,
  created_at,
  listing_images (
    image_url,
    position
  )
`;

const DASHBOARD_LISTING_FALLBACK_SELECT = `
  id,
  slug,
  title,
  price,
  category,
  status,
  content_revision,
  location,
  created_at,
  listing_images (
    image_url,
    position
  )
`;

const dashboardTabs = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
  { key: "sold", label: "Sold" },
  { key: LISTING_APPROVAL_STATUS_VALUES.rejected, label: "Rejected" },
  { key: "draft", label: "Draft" },
  { key: "favourite", label: "Favourite" },
];

function normalizeDashboardListing(
  listing,
  language,
  dashboardStatus = listing.status,
  messageCount = 0,
) {
  const numericPrice = listing.price === null || listing.price === undefined
    ? null
    : Number(listing.price);

  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    meta: listing.location ?? "",
    imageUrl: getPrimaryImageUrl(listing.listing_images),
    price: formatListingPrice(numericPrice, language),
    priceValue: Number.isFinite(numericPrice) ? numericPrice : null,
    createdAt: listing.created_at,
    category: normalizeCategoryValue(listing.category),
    status: listing.status,
    contentRevision: Number(listing.content_revision) || 1,
    dashboardStatus,
    moderationFeedback: listing.moderation_feedback ?? null,
    moderationReviewedAt: listing.moderation_reviewed_at ?? null,
    submittedForReviewAt: listing.submitted_for_review_at ?? null,
    messageCount,
  };
}

function getPrimaryImageUrl(listingImages) {
  return (listingImages ?? [])
    .slice()
    .sort((firstImage, secondImage) => firstImage.position - secondImage.position)[0]
    ?.image_url;
}

async function loadDashboardListings(supabase, userId) {
  const primaryResult = await supabase
    .from("listings")
    .select(DASHBOARD_LISTING_SELECT)
    .eq("seller_id", userId)
    .is("retired_at", null)
    .order("created_at", { ascending: false });

  if (!primaryResult.error || !isListingApprovalSetupMissing(primaryResult.error)) {
    return primaryResult;
  }

  return supabase
    .from("listings")
    .select(DASHBOARD_LISTING_FALLBACK_SELECT)
    .eq("seller_id", userId)
    .order("created_at", { ascending: false });
}

export default async function DashboardPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const requestedTab = resolvedSearchParams?.tab ?? "all";
  const currentTab = dashboardTabs.some((tab) => tab.key === requestedTab)
    ? requestedTab
    : "all";

  const cookieStore = await cookies();
  const language = cookieStore.get("language")?.value === "fr" ? "fr" : "en";
  const t = translations[language] || translations.en;
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const shouldLoadFavourites = currentTab === "favourite" || requestedTab === "favourite";

  const [
    { data: myListings, error: listingsError },
    { data: favourites, error: favouritesError },
    { count: favouriteCount = 0, error: favouriteCountError },
    { data: conversations, error: conversationsError },
  ] = await Promise.all([
    loadDashboardListings(supabase, user.id),
    shouldLoadFavourites
      ? supabase
          .from("listing_favourites")
          .select(`
            listing_id,
            listings (
              id,
              slug,
              title,
              price,
              category,
              status,
              location,
              created_at,
              listing_images (
                image_url,
                position
              )
            )
          `)
          .eq("user_id", user.id)
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from("listing_favourites")
      .select("listing_id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("conversations")
      .select("listing_id")
      .eq("seller_id", user.id),
  ]);

  if (listingsError || favouritesError || favouriteCountError || conversationsError) {
    console.error("Dashboard query failed", {
      listingsError,
      favouritesError,
      favouriteCountError,
      conversationsError,
    });
  }

  const contactCountByListingId = (conversations ?? []).reduce((counts, conversation) => {
    counts[conversation.listing_id] = (counts[conversation.listing_id] ?? 0) + 1;
    return counts;
  }, {});

  const ownedItems = (myListings ?? []).map((listing) =>
    normalizeDashboardListing(
      listing,
      language,
      listing.status,
      contactCountByListingId[listing.id] ?? 0,
    )
  );

  const favouriteItems = shouldLoadFavourites
    ? (favourites ?? [])
    .map((favourite) =>
      Array.isArray(favourite.listings)
        ? favourite.listings[0]
        : favourite.listings,
    )
    .filter(Boolean)
    .map((listing) => normalizeDashboardListing(listing, language, "favourite"))
    : [];

  return (
    <main className="min-h-screen bg-zinc-100 p-5 dark:bg-background md:p-6 lg:p-7">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6">
        <Card className="gap-0 rounded-[2rem] border-zinc-200 bg-white py-0 shadow-sm dark:bg-card dark:ring-border">
          <CardHeader className="border-b border-zinc-200 px-4 py-5 dark:border-border lg:px-7">
            <CardTitle className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-foreground lg:text-4xl">
              {t.dashboard}
            </CardTitle>
            <p className="max-w-2xl text-base text-zinc-600 dark:text-muted-foreground">
              {t.dashboardDescription}
            </p>
            <nav aria-label={t.account} className="mt-3 grid grid-cols-1 gap-2 min-[360px]:grid-cols-3 md:hidden">
              <Button asChild variant="outline" className="h-auto min-w-0 justify-start rounded-xl bg-white px-3 py-2 text-xs whitespace-normal min-[360px]:flex-col min-[360px]:justify-center min-[360px]:px-1 dark:bg-background">
                <Link href="/dashboard/profile">
                  <UserRoundIcon className="size-4 shrink-0" />
                  <span className="wrap-anywhere">{t.profile}</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto min-w-0 justify-start rounded-xl bg-white px-3 py-2 text-xs whitespace-normal min-[360px]:flex-col min-[360px]:justify-center min-[360px]:px-1 dark:bg-background">
                <Link href="/dashboard/settings">
                  <Settings2Icon className="size-4 shrink-0" />
                  <span className="wrap-anywhere">{t.settings}</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto min-w-0 justify-start rounded-xl bg-white px-3 py-2 text-xs whitespace-normal min-[360px]:flex-col min-[360px]:justify-center min-[360px]:px-1 dark:bg-background">
                <Link href="/dashboard/standing">
                  <ShieldAlertIcon className="size-4 shrink-0" />
                  <span className="wrap-anywhere">{t.accountStanding}</span>
                </Link>
              </Button>
            </nav>
          </CardHeader>

          <CardContent className="@container/dashboard space-y-5 p-4 pt-1.5 lg:px-8 lg:pb-8">
            <DashboardTableClient
              currentTab={currentTab}
              ownedItems={ownedItems}
              favouriteItems={favouriteItems}
              favouriteCount={favouriteCount}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
