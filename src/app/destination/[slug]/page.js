import DestinationDetailClient from "@/components/DestinationDetailClient";
import { getDestinationById } from "@/data/indiaData";
import { POPULAR_DESTINATIONS } from "@/data/travelData";

export default async function DestinationPage({ params }) {
  const { slug } = await params;

  const indiaMatch = getDestinationById(slug);
  let dest = indiaMatch;

  if (!dest) {
    const popularMatch = POPULAR_DESTINATIONS.find(
      (p) => p.id.toLowerCase() === String(slug).toLowerCase()
    );
    if (popularMatch) {
      dest = {
        id: popularMatch.id,
        name: popularMatch.name,
        country: popularMatch.country,
        stateId: null,
        district: popularMatch.region,
        city: popularMatch.name,
        category: popularMatch.categories?.[0] || "Featured",
        description: popularMatch.editorialOverview || popularMatch.shortDescription,
        images: [
          {
            url: popularMatch.image,
            title: popularMatch.name,
            attribution: "TRAVIO curated photo",
            license: "",
          },
        ],
        coordinates: null,
        address: null,
        openingHours: null,
        entryFee: popularMatch.avgDailyBudget ? `Typical daily guide: ${popularMatch.avgDailyBudget} (Estimated)` : null,
        bestSeason: popularMatch.bestTime ? [popularMatch.bestTime] : [],
        nearbyPlaces: popularMatch.highlights || [],
        featured: true,
        hiddenGem: false,
        wikiQuery: popularMatch.name,
      };
    }
  }

  return <DestinationDetailClient baseDest={dest} />;
}
