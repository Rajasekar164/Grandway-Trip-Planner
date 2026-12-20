
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Compass } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginResponse {
  success: boolean;
  message?: string;
  data?: {
    user: {
      id: string;
      name: string;
      email: string;
      role: "traveller" | "agent";
    };
  };
}

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const result: LoginResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        setServerError(
          result.message || "Unable to sign in. Please try again."
        );
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");

      const safeRedirect =
        redirect?.startsWith("/") && !redirect.startsWith("//")
          ? redirect
          : null;

      const destination =
        safeRedirect ||
        (result.data.user.role === "agent" ? "/agent" : "/my-trips");

      router.replace(destination);
      router.refresh();
    } catch {
      setServerError(
        "Unable to connect to Grandway. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-container">
        <div className="login-intro">
          <span className="login-eyebrow">
            <span />
            YOUR JOURNEY CONTINUES
          </span>

          <h1>
            Welcome
            <br />
            <span>back.</span>
          </h1>

          <p>
            Sign in to continue planning your journeys,
            explore extraordinary destinations and manage
            your bookings with Grandway.
          </p>

          <div className="login-trust">
            <span className="login-trust-icon">
              <LockKeyhole size={17} />
            </span>
            <div>
              <strong>Secure access</strong>
              <span>Your account is protected with secure authentication.</span>
            </div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-brand">
            <span>
              <Compass size={22} />
            </span>
            <div>
              <strong>GRANDWAY</strong>
              <small>EXPLORE BEYOND</small>
            </div>
          </div>

          <div className="login-card-heading">
            <span>MEMBER ACCESS</span>
            <h2>Sign in to your account</h2>
            <p>Enter your credentials to continue.</p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <span className="login-error">
                  {errors.email.message}
                </span>
              )}
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>

              <div className="login-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register("password")}
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errors.password && (
                <span className="login-error">
                  {errors.password.message}
                </span>
              )}
            </div>

            {serverError && (
              <div className="login-server-error" role="alert">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign in to Grandway"}
            </button>
          </form>

          <div className="login-card-footer">
            <LockKeyhole size={14} />
            <span>Your login information is securely processed.</span>
          </div>

          <Link href="/" className="login-back-home">
            ← Back to exploring
          </Link>
        </div>
      </div>
    </section>
  );
}
