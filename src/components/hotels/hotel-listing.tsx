
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, MapPin, Wifi, ArrowUpDown } from "lucide-react";

interface Hotel {
  id: string;
  name: string;
  destinationSlug: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  latitude: number;
  longitude: number;
  nearbyStopIds: string[];
  amenities: string[];
  roomTypes: string[];
  image: string;
}

interface HotelListingProps {
  destinationName: string;
  hotels: Hotel[];
}

export default function HotelListing({
  destinationName,
  hotels,
}: HotelListingProps) {
  const [sort, setSort] = useState("recommended");
  const [maxPrice, setMaxPrice] = useState(10000);

  const filteredHotels = useMemo(() => {
    const result = hotels.filter(
      (hotel) => hotel.pricePerNight <= maxPrice
    );

    if (sort === "low") {
      result.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (sort === "high") {
      result.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [hotels, sort, maxPrice]);

  return (
    <main className="min-h-screen bg-[#F5F7F4]">
      <section className="bg-[#103C34] px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm uppercase tracking-[0.25em] text-[#C8D0CE]">
            GRANDWAY COLLECTION
          </p>
          <h1 className="text-4xl font-bold md:text-5xl">
            Stays in {destinationName}
          </h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Discover carefully selected stays near your itinerary
            destinations. Find the right experience for your journey.
          </p>
          <p className="mt-6 text-sm text-[#C8D0CE]">
            {hotels.length} stays available
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-[#DCE4DF] bg-white p-5 shadow-sm md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#103C34]">
              Find your perfect stay
            </h2>
            <p className="text-sm text-gray-500">
              Compare prices, ratings and nearby itinerary locations.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row">
            <label className="flex flex-col gap-1 text-sm text-gray-600">
              Maximum price per night
              <select
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-[#103C34]"
              >
                <option value={10000}>All prices</option>
                <option value={3000}>Up to ₹3,000</option>
                <option value={4000}>Up to ₹4,000</option>
                <option value={5000}>Up to ₹5,000</option>
                <option value={7000}>Up to ₹7,000</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <ArrowUpDown size={14} /> Sort hotels
              </span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-[#103C34]"
              >
                <option value="recommended">Recommended</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </label>
          </div>
        </div>

        {filteredHotels.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            No hotels found in this price range.
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHotels.map((hotel) => (
              <article
                key={hotel.id}
                className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                  <span className="absolute right-4 top-4 rounded-lg bg-white px-3 py-1 text-sm font-bold text-[#103C34]">
                    <Star className="mr-1 inline fill-amber-400 text-amber-400" size={14} />
                    {hotel.rating}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold text-[#103C34]">
                    {hotel.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {hotel.reviewCount} guest reviews
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-sm text-[#176B58]">
                    <MapPin size={16} />
                    Near {hotel.nearbyStopIds.length} itinerary location(s)
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {hotel.amenities.slice(0, 3).map((amenity) => (
                      <span
                        key={amenity}
                        className="rounded-full bg-[#F0F5F1] px-3 py-1 text-xs text-[#176B58]"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-end justify-between border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-500">Starting from</p>
                      <p className="text-2xl font-bold text-[#103C34]">
                        ₹{hotel.pricePerNight.toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-gray-500">per night</p>
                    </div>

                    <Link
                      href={`/hotels/${hotel.id}`}
                      className="rounded-xl bg-[#176B58] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#103C34]"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
