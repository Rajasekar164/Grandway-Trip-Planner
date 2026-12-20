
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import {
  Clock3,
  MapPin,
  Route,
  Navigation,
  Hotel,
  ArrowRight,
} from "lucide-react";

import type {
  Destination,
  ItineraryRoute,
  Stop,
} from "@/types";

const ItineraryMap = dynamic(
  () => import("./itinerary-map"),
  {
    ssr: false,
    loading: () => (
      <div className="map-loading">
        <div className="loading-spinner" />
        <p>Preparing your itinerary map...</p>
      </div>
    ),
  }
);

interface ItineraryExplorerProps {
  destination: Destination;
}

interface RouteApiResponse {
  success: boolean;
  data?: ItineraryRoute;
  message?: string;
}

async function fetchRoute(
  slug: string
): Promise<ItineraryRoute> {
  const response = await fetch(
    `/api/route?slug=${encodeURIComponent(slug)}`
  );

  const result =
    (await response.json()) as RouteApiResponse;

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.message || "Unable to load route."
    );
  }

  return result.data;
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} hr`;

  return `${hours} hr ${remainingMinutes} min`;
}

function ExplorerContent({
  destination,
}: ItineraryExplorerProps) {
  const [selectedDay, setSelectedDay] = useState(1);

  const [selectedStopId, setSelectedStopId] =
    useState<string | null>(
      destination.stops[0]?.id ?? null
    );

  const {
    data: route,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["itinerary-route", destination.slug],
    queryFn: () => fetchRoute(destination.slug),
    staleTime: 5 * 60 * 1000,
  });

  const days = [
    ...new Set(
      destination.stops.map((stop) => stop.day)
    ),
  ].sort((a, b) => a - b);

  const visibleStops = destination.stops
    .filter((stop) => stop.day === selectedDay)
    .sort((a, b) => a.time.localeCompare(b.time));

  const selectedStop = destination.stops.find(
    (stop) => stop.id === selectedStopId
  );

  const getNextLeg = (stop: Stop) =>
    route?.legs.find(
      (leg) => leg.fromStopId === stop.id
    );

  const selectStop = (stopId: string) => {
    setSelectedStopId(stopId);
  };

  return (
    <section className="itinerary-section">

      {/* Itinerary heading */}
      <div className="itinerary-heading">
        <div>
          <span className="section-eyebrow">
            YOUR JOURNEY
          </span>

          <h2>Explore the itinerary</h2>

          <p>
            Discover each experience and explore its
            location on the map.
          </p>
        </div>

        <div className="itinerary-total">
          <strong>{days.length}</strong>
          <span>
            DAYS
            <br />
            PLANNED
          </span>
        </div>
      </div>

      {/* Route summary */}
      <div className="route-summary">

        <div className="route-summary-item">
          <Route size={19} />

          <div>
            <span>Total route distance</span>

            <strong>
              {isLoading
                ? "Calculating..."
                : `${route?.totalDistanceKm ?? 0} km`}
            </strong>
          </div>
        </div>

        <div className="route-summary-item">
          <Clock3 size={19} />

          <div>
            <span>Estimated travel time</span>

            <strong>
              {isLoading
                ? "Calculating..."
                : formatDuration(
                    route?.totalDurationMinutes ?? 0
                  )}
            </strong>
          </div>
        </div>

        <div className="route-summary-item">
          <MapPin size={19} />

          <div>
            <span>Stops in this destination</span>

            <strong>
              {destination.stops.length} locations
            </strong>
          </div>
        </div>

      </div>

      {/* Day selector */}
      <div
        className="day-selector"
        aria-label="Choose itinerary day"
      >
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className={
              selectedDay === day ? "active" : ""
            }
            onClick={() => {
              setSelectedDay(day);

              const firstStop = destination.stops
                .filter((stop) => stop.day === day)
                .sort((a, b) =>
                  a.time.localeCompare(b.time)
                )[0];

              if (firstStop) {
                setSelectedStopId(firstStop.id);
              }
            }}
            aria-pressed={selectedDay === day}
          >
            Day {day}
          </button>
        ))}
      </div>

      {/* Itinerary and map */}
      <div className="itinerary-explorer-grid">

        {/* Stops list */}
        <div className="itinerary-stop-list">

          <div className="explorer-panel-heading">
            <div>
              <span className="section-eyebrow">
                DAY {selectedDay}
              </span>

              <h3>Your stops</h3>
            </div>

            <span className="stop-count">
              {visibleStops.length} stops
            </span>
          </div>

          {visibleStops.map((stop, index) => {
            const isSelected =
              selectedStopId === stop.id;

            const nextLeg = getNextLeg(stop);

            return (
              <button
                key={stop.id}
                type="button"
                className={`explorer-stop ${
                  isSelected ? "selected" : ""
                }`}
                onClick={() => selectStop(stop.id)}
                aria-pressed={isSelected}
              >
                <span className="explorer-stop-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="explorer-stop-content">

                  <span className="explorer-stop-time">
                    <Clock3 size={12} />
                    {stop.time}
                  </span>

                  <strong>{stop.name}</strong>

                  <span className="explorer-stop-description">
                    {stop.description}
                  </span>

                  <span className="explorer-stop-type">
                    {stop.type}
                  </span>

                  {nextLeg && (
                    <span className="explorer-leg-info">
                      <Navigation size={12} />

                      Next stop: {nextLeg.distanceKm} km ·{" "}
                      {formatDuration(
                        nextLeg.durationMinutes
                      )}
                    </span>
                  )}

                </span>
              </button>
            );
          })}

        </div>

        {/* Map section */}
        <div className="itinerary-map-panel">

          <div className="explorer-panel-heading">
            <div>
              <span className="section-eyebrow">
                DISCOVER THE LOCATION
              </span>

              <h3>Journey map</h3>
            </div>

            <span className="map-location-label">
              {destination.name}
            </span>
          </div>

          <ItineraryMap
            stops={destination.stops}
            selectedStopId={selectedStopId}
            onSelectStop={selectStop}
            route={route}
          />

          {selectedStop && (
            <div className="selected-stop-panel">

              <span className="section-eyebrow">
                SELECTED LOCATION
              </span>

              <h4>{selectedStop.name}</h4>

              <p>
                Day {selectedStop.day} ·{" "}
                {selectedStop.time} ·{" "}
                {selectedStop.type}
              </p>

            </div>
          )}

          {isLoading && (
            <p className="route-status">
              Calculating road routes...
            </p>
          )}

          {isError && (
            <div className="route-error">

              <p>
                {error instanceof Error
                  ? error.message
                  : "Route information is currently unavailable."}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
              >
                Try again
              </button>

            </div>
          )}

        </div>

      </div>

      {/* Hotel discovery section */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-[#DCE4DF] bg-white shadow-sm">

        <div className="grid items-center gap-6 p-6 md:grid-cols-[1fr_auto] md:p-9">

          <div>

            <span className="section-eyebrow">
              STAY CLOSE TO YOUR JOURNEY
            </span>

            <h3 className="mt-2 text-2xl font-bold text-[#103C34] md:text-3xl">
              Find your perfect stay in{" "}
              {destination.name}
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600">
              Explore 10 accommodation options near
              your itinerary locations. Compare prices,
              ratings and amenities to find the right
              stay for your trip.
            </p>

            <div className="mt-5 flex flex-wrap gap-4 text-sm text-[#176B58]">

              <span className="flex items-center gap-2">
                <Hotel size={17} />
                10 hotel options
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={17} />
                Near itinerary stops
              </span>

            </div>

          </div>

          <Link
            href={`/destinations/${destination.slug}/hotels`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176B58] px-6 py-4 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#103C34]"
          >
            Explore Hotels
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </section>
  );
}

export default function ItineraryExplorer({
  destination,
}: ItineraryExplorerProps) {

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ExplorerContent destination={destination} />
    </QueryClientProvider>
  );
}
