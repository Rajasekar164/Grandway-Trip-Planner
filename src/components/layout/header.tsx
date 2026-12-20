
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Menu,
  UserRound,
  LogOut,
  ShoppingBag,
} from "lucide-react";

import { useCart } from "@/context/cart-context";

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
  const pathname = usePathname();

  const { cartCount, isLoaded } = useCart();

  const [user, setUser] = useState<HeaderUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Prevent server/client hydration mismatch.
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Retrieve authenticated session.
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

  // Logout.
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

      setUser(null);
      window.location.replace("/");
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
    }
  }

  function closeMobileMenu() {
    document
      .getElementById("mobile-navigation")
      ?.classList.remove("mobile-open");
  }

  const dashboardLink =
    user?.role === "agent" ? "/agent" : "/my-trips";

  const dashboardLabel =
    user?.role === "agent" ? "Agent Dashboard" : "My Trips";

  // Keep the first server and browser render identical.
  const displayedCartCount =
    isMounted && isLoaded ? cartCount : 0;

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

        {/* Account and cart actions */}
        <div className="header-actions">
          {/* Shopping cart */}
          <Link
            href="/cart"
            className="relative inline-flex items-center justify-center rounded-xl border border-[#DCE4DF] p-3 text-[#103C34] transition hover:bg-[#F0F5F1]"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={20} />

            {displayedCartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#176B58] px-1 text-[11px] font-bold text-white">
                {displayedCartCount > 99
                  ? "99+"
                  : displayedCartCount}
              </span>
            )}
          </Link>

          {/* Account */}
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

        <Link href="/cart" onClick={closeMobileMenu}>
          <ShoppingBag size={16} className="inline mr-2" />
          My Cart
          {isMounted && isLoaded && ` (${cartCount})`}
        </Link>

        {!isLoading && user && (
          <Link href={dashboardLink} onClick={closeMobileMenu}>
            {dashboardLabel}
          </Link>
        )}

        {!isLoading &&
          (user ? (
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
          ))}
      </nav>
    </header>
  );
}
