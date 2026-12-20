
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Compass,
  Menu,
  UserRound,
  LogOut,
} from "lucide-react";

interface HeaderUser {
  id: string;
  name: string;
  email: string;
  role: "traveller" | "agent";
}

interface SessionResponse {
  success: boolean;
  data?: {
    user: HeaderUser;
  };
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<HeaderUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Retrieve the current authenticated session.
  useEffect(() => {
    let active = true;

    async function loadSession() {
      setIsLoading(true);

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        const result: SessionResponse = await response.json();

        if (active && response.ok && result.success && result.data) {
          setUser(result.data.user);
        } else if (active) {
          setUser(null);
        }
      } catch (error) {
        console.error("Session loading error:", error);

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      active = false;
    };
  }, [pathname]);

  // Logout the current account.
  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }

      // Clear the client-side account information.
      setUser(null);

      // Reload the homepage with the cleared session cookie.
      window.location.replace("/");
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
    }
  }

  // Close the mobile navigation.
  function closeMobileMenu() {
    document
      .getElementById("mobile-navigation")
      ?.classList.remove("mobile-open");
  }

  // Choose the dashboard based on account role.
  const dashboardLink =
    user?.role === "agent" ? "/agent" : "/my-trips";

  const dashboardLabel =
    user?.role === "agent" ? "Agent Dashboard" : "My Trips";

  return (
    <header className="site-header">
      <div className="container header-inner">

        {/* Grandway logo */}
        <Link href="/" className="brand">
          <span className="brand-icon">
            <Compass size={25} strokeWidth={1.8} />
          </span>

          <span>
            <span className="brand-name">GRANDWAY</span>
            <span className="brand-tagline">EXPLORE BEYOND</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>

          <Link href="/#destinations">Destinations</Link>

          {!isLoading && user && (
            <Link href={dashboardLink}>
              {dashboardLabel}
            </Link>
          )}
        </nav>

        {/* Account actions */}
        <div className="header-actions">
          {isLoading ? (
            <span className="login-link" aria-label="Loading account">
              Loading...
            </span>
          ) : user ? (
            <>
              <Link href={dashboardLink} className="login-link">
                <UserRound size={17} />
                <span>{dashboardLabel}</span>
              </Link>

              <button
                type="button"
                className="header-cta"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut size={16} />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="login-link">
                <UserRound size={17} />
                <span>Sign in</span>
              </Link>

              <Link href="/login" className="header-cta">
                Start exploring
              </Link>
            </>
          )}

          {/* Mobile menu button */}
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

      {/* Mobile navigation */}
      <nav
        id="mobile-navigation"
        className="mobile-navigation"
        aria-label="Mobile navigation"
      >
        <Link href="/" onClick={closeMobileMenu}>
          Home
        </Link>

        <Link href="/#destinations" onClick={closeMobileMenu}>
          Destinations
        </Link>

        {!isLoading && user && (
          <Link href={dashboardLink} onClick={closeMobileMenu}>
            {dashboardLabel}
          </Link>
        )}

        {!isLoading && (
          user ? (
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                handleLogout();
              }}
              disabled={isLoggingOut}
            >
              <LogOut size={16} />
              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          ) : (
            <Link href="/login" onClick={closeMobileMenu}>
              Sign in
            </Link>
          )
        )}
      </nav>
    </header>
  );
}
