import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="not-found-page">
      <Compass size={54} strokeWidth={1.2} />

      <span className="section-eyebrow">LOST YOUR WAY?</span>

      <h1>404</h1>

      <h2>This destination doesn&apos;t exist.</h2>

      <p>
        Looks like this journey hasn&apos;t been mapped yet.
        Let&apos;s help you find another adventure.
      </p>

      <Link href="/" className="primary-button">
        <ArrowLeft size={18} />
        Return home
      </Link>
    </section>
  );
}
