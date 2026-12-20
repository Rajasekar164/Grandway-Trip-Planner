
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDestinationBySlug } from "@/lib/data/destinations";
import { getHotelsByDestination } from "@/lib/data/hotels";
import HotelListing from "@/components/hotels/hotel-listing";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function DestinationHotelsContent({ params }: PageProps) {
  const { slug } = await params;

  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const hotels = getHotelsByDestination(slug);

  return (
    <HotelListing
      destinationName={destination.name}
      hotels={hotels}
    />
  );
}

export default function DestinationHotelsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-[#103C34]">
          Loading hotels...
        </div>
      }
    >
      <DestinationHotelsContent params={params} />
    </Suspense>
  );
}
