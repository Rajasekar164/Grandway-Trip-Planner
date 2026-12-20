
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

const destinationImages: Record<string, string> = {
  goa: "https://images.unsplash.com/photo-1727193119530-33131863aa4d?auto=format&fit=crop&w=1400&q=85",
  kerala: "https://images.unsplash.com/photo-1572002265188-173c1a2f6699?auto=format&fit=crop&w=1400&q=85",
  jaipur: "https://images.unsplash.com/photo-1524229321985-1e1989075d9b?auto=format&fit=crop&w=1400&q=85",
  manali: "https://images.unsplash.com/photo-1618402455914-bf290015666a?auto=format&fit=crop&w=1400&q=85",
  ooty: "https://d33m3g343o7hgb.cloudfront.net/ayatana-ooty/Experiences/Tea%20Plantation%20Walk%2CTour/4.jpg",
};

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

  const heroImage = destinationImages[destination.slug];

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

          <div
            className="destination-hero-art destination-hero-photo"
            style={{
              backgroundImage: heroImage
                ? `linear-gradient(180deg, rgba(25, 18, 30, 0.08), rgba(25, 18, 30, 0.48)), url("${heroImage}")`
                : "linear-gradient(135deg, #45334b, #a58b76)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            role="img"
            aria-label={`${destination.name} destination landscape`}
          >
            <span className="destination-hero-photo-name">
              {destination.name.toUpperCase()}
            </span>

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
