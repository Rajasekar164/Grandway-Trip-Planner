
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Star,
  MapPin,
  Wifi,
  BedDouble,
  CheckCircle2,
  Navigation,
} from "lucide-react";

import { getHotelById } from "@/lib/data/hotels";
import { getDestinationBySlug } from "@/lib/data/destinations";
import SelectHotelButton from "@/components/hotels/select-hotel-button";

interface PageProps {
  params: Promise<{ hotelId: string }>;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const earthRadius = 6371;

  const toRadians = (value: number) =>
    (value * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

async function HotelDetailsContent({ params }: PageProps) {
  const { hotelId } = await params;

  const hotel = getHotelById(hotelId);

  if (!hotel) {
    notFound();
  }

  const destination = await getDestinationBySlug(
    hotel.destinationSlug
  );

  if (!destination) {
    notFound();
  }

  const nearbyStops = destination.stops
    .filter((stop) =>
      hotel.nearbyStopIds.includes(stop.id)
    )
    .map((stop) => ({
      ...stop,
      distance: calculateDistance(
        hotel.latitude,
        hotel.longitude,
        stop.latitude,
        stop.longitude
      ),
    }))
    .sort((a, b) => a.distance - b.distance);

  return (
    <main className="min-h-screen bg-[#F5F7F4]">
      {/* Hero */}
      <section className="bg-[#103C34] px-6 py-8 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href={`/destinations/${hotel.destinationSlug}/hotels`}
            className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to hotels
          </Link>

          <p className="mt-8 text-xs font-semibold tracking-[0.25em] text-[#C8D0CE]">
            GRANDWAY HOTEL COLLECTION
          </p>

          <h1 className="mt-3 text-3xl font-bold md:text-5xl">
            {hotel.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/80">
            <span className="flex items-center gap-2">
              <MapPin size={17} />
              {destination.name}, {destination.state}
            </span>

            <span className="flex items-center gap-1">
              <Star
                size={17}
                className="fill-amber-400 text-amber-400"
              />
              {hotel.rating} / 5
            </span>

            <span>{hotel.reviewCount} guest reviews</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Hotel image */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <img
            src={hotel.image}
            alt={hotel.name}
            className="h-[280px] w-full object-cover md:h-[480px]"
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_350px]">
          {/* Main details */}
          <div className="space-y-8">
            {/* About */}
            <section className="rounded-2xl border border-[#DCE4DF] bg-white p-6 md:p-8">
              <span className="text-xs font-bold tracking-widest text-[#176B58]">
                ABOUT THIS STAY
              </span>

              <h2 className="mt-2 text-2xl font-bold text-[#103C34]">
                Experience {destination.name}
              </h2>

              <p className="mt-3 leading-7 text-gray-600">
                Discover your stay in {destination.name}.
                This demo accommodation listing includes
                location information, room options and
                amenities to help you plan your journey.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {hotel.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-3 rounded-xl bg-[#F5F7F4] p-3 text-sm text-[#103C34]"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-[#176B58]"
                    />
                    {amenity}
                  </div>
                ))}
              </div>
            </section>

            {/* Room types */}
            <section className="rounded-2xl border border-[#DCE4DF] bg-white p-6 md:p-8">
              <span className="text-xs font-bold tracking-widest text-[#176B58]">
                ACCOMMODATION
              </span>

              <h2 className="mt-2 text-2xl font-bold text-[#103C34]">
                Available room types
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {hotel.roomTypes.map((room) => (
                  <div
                    key={room}
                    className="flex items-center gap-3 rounded-xl border border-[#DCE4DF] p-4"
                  >
                    <BedDouble
                      size={23}
                      className="text-[#176B58]"
                    />

                    <span className="font-semibold text-[#103C34]">
                      {room}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Nearby attractions */}
            <section className="rounded-2xl border border-[#DCE4DF] bg-white p-6 md:p-8">
              <span className="text-xs font-bold tracking-widest text-[#176B58]">
                LOCATION ADVANTAGE
              </span>

              <h2 className="mt-2 text-2xl font-bold text-[#103C34]">
                Nearby itinerary attractions
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Distances are approximate straight-line
                distances calculated from coordinates,
                not road distances.
              </p>

              <div className="mt-5 space-y-3">
                {nearbyStops.map((stop) => (
                  <div
                    key={stop.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F7F4] p-4"
                  >
                    <div>
                      <h3 className="font-semibold text-[#103C34]">
                        {stop.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Day {stop.day} · {stop.time}
                      </p>
                    </div>

                    <span className="flex items-center gap-2 text-sm font-semibold text-[#176B58]">
                      <Navigation size={15} />
                      {stop.distance < 1
                        ? `${Math.round(stop.distance * 1000)} m`
                        : `${stop.distance.toFixed(1)} km`}
                    </span>
                  </div>
                ))}

                {nearbyStops.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No nearby itinerary stops available.
                  </p>
                )}
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-[#176B58] hover:underline"
              >
                View hotel location on Google Maps
                <ArrowRight size={17} />
              </a>
            </section>
          </div>

          {/* Booking price card */}
          <aside>
            <div className="sticky top-24 rounded-2xl border border-[#DCE4DF] bg-white p-6 shadow-sm">
              <span className="text-xs font-bold tracking-widest text-[#176B58]">
                YOUR STAY
              </span>

              <p className="mt-4 text-sm text-gray-500">
                Starting price per night
              </p>

              <h2 className="mt-1 text-3xl font-bold text-[#103C34]">
                ₹{hotel.pricePerNight.toLocaleString("en-IN")}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Demo price · Final amount depends on stay duration.
              </p>

              <div className="my-6 border-t border-gray-100" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">
                    Destination
                  </span>
                  <strong className="text-[#103C34]">
                    {destination.name}
                  </strong>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">
                    Rating
                  </span>
                  <strong className="text-[#103C34]">
                    {hotel.rating} / 5
                  </strong>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">
                    Room options
                  </span>
                  <strong className="text-[#103C34]">
                    {hotel.roomTypes.length}
                  </strong>
                </div>
              </div>

              <div className="my-6 border-t border-gray-100" />

              <div className="rounded-xl bg-[#F0F5F1] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#176B58]">
                  <Wifi size={17} />
                  Accommodation highlights
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-600">
                  {hotel.amenities.slice(0, 3).join(" · ")}
                </p>
              </div>

              <SelectHotelButton
                hotelId={hotel.id}
                hotelName={hotel.name}
                destinationSlug={hotel.destinationSlug}
                pricePerNight={hotel.pricePerNight}
                image={hotel.image}
              />

              <p className="mt-3 text-center text-xs text-gray-500">
                Continue to review your selected accommodation.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function HotelDetailsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-[#103C34]">
          Loading hotel details...
        </div>
      }
    >
      <HotelDetailsContent params={params} />
    </Suspense>
  );
}
