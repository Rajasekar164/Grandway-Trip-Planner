
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Wallet,
} from "lucide-react";
import {
  getAllDestinations,
  getDestinationBySlug,
} from "@/lib/data/destinations";

interface DestinationPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const destinations = await getAllDestinations();

  return destinations.map((destination) => ({
    slug: destination.slug,
  }));
}

export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    return {
      title: "Destination Not Found",
    };
  }

  return {
    title: `${destination.name} Travel Guide`,
    description: destination.shortDescription,
  };
}

export default async function DestinationPage({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const days = [1, 2, 3];

  return (
    <div className="destination-page">
      <div className="container">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} /> Back to destinations
        </Link>

        <section className="destination-hero">
          <div className="destination-hero-content">
            <span className="section-eyebrow">
              GRANDWAY DESTINATION GUIDE
            </span>

            <h1>
              Discover <span>{destination.name}.</span>
            </h1>

            <p>{destination.description}</p>

            <div className="destination-meta">
              <span>
                <MapPin size={17} />
                {destination.state}, {destination.country}
              </span>

              <span>
                <CalendarDays size={17} />
                3 days / 2 nights
              </span>

              <span>
                <Wallet size={17} />
                From ₹{destination.pricePerNight.toLocaleString("en-IN")} / night
              </span>
            </div>

            <Link
              href={`/checkout?destination=${destination.slug}&nights=2`}
              className="primary-button"
            >
              Book this journey <ArrowRight size={18} />
            </Link>
          </div>

          <div className="destination-hero-art">
            <div className="destination-art-number">01</div>
            <span>{destination.name.toUpperCase()}</span>
            <div className="destination-art-decoration" />
          </div>
        </section>

        <section className="itinerary-section">
          <div className="itinerary-heading">
            <div>
              <span className="section-eyebrow">YOUR JOURNEY, PLANNED</span>
              <h2>Three days of discovery.</h2>
              <p>
                Explore the places, experiences and highlights
                included in your {destination.name} journey.
              </p>
            </div>

            <div className="itinerary-total">
              <strong>{destination.stops.length}</strong>
              <span>PLANNED STOPS</span>
            </div>
          </div>

          <div className="itinerary-days">
            {days.map((day) => {
              const stops = destination.stops
                .filter((stop) => stop.day === day)
                .sort((a, b) => a.time.localeCompare(b.time));

              return (
                <section className="day-card" key={day}>
                  <div className="day-header">
                    <div className="day-number">
                      <span>DAY</span>
                      <strong>0{day}</strong>
                    </div>

                    <div>
                      <h3>
                        {day === 1
                          ? "The beginning"
                          : day === 2
                            ? "Explore deeper"
                            : "Memories to take home"}
                      </h3>
                      <p>{stops.length} planned experiences</p>
                    </div>
                  </div>

                  <div className="day-stops">
                    {stops.map((stop, index) => (
                      <article className="stop-card" key={stop.id}>
                        <div className="stop-marker">
                          {index + 1}
                        </div>

                        <div className="stop-details">
                          <span className="stop-time">
                            <Clock3 size={14} /> {stop.time}
                          </span>
                          <h4>{stop.name}</h4>
                          <p>{stop.description}</p>
                          <span className="stop-type">
                            {stop.type}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="itinerary-map-placeholder">
            <MapPin size={28} />
            <h3>Your journey, on the map.</h3>
            <p>
              The interactive itinerary map with numbered pins,
              synchronized selection and route information
              will be implemented in our next milestone.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
