import Link from "next/link";
import {
  ArrowUpRight,
  MapPin,
} from "lucide-react";
import { getAllDestinations } from "@/lib/data/destinations";

export default async function DestinationGrid() {
  const destinations = await getAllDestinations();

  if (destinations.length === 0) {
    return (
      <div className="state-message">
        No destinations are available at the moment.
      </div>
    );
  }

  return (
    <div className="destination-grid">
      {destinations.map((destination, index) => (
        <Link
          href={`/destinations/${destination.slug}`}
          key={destination.slug}
          className={`destination-card destination-card-${index + 1}`}
        >
          <div className="destination-visual">
            <span className="destination-number">
              0{index + 1}
            </span>

            {destination.featured && (
              <span className="featured-label">
                CURATED ESCAPE
              </span>
            )}

            <span className="destination-initial">
              {destination.name.charAt(0)}
            </span>

            <span className="destination-arrow">
              <ArrowUpRight size={21} />
            </span>
          </div>

          <div className="destination-info">
            <div>
              <span className="destination-location">
                <MapPin size={13} />
                {destination.state}, {destination.country}
              </span>

              <h3>{destination.name}</h3>

              <p>{destination.shortDescription}</p>
            </div>

            <div className="destination-price">
              <span>From</span>

              <strong>
                ₹
                {destination.pricePerNight.toLocaleString("en-IN")}
              </strong>

              <span>/ night</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
