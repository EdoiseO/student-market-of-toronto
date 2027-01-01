import { ChevronRight, Clock3, MapPin, Tag } from "lucide-react";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CollapsibleListingDescription } from "@/components/collapsible-listing-description";
import { FavouriteButton } from "@/components/favourite-button";
import { ListingDescriptionContent } from "@/components/listing-description-content";
import { ListingPhotoCarousel } from "@/components/listing-photo-carousel";
import { ListingMoreButton } from "@/components/listing-more-button";
import { ListingMapActions } from "@/components/listing-map-actions";
import { ProfileAvatar } from "@/components/profile-avatar";
import { SimilarListingsCarousel } from "@/components/similar-listings-carousel";
import { StartConversationButton } from "@/components/start-conversation-button";
import {
  getListingBadgeKey,
  getTranslatedListingBadge,
} from "@/lib/listing-badges";
import { formatListingPrice } from "@/lib/listing-price.mjs";
import { getListingSellerBio } from "@/lib/listing-seller-bio.mjs";
import { getTranslatedConditionLabel } from "@/lib/search-listings";
import { getPreferredMapProvider } from "@/lib/map-links";
import { translations } from "@/lib/translations";
import { createClient } from "@/utils/supabase/server";

function formatDate(dateString, language) {
  return new Intl.DateTimeFormat(language === "fr" ? "fr-CA" : "en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

export default async function ListingDetailPage({ params }) {
  const resolvedParams = await params;
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);
  const supabase = createClient(cookieStore);
  const language = cookieStore.get("language")?.value === "fr" ? "fr" : "en";
  const t = translations[language];
  const preferredMapProvider = getPreferredMapProvider(
    requestHeaders.get("user-agent"),
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select(
      "id, seller_id, slug, title, description, price, category, condition, location, status, created_at, updated_at, previous_price, is_featured, is_negotiable"
    )
    .eq("slug", resolvedParams.slug)
    .single();

  if (listingError || !listing) {
    notFound();
  }

  const [listingImagesResult, sellerResult, favouriteResult] = await Promise.all([
    supabase
      .from("listing_images")
      .select("image_url, position")
      .eq("listing_id", listing.id)
      .order("position", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, first_name, last_name, school, avatar_preset_id, avatar_url, bio, is_public")
      .eq("id", listing.seller_id)
      .maybeSingle(),
    user
      ? supabase
          .from("listing_favourites")
          .select("listing_id")
          .eq("user_id", user.id)
          .eq("listing_id", listing.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const listingImages = listingImagesResult.data ?? [];
  const seller = sellerResult.data ?? null;
  const favourite = favouriteResult.data ?? null;

  const similarRowsResult = await supabase
    .from("listings")
    .select(
      `id,
      seller_id,
      slug,
      title,
      price,
      category,
      location,
      status,
      created_at,
      previous_price,
      is_featured,
      is_negotiable,
      listing_images (
        image_url,
        position
      )`
    )
    .eq("category", listing.category)
    .eq("status", "active")
    .neq("slug", listing.slug)
    .limit(12);

  const similarRows = similarRowsResult.data ?? [];

  const similarSellerIds = [
    ...new Set(similarRows.map((item) => item.seller_id).filter(Boolean)),
  ];

  const similarProfilesResult = similarSellerIds.length
    ? await supabase
        .from("profiles")
        .select("id, school")
        .in("id", similarSellerIds)
    : { data: [] };

  const similarProfiles = similarProfilesResult.data ?? [];

  const schoolBySellerId = new Map(
    similarProfiles.map((profile) => [profile.id, profile.school])
  );

  const sellerName =
    [seller?.first_name, seller?.last_name].filter(Boolean).join(" ").trim() ||
    t.studentSeller;
  const sellerBio = getListingSellerBio(seller);
  const sellerIdentity = (
    <>
      <ProfileAvatar
        email={null}
        name={sellerName}
        avatarPresetId={seller?.avatar_preset_id ?? null}
        avatarUrl={seller?.avatar_url ?? null}
        className="size-11 md:size-14"
      />
      <div className="min-w-0 wrap-anywhere">
        <p className="text-[15px] leading-5 font-semibold text-zinc-950 dark:text-foreground max-[360px]:text-sm max-md:tracking-[-0.015em] md:text-xl md:leading-normal">
          {sellerName}
        </p>
        <p className="mt-0.5 text-xs leading-[17px] text-zinc-500 dark:text-muted-foreground md:mt-0 md:text-sm md:leading-normal">
          {seller?.school || t.torontoStudent}
        </p>
      </div>
    </>
  );

  const photos = listingImages.length
      ? listingImages.map((image, index) => ({
          label: `${t.photo} ${index + 1}`,
          imageUrl: image.image_url,
        }))
    : [{ label: `${t.photo} 1` }];

  const campusLabel = listing.location || seller?.school || t.torontoMeetup;
  const badge = getTranslatedListingBadge(getListingBadgeKey(listing), t);
  const postedDate = formatDate(listing.created_at, language);
  const updatedDate = formatDate(listing.updated_at || listing.created_at, language);
  const initialIsFavourited = Boolean(favourite);

  const similarListings = similarRows.map((item) => ({
    slug: item.slug,
    title: item.title,
    price: formatListingPrice(item.price, language),
    meta:
      schoolBySellerId.get(item.seller_id) || item.location || t.torontoMeetup,
    badge: getListingBadgeKey(item),
    imageUrls: (item.listing_images ?? [])
      .slice()
      .sort(
        (firstImage, secondImage) =>
          firstImage.position - secondImage.position
      )
      .map((image) => image.image_url),
  }));

  return (
    <main className="min-h-screen min-w-0 overflow-x-clip bg-zinc-100 px-4 pt-2 pb-28 dark:bg-background max-md:[&_:is(a,button)]:scroll-mb-[calc(5rem+env(safe-area-inset-bottom))] md:p-8">
      <div className="mx-auto flex min-w-0 w-full max-w-[1440px] flex-col gap-4 md:gap-8">
        <section className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-zinc-200 dark:bg-card dark:ring-border md:p-8">
          <div className="grid grid-cols-1 gap-3 md:gap-8 xl:grid-cols-[minmax(0,1.45fr)_minmax(256px,0.95fr)]">
            <div className="contents xl:flex xl:flex-col xl:gap-5">
              <div className="order-1 min-w-0 xl:order-none">
                <ListingPhotoCarousel photos={photos} title={listing.title} />
              </div>

              <Card className="order-4 hidden rounded-[2rem] border-zinc-200 bg-white py-0 shadow-none dark:bg-card dark:ring-border md:flex xl:order-none">
                <CardHeader className="border-b border-zinc-200 px-4 py-3 dark:border-border md:px-7 md:py-5">
                  <CardTitle className="text-lg text-zinc-950 dark:text-foreground md:text-2xl">
                    {t.description}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 py-4 md:px-7 md:py-6">
                  <ListingDescriptionContent description={listing.description} className="max-w-prose" />
                </CardContent>
              </Card>
            </div>

            <div className="contents xl:flex xl:flex-col xl:gap-5">
              <Card className="order-2 rounded-2xl border-zinc-200 bg-zinc-50 py-0 shadow-none dark:bg-muted/40 dark:ring-border md:rounded-[2rem] xl:order-none">
                <CardContent className="px-3.5 pt-2.5 pb-3.5 md:space-y-6 md:p-7">
                  <div className="-mr-1 flex items-center justify-between gap-1.5 md:mr-0 md:items-start md:gap-4">
                    <div className="min-w-0 flex-1 wrap-anywhere max-md:flex max-md:flex-col max-md:gap-1 md:space-y-3">
                      <Badge
                        variant="outline"
                        className={`w-fit border-zinc-300 bg-white text-[10px] text-zinc-700 dark:border-border dark:bg-background dark:text-foreground md:text-xs ${badge ? "" : "max-md:hidden"}`}
                      >
                        {badge || t.listing}
                      </Badge>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-lg leading-[23px] font-bold md:block md:space-y-2">
                        <h1 className="tracking-[-0.035em] text-zinc-950 dark:text-foreground md:text-4xl md:leading-normal md:font-bold md:tracking-tight">
                          {listing.title}
                        </h1>
                        <p className="text-zinc-900 dark:text-foreground max-md:tracking-[-0.024em] md:text-3xl">
                          {formatListingPrice(listing.price, language)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <div className="hidden md:block">
                        <FavouriteButton
                          listingId={listing.id}
                          initialIsFavourited={initialIsFavourited}
                        />
                      </div>
                      <ListingMoreButton
                        slug={listing.slug}
                        listingId={listing.id}
                        currentUserId={user?.id ?? null}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2.5 border-t border-foreground/15 pt-3 text-xs leading-[17px] text-zinc-900 dark:text-foreground md:mt-0 md:grid md:grid-cols-2 md:items-stretch md:gap-3 md:border-0 md:pt-0">
                    <div className="flex min-w-0 items-center gap-1.5 border-zinc-200 dark:border-border md:block md:rounded-2xl md:border md:bg-white md:p-4 md:dark:bg-background">
                      <MapPin aria-hidden="true" className="size-[15px] shrink-0 text-muted-foreground md:hidden" />
                      <p className="font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-muted-foreground max-md:sr-only md:text-xs">
                        {t.campus}
                      </p>
                      <p className="font-medium wrap-anywhere max-md:text-balance md:mt-2 md:text-base md:leading-normal">
                        {campusLabel}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-full border border-foreground/15 px-2.5 py-[3px] max-md:max-w-[44%] max-md:text-center md:rounded-2xl md:border-zinc-200 md:bg-white md:p-4 md:dark:border-border md:dark:bg-background">
                      <p className="font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-muted-foreground max-md:sr-only md:text-xs">
                        {t.condition}
                      </p>
                      <p className="font-semibold wrap-anywhere md:mt-2 md:text-base md:leading-normal md:font-medium">
                        {getTranslatedConditionLabel(listing.condition, t)}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-center gap-3 max-md:mt-[15px]">
                    <div className="md:hidden">
                      <FavouriteButton
                        listingId={listing.id}
                        initialIsFavourited={initialIsFavourited}
                      />
                    </div>
                    <StartConversationButton
                      listingId={listing.id}
                      listingTitle={listing.title}
                      listingStatus={listing.status}
                      sellerId={listing.seller_id}
                      currentUserId={user?.id ?? null}
                      className="h-auto min-h-11 max-w-full min-w-0 flex-1 py-1 text-center whitespace-normal max-md:leading-4 md:min-h-12 md:flex-none md:py-2"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="order-3 rounded-2xl border-zinc-200 bg-white py-0 shadow-none dark:bg-card dark:ring-border md:rounded-[2rem] xl:order-none">
                <CardContent className="flex flex-col gap-[13px] px-3.5 pt-3 pb-3.5 md:gap-5 md:p-7">
                  {seller?.id ? (
                    <Link
                      href={`/profile/${seller.id}`}
                      className="flex min-h-11 w-full items-center gap-[11px] rounded-xl transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-fit md:gap-4 md:rounded-2xl"
                    >
                      {sellerIdentity}
                      <span className="ml-auto flex shrink-0 items-center gap-0.5 text-xs font-medium text-muted-foreground md:hidden">
                        <span className="max-[360px]:sr-only">{t.viewSellerProfile}</span>
                        <ChevronRight aria-hidden="true" className="size-4" />
                      </span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-[11px] md:gap-4">
                      {sellerIdentity}
                    </div>
                  )}

                  <div className="border-t border-foreground/15 pt-[13px] md:hidden">
                    <div className="mb-[7px] flex flex-wrap items-baseline justify-between gap-x-2.5 gap-y-1">
                      <h2 className="text-[15px] leading-5 font-semibold tracking-[-0.015em]">
                        {t.description}
                      </h2>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground max-[360px]:text-[11px]">
                        <time dateTime={listing.created_at}>{t.postedOn} {postedDate}</time>
                        {updatedDate !== postedDate ? (
                          <time dateTime={listing.updated_at}>{t.updatedOn} {updatedDate}</time>
                        ) : null}
                      </div>
                    </div>
                    <CollapsibleListingDescription description={listing.description} />
                  </div>

                  <div className="hidden grid-cols-2 gap-3 text-zinc-600 dark:text-muted-foreground md:grid">
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-border dark:bg-muted/40 md:gap-3 md:rounded-2xl md:p-4">
                      <Clock3 className="size-3.5 shrink-0 text-zinc-500 dark:text-muted-foreground md:size-4" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-muted-foreground md:text-xs md:tracking-[0.16em]">
                          {t.created}
                        </p>
                        <p className="mt-0.5 text-xs leading-5 text-zinc-900 dark:text-foreground md:mt-1 md:text-sm md:leading-normal">
                          {postedDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-border dark:bg-muted/40 md:gap-3 md:rounded-2xl md:p-4">
                      <Tag className="size-3.5 shrink-0 text-zinc-500 dark:text-muted-foreground md:size-4" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-muted-foreground md:text-xs md:tracking-[0.16em]">
                          {t.updated}
                        </p>
                        <p className="mt-0.5 text-xs leading-5 text-zinc-900 dark:text-foreground md:mt-1 md:text-sm md:leading-normal">
                          {updatedDate}
                        </p>
                      </div>
                    </div>
                  </div>

                  {sellerBio ? (
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-border dark:bg-muted/40 md:rounded-2xl md:p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-muted-foreground md:text-xs md:tracking-[0.16em]">
                        {t.aboutSeller}
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-5 wrap-anywhere text-zinc-600 dark:text-muted-foreground md:mt-2 md:text-sm md:leading-7">
                        {sellerBio}
                      </p>
                    </div>
                  ) : null}

                  {seller?.id ? (
                    <Button asChild type="button" variant="outline" className="hidden w-full md:inline-flex">
                      <Link href={`/profile/${seller.id}`}>{t.viewProfile}</Link>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-zinc-200 dark:bg-card dark:ring-border md:p-8">
          <div className="mb-3 flex items-center gap-2 md:mb-5 md:gap-3">
            <MapPin className="size-4 text-zinc-500 dark:text-muted-foreground md:size-5" />
            <div>
              <h2 className="text-lg font-bold text-zinc-950 dark:text-foreground md:text-2xl">
                {t.meetupLocation}
              </h2>
              <p className="text-xs leading-5 text-zinc-500 dark:text-muted-foreground md:text-sm md:leading-normal">{t.meetupLocationDesc}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-border dark:bg-muted md:rounded-[2rem]">
            <iframe
              title={`${t.mapPreviewTitle}: ${campusLabel}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                campusLabel
              )}&z=15&output=embed`}
              className="h-[168px] w-full border-0 min-[430px]:h-[184px] md:h-[288px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <ListingMapActions
              location={campusLabel}
              preferredProvider={preferredMapProvider}
              labels={{
                cancel: t.cancel,
                campusAreaLabel: t.campusAreaLabel,
                getDirections: t.getDirections,
                mapAppChoicesLabel: t.mapAppChoicesLabel,
                openInAppleMaps: t.openInAppleMaps,
                openInGoogleMaps: t.openInGoogleMaps,
                recommendedForDevice: t.recommendedForDevice,
              }}
            />
          </div>
        </section>

        <section className="rounded-3xl bg-zinc-50 p-4 shadow-sm ring-1 ring-zinc-200 dark:bg-muted/40 dark:ring-border md:p-8">
          <SimilarListingsCarousel items={similarListings} />
        </section>
      </div>
    </main>
  );
}
