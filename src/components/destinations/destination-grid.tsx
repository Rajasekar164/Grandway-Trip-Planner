
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { getAllDestinations } from "@/lib/data/destinations";

const destinationImages: Record<
  string,
  { src: string; position: string; alt: string }
> = {
  goa: {
    src: "https://images.unsplash.com/photo-1727193119530-33131863aa4d?auto=format&fit=crop&w=1400&q=85",
    position: "center 55%",
    alt: "Palolem Beach coastline in Goa",
  },
  kerala: {
    src: "https://images.unsplash.com/photo-1572002265188-173c1a2f6699?auto=format&fit=crop&w=1400&q=85",
    position: "center 55%",
    alt: "Traditional houseboat in Kerala backwaters",
  },
  jaipur: {
    src: "https://images.unsplash.com/photo-1524229321985-1e1989075d9b?auto=format&fit=crop&w=1400&q=85",
    position: "center 45%",
    alt: "Hawa Mahal palace in Jaipur",
  },
  manali: {
    src: "https://images.unsplash.com/photo-1618402455914-bf290015666a?auto=format&fit=crop&w=1400&q=85",
    position: "center 50%",
    alt: "Snow-covered Himalayan mountains near Manali",
  },
  ooty: {
    src: "https://d33m3g343o7hgb.cloudfront.net/ayatana-ooty/Experiences/Tea%20Plantation%20Walk%2CTour/4.jpg",
    position: "center 55%",
    alt: "Green tea plantations in Ooty",
  },
};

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
      {destinations.map((destination, index) => {
        const image = destinationImages[destination.slug];

        return (
          <Link
            href={`/destinations/${destination.slug}`}
            key={destination.slug}
            className="destination-card"
          >
            <div
              className="destination-visual destination-visual-photo"
              style={{
                backgroundImage: image
                  ? `linear-gradient(180deg, rgba(25, 18, 30, 0.02) 25%, rgba(25, 18, 30, 0.48) 100%), url("${image.src}")`
                  : "linear-gradient(135deg, #45334b, #a58b76)",
                backgroundPosition: image?.position ?? "center",
                backgroundSize: "cover",
              }}
              role="img"
              aria-label={image?.alt ?? `${destination.name} destination`}
            >
              <span className="destination-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              {destination.featured && (
                <span className="featured-label">
                  CURATED ESCAPE
                </span>
              )}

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
        );
      })}
    </div>
  );
}
