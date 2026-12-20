
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Globe2,
  Compass,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import DestinationGrid from "@/components/destinations/destination-grid";

const highlights = [
  {
    icon: Globe2,
    title: "Exceptional destinations",
    description: "Discover remarkable places around the world.",
  },
  {
    icon: Compass,
    title: "Journeys with meaning",
    description: "Thoughtfully curated travel experiences.",
  },
  {
    icon: ShieldCheck,
    title: "Travel with confidence",
    description: "A seamless and secure booking experience.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* CINEMATIC HERO */}
      <section className="grandway-hero">
        <div className="grandway-hero-image" />

        <div className="grandway-hero-overlay" />

        <div className="grandway-hero-inner">
          <div className="grandway-hero-copy">
            <span className="grandway-eyebrow">
              <Sparkles size={15} />
              THE ART OF TRAVELLING WELL
            </span>

            <h1>
              Discover the
              <br />
              extraordinary
              <br />
              <span>with Grandway.</span>
            </h1>

            <p>
              Beyond the familiar. Beyond the expected.
              Discover extraordinary destinations and
              experiences worth travelling for.
            </p>

            <div className="grandway-hero-actions">
              <Link
                href="#destinations"
                className="grandway-hero-button"
              >
                Explore destinations
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/destinations/goa"
                className="grandway-hero-secondary"
              >
                Discover Goa
              </Link>
            </div>
          </div>

          <div className="grandway-hero-bottom">
            <span>CURATED DESTINATIONS</span>
            <span className="grandway-hero-divider" />
            <span>MEANINGFUL EXPERIENCES</span>
            <span className="grandway-hero-divider" />
            <span>UNFORGETTABLE JOURNEYS</span>
          </div>

          <a
            href="#destinations"
            className="grandway-scroll"
            aria-label="Scroll to destinations"
          >
            <span>SCROLL TO DISCOVER</span>
            <ArrowDown size={16} />
          </a>
        </div>
      </section>

      {/* BRAND PROMISE */}
      <section className="grandway-highlights">
        <div className="container grandway-highlights-grid">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="grandway-highlight"
                key={item.title}
              >
                <div className="grandway-highlight-icon">
                  <Icon size={23} strokeWidth={1.5} />
                </div>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DESTINATIONS */}
      <section
        id="destinations"
        className="destinations-section grandway-destinations"
      >
        <div className="container">
          <div className="grandway-section-heading">
            <div>
              <span className="grandway-section-label">
                THE GRANDWAY COLLECTION
              </span>

              <h2>
                Places that stay
                <br />
                <span>with you.</span>
              </h2>

              <p>
                From sunlit coastlines to breathtaking mountain
                escapes, discover destinations selected for
                experiences that last a lifetime.
              </p>
            </div>

            <div className="grandway-collection-number">
              <strong>05</strong>
              <span>
                DISTINCTIVE
                <br />
                DESTINATIONS
              </span>
            </div>
          </div>

          <DestinationGrid />
        </div>
      </section>

      {/* CLOSING FEATURE */}
      <section className="grandway-closing">
        <div className="grandway-closing-image" />
        <div className="grandway-closing-overlay" />

        <div className="container grandway-closing-content">
          <span className="grandway-section-label">
            YOUR NEXT CHAPTER
          </span>

          <h2>
            The world is vast.
            <br />
            <span>Make it yours.</span>
          </h2>

          <p>
            Find somewhere extraordinary.
            Create memories that never leave.
          </p>

          <Link
            href="#destinations"
            className="grandway-hero-button"
          >
            Begin your journey
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
