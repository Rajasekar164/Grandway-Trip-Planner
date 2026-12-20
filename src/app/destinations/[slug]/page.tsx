import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ItineraryExplorer from "@/components/destinations/itinerary-explorer";
import {
  getAllDestinations,
  getDestinationBySlug,
} from "@/lib/data/destinations";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const destinations = await getAllDestinations();

  return destinations.map((destination) => ({
    slug: destination.slug,
  }));
}

export async function generateMetadata({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    return {
      title: "Destination Not Found | Grandway",
    };
  }

  return {
    title: `${destination.name} | Grandway`,
    description: destination.shortDescription,
  };
}

function DestinationLoading() {
  return (
    <div className="loading-page">
      <div className="loading-spinner" />
      <h2>Preparing your journey...</h2>
      <p>Discovering your destination and itinerary.</p>
    </div>
  );
}

export default function DestinationPage({
  params,
}: DestinationPageProps) {
  return (
    <Suspense fallback={<DestinationLoading />}>
      <DestinationContent params={params} />
    </Suspense>
  );
}

async function DestinationContent({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const days = [
    ...new Set(destination.stops.map((stop) => stop.day)),
  ].sort((a, b) => a - b);

  return (
    <div className="destination-page">
      <div className="container">
        <Link href="/" className="back-link">
          ← Back to destinations
        </Link>

        <section className="destination-hero">
          <div className="destination-hero-content">
            <span className="section-eyebrow">
              EXPLORE BEYOND THE ORDINARY
            </span>

            <h1>{destination.name}</h1>

            <p>
              {destination.state}, {destination.country}
            </p>

            <p>{destination.description}</p>

            <div className="destination-meta">
              <span>{days.length} Days of exploration</span>
              <span>{destination.stops.length} Curated stops</span>
              <span>
                Starting from {destination.currency}{" "}
                {destination.pricePerNight.toLocaleString("en-IN")} / night
              </span>
            </div>

            <Link href="/login" className="primary-button">
              Plan your journey →
            </Link>
          </div>

          <div className="destination-hero-art">
            <div className="destination-art-decoration" />
            <span>{destination.name.toUpperCase()}</span>
            <span className="destination-art-number">
              {String(destination.stops.length).padStart(2, "0")}
            </span>
          </div>
        </section>

        <ItineraryExplorer destination={destination} />
      </div>
    </div>
  );
}
