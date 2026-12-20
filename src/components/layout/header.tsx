"use client";

import Link from "next/link";
import { Compass, Menu, UserRound } from "lucide-react";

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Compass size={25} strokeWidth={1.8} />
          </span>
          <span>
            <span className="brand-name">GRANDWAY</span>
            <span className="brand-tagline">EXPLORE BEYOND</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/#destinations">Destinations</Link>
          <Link href="/my-trips">My Trips</Link>
        </nav>

        <div className="header-actions">
          <Link href="/login" className="login-link">
            <UserRound size={17} />
            <span>Sign in</span>
          </Link>

          <Link href="/login" className="header-cta">
            Start exploring
          </Link>

          <button
            type="button"
            className="mobile-menu"
            aria-label="Toggle navigation"
            aria-controls="mobile-navigation"
            onClick={() => {
              document
                .getElementById("mobile-navigation")
                ?.classList.toggle("mobile-open");
            }}
          >
            <Menu size={23} />
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className="mobile-navigation"
        aria-label="Mobile navigation"
      >
        <Link href="/" onClick={() => document.getElementById("mobile-navigation")?.classList.remove("mobile-open")}>Home</Link>
        <Link href="/#destinations" onClick={() => document.getElementById("mobile-navigation")?.classList.remove("mobile-open")}>Destinations</Link>
        <Link href="/my-trips" onClick={() => document.getElementById("mobile-navigation")?.classList.remove("mobile-open")}>My Trips</Link>
        <Link href="/login" onClick={() => document.getElementById("mobile-navigation")?.classList.remove("mobile-open")}>Sign in</Link>
      </nav>
    </header>
  );
}
