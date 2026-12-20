
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

interface OrderResponse {
  success: boolean;
  message?: string;
  data?: {
    bookingId: string;
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
  };
}

interface VerifyResponse {
  success: boolean;
  message?: string;
}

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal: {
    ondismiss: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

interface AuthResponse {
  success: boolean;
  data?: {
    user: {
      name: string;
      email: string;
      role: "traveller" | "agent";
    };
  };
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", () =>
        resolve(Boolean(window.Razorpay))
      );
      existingScript.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function PaymentPage() {
  const params = useParams<{ bookingId: string }>();
  const router = useRouter();
  const bookingId = params.bookingId;

  const [user, setUser] = useState<AuthResponse["data"]>();
  const [amount, setAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const result: AuthResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          router.replace(
            `/login?redirect=${encodeURIComponent(
              `/payment/${bookingId}`
            )}`
          );
          return;
        }

        if (result.data.user.role !== "traveller") {
          router.replace("/403");
          return;
        }

        if (active) {
          setUser(result.data);
        }
      } catch {
        if (active) {
          setError("Unable to verify your account.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [bookingId, router]);

  async function handlePayment() {
    if (paying || !user) return;

    setError("");
    setPaying(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Unable to load Razorpay Checkout. Please try again."
        );
      }

      const orderResponse = await fetch(
        "/api/payments/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ bookingId }),
        }
      );

      const orderResult: OrderResponse =
        await orderResponse.json();

      if (
        !orderResponse.ok ||
        !orderResult.success ||
        !orderResult.data
      ) {
        throw new Error(
          orderResult.message || "Unable to create payment order."
        );
      }

      setAmount(orderResult.data.amount / 100);

      const options: RazorpayOptions = {
        key: orderResult.data.keyId,
        amount: orderResult.data.amount,
        currency: orderResult.data.currency,
        name: "Grandway",
        description: "Hotel booking payment",
        order_id: orderResult.data.orderId,
        prefill: {
          name: user.user.name,
          email: user.user.email,
        },
        theme: {
          color: "#176B58",
        },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              "/api/payments/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  bookingId,
                  razorpay_order_id:
                    paymentResponse.razorpay_order_id,
                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,
                  razorpay_signature:
                    paymentResponse.razorpay_signature,
                }),
              }
            );

            const verifyResult: VerifyResponse =
              await verifyResponse.json();

            if (!verifyResponse.ok || !verifyResult.success) {
              throw new Error(
                verifyResult.message ||
                  "Payment verification failed."
              );
            }

            router.push(`/confirmation/${bookingId}`);
          } catch (verificationError) {
            setError(
              verificationError instanceof Error
                ? verificationError.message
                : "Payment verification failed."
            );
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (paymentError) {
      setError(
        paymentError instanceof Error
          ? paymentError.message
          : "Unable to start payment."
      );
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F7F4]">
        <LoaderCircle
          className="animate-spin text-[#176B58]"
          size={28}
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7F4] px-5 py-12">
      <div className="mx-auto max-w-xl">
        <Link
          href="/checkout"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#176B58]"
        >
          <ArrowLeft size={17} />
          Back to checkout
        </Link>

        <section className="mt-8 rounded-3xl border border-[#DCE4DF] bg-white p-7 shadow-sm md:p-9">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2ED] text-[#176B58]">
            <CreditCard size={28} />
          </div>

          <p className="mt-6 text-xs font-bold tracking-[0.25em] text-[#176B58]">
            GRANDWAY SECURE PAYMENT
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#103C34]">
            Complete your booking
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Your booking has been created. Continue to Razorpay
            to securely complete your payment.
          </p>

          <div className="mt-8 rounded-2xl bg-[#F0F5F1] p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Booking reference
              </span>
              <span className="max-w-[55%] break-all text-right text-xs font-semibold text-[#103C34]">
                {bookingId}
              </span>
            </div>

            <div className="my-4 border-t border-[#DCE4DF]" />

            <p className="text-sm text-gray-500">
              Amount payable
            </p>

            <p className="mt-2 text-3xl font-bold text-[#103C34]">
              {amount === null
                ? "Calculated securely"
                : `₹${amount.toLocaleString("en-IN")}`}
            </p>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#DCE4DF] p-4">
            <ShieldCheck
              size={21}
              className="shrink-0 text-[#176B58]"
            />
            <p className="text-xs leading-5 text-gray-600">
              Your payment is processed by Razorpay. Grandway
              verifies the payment response on its server before
              confirming your booking.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handlePayment}
            disabled={paying || !user}
            className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-[#176B58] px-5 py-4 font-semibold text-white transition hover:bg-[#103C34] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {paying ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Connecting to Razorpay...
              </>
            ) : (
              <>
                <CreditCard size={19} />
                Proceed to secure payment
              </>
            )}
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            Razorpay Test Mode credentials are used for testing.
          </p>
        </section>
      </div>
    </main>
  );
}
