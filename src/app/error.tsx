"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";

interface ErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorProps) {
  return (
    <section className="loading-page">
      <TriangleAlert size={42} />

      <h2>Something went wrong.</h2>

      <p>
        {error.message || "We couldn't load this page. Please try again."}
      </p>

      <button onClick={reset} className="primary-button">
        <RefreshCw size={17} /> Try again
      </button>
    </section>
  );
}
