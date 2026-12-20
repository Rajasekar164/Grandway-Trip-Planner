import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Compass,
  Globe2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import DestinationGrid from "@/components/destinations/destination-grid";

const highlights = [
  {
    icon: Globe2,
    title: "Extraordinary places",
    description: "Discover destinations worth travelling for.",
  },
  {
    icon: Compass,
    title: "Thoughtful itineraries",
    description: "Explore journeys designed around experiences.",
  },
  {
    icon: ShieldCheck,
    title: "Secure bookings",
    description: "Book your next adventure with confidence.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-background-shape" />

        <div className="container hero-content">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles size={15} />
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              The world is
              <br />
              waiting <span>for you.</span>
            </h1>

            <p className="hero-description">
              Find beautiful places, discover meaningful experiences
              and create journeys that stay with you forever.
            </p>

            <div className="hero-actions">
              <Link href="#destinations" className="primary-button">
                Discover destinations
                <ArrowRight size={18} />
              </Link>

              <Link href="/destinations/goa" className="text-button">
                Explore Goa
              </Link>
            </div>

            <div className="hero-note">
              <span className="hero-note-line" />
              YOUR JOURNEY. YOUR STORY. YOUR GRANDWAY.
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="hero-sun" />

            <div className="hero-landscape">
              <div className="mountain mountain-back" />
              <div className="mountain mountain-front" />
              <div className="landscape-water" />
            </div>

            <div className="hero-art-label">
              <span>01 / DISCOVER</span>
              <strong>Beyond the ordinary.</strong>
            </div>

            <div className="floating-location">
              <Compass size={19} />
              <span>
                <strong>Find your way</strong>
                <small>Adventure begins here</small>
              </span>
            </div>
          </div>
        </div>

        <a href="#destinations" className="scroll-indicator">
          SCROLL TO EXPLORE
          <ArrowDown size={15} />
        </a>
      </section>

      <section className="highlights-section">
        <div className="container highlights-grid">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div className="highlight-item" key={item.title}>
                <div className="highlight-icon">
                  <Icon size={23} />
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

      <section id="destinations" className="destinations-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                THE WORLD, HANDPICKED
              </span>

              <h2>
                Find your <span>somewhere.</span>
              </h2>

              <p>
                From coastal escapes to mountain retreats,
                your next unforgettable journey starts here.
              </p>
            </div>

            <div className="collection-count">
              <strong>05</strong>
              <span>
                DESTINATIONS
                <br />
                TO DISCOVER
              </span>
            </div>
          </div>

          <DestinationGrid />
        </div>
      </section>

      <section className="closing-section">
        <div className="container closing-content">
          <span className="section-eyebrow">
            MAKE IT A JOURNEY
          </span>

          <h2>
            Don&apos;t just see the world.
            <br />
            <span>Feel it.</span>
          </h2>

          <p>
            Every destination has a story. Find the one
            that&apos;s waiting to become yours.
          </p>

          <Link href="#destinations" className="primary-button">
            Start exploring
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
