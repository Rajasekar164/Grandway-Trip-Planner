import Link from "next/link";
import {
  Compass,
  Camera,
  Users,
  Video,
  ArrowUpRight,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div className="footer-brand">
          <Link href="/" className="brand footer-logo">
            <span className="brand-icon">
              <Compass size={25} />
            </span>

            <span>
              <span className="brand-name">GRANDWAY</span>
              <span className="brand-tagline">
                EXPLORE BEYOND
              </span>
            </span>
          </Link>

          <p>
            Every journey begins with a destination.
            Make yours extraordinary with Grandway.
          </p>

          <div className="social-links">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Camera size={19} />
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <Users size={19} />
            </a>

            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <Video size={19} />
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link href="/#destinations">Destinations</Link>
          <Link href="/">Discover trips</Link>
          <Link href="/my-trips">My bookings</Link>
        </div>

        <div className="footer-column">
          <h3>Account</h3>
          <Link href="/login">Sign in</Link>
          <Link href="/my-trips">My Trips</Link>
        </div>

        <div className="footer-column">
          <h3>About Grandway</h3>
          <p>Travel thoughtfully. Discover endlessly.</p>
          <p>Made for journeys worth remembering.</p>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © 2026 Grandway. All rights reserved.
        </p>

        <span>
          Explore Beyond. <ArrowUpRight size={12} />
        </span>
      </div>
    </footer>
  );
}
