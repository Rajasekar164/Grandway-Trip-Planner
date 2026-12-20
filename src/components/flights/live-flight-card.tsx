
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Wifi,
  WifiOff,
  Plane,
  Radio,
  RefreshCw,
} from "lucide-react";
import type { FlightEvent } from "@/types";

type ConnectionStatus = "connecting" | "live" | "reconnecting" | "offline";

interface LiveFlightCardProps {
  bookingId: string;
}

export default function LiveFlightCard({
  bookingId,
}: LiveFlightCardProps) {
  const [flight, setFlight] = useState<FlightEvent | null>(null);
  const [connection, setConnection] =
    useState<ConnectionStatus>("connecting");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const previousFlight = useRef<FlightEvent | null>(null);
  const notificationsEnabledRef = useRef(false);

  useEffect(() => {
    notificationsEnabledRef.current = notificationsEnabled;
  }, [notificationsEnabled]);

  useEffect(() => {
    const source = new EventSource(
      `/api/flights/${encodeURIComponent(bookingId)}/stream`
    );

    const handleOnline = () => {
      setConnection("reconnecting");
    };

    const handleOffline = () => {
      setConnection("offline");
    };

    source.onopen = () => {
      setConnection("live");
    };

    source.onmessage = (event: MessageEvent<string>) => {
      try {
        const nextFlight = JSON.parse(event.data) as FlightEvent;
        const previous = previousFlight.current;

        if (previous && notificationsEnabledRef.current) {
          const changes: string[] = [];

          if (previous.gate !== nextFlight.gate) {
            changes.push(`Gate changed to ${nextFlight.gate}`);
          }

          if (previous.terminal !== nextFlight.terminal) {
            changes.push(`Terminal changed to ${nextFlight.terminal}`);
          }

          if (previous.status !== nextFlight.status) {
            changes.push(`Flight status: ${nextFlight.status}`);
          }

          if (changes.length > 0) {
            const message = changes.join(". ");
            setNotificationMessage(message);

            if (
              typeof Notification !== "undefined" &&
              Notification.permission === "granted"
            ) {
              new Notification("Grandway flight update", {
                body: message,
                icon: "/favicon.ico",
              });
            }
          }
        }

        previousFlight.current = nextFlight;
        setFlight(nextFlight);
        setLastUpdated(new Date());
        setSecondsAgo(0);
        setConnection("live");
      } catch {
        setConnection("reconnecting");
      }
    };

    source.onerror = () => {
      setConnection(
        navigator.onLine ? "reconnecting" : "offline"
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      source.close();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [bookingId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (lastUpdated) {
        setSecondsAgo(
          Math.floor((Date.now() - lastUpdated.getTime()) / 1000)
        );
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [lastUpdated]);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setNotificationMessage(
        "This browser does not support notifications."
      );
      return;
    }

    if (Notification.permission === "denied") {
      setNotificationMessage(
        "Notifications are blocked in your browser settings."
      );
      return;
    }

    const permission =
      Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;

    if (permission === "granted") {
      const nextValue = !notificationsEnabled;
      notificationsEnabledRef.current = nextValue;
      setNotificationsEnabled(nextValue);

      setNotificationMessage(
        nextValue
          ? "Flight notifications enabled."
          : "Notifications turned off."
      );
    } else {
      setNotificationMessage(
        "Notification permission was not granted."
      );
    }
  }

  const connectionDetails: Record<
    ConnectionStatus,
    { label: string; color: string; dot: string }
  > = {
    connecting: {
      label: "Connecting",
      color: "text-amber-700 bg-amber-50",
      dot: "bg-amber-500",
    },
    live: {
      label: "Live updates",
      color: "text-emerald-700 bg-emerald-50",
      dot: "bg-emerald-500",
    },
    reconnecting: {
      label: "Reconnecting",
      color: "text-amber-700 bg-amber-50",
      dot: "bg-amber-500",
    },
    offline: {
      label: "Offline",
      color: "text-red-700 bg-red-50",
      dot: "bg-red-500",
    },
  };

  const connectionInfo = connectionDetails[connection];

  return (
    <section className="overflow-hidden rounded-2xl border border-[#DCE4DF] bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 md:px-6">
        <div>
          <div className="flex items-center gap-2">
            <Plane size={19} className="text-[#176B58]" />
            <h3 className="text-lg font-bold text-[#103C34]">
              Live flight tracker
            </h3>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Automatic flight information from our simulator
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${connectionInfo.color}`}
          aria-live="polite"
        >
          <span
            className={`h-2 w-2 rounded-full ${connectionInfo.dot} ${
              connection === "live" ? "animate-pulse" : ""
            }`}
          />
          {connectionInfo.label}
        </span>
      </div>

      <div className="p-5 md:p-6">
        {!flight ? (
          <div className="flex items-center gap-3 rounded-xl bg-[#F5F7F4] p-5">
            {connection === "offline" ? (
              <WifiOff className="text-red-600" size={22} />
            ) : (
              <RefreshCw
                className="animate-spin text-[#176B58]"
                size={22}
              />
            )}

            <div>
              <p className="text-sm font-semibold text-[#103C34]">
                {connection === "offline"
                  ? "You are offline"
                  : "Connecting to flight updates..."}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {connection === "offline"
                  ? "Flight updates will resume when your connection returns."
                  : "Waiting for the latest flight information."}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-widest text-gray-400">
                  FLIGHT NUMBER
                </p>
                <h4 className="mt-1 text-2xl font-extrabold text-[#103C34]">
                  {flight.flightNumber}
                </h4>
                <p className="mt-1 text-sm text-gray-500">
                  {flight.airline}
                </p>
              </div>

              <div className="rounded-xl bg-[#EDF3EF] p-4 text-[#176B58]">
                <Plane size={26} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <div className="rounded-xl bg-[#F5F7F4] p-4">
                <p className="text-xs text-gray-500">Flight status</p>
                <p className="mt-2 font-bold text-[#103C34]">
                  {flight.status}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F7F4] p-4">
                <p className="text-xs text-gray-500">Boarding gate</p>
                <p className="mt-2 text-xl font-extrabold text-[#176B58]">
                  {flight.gate}
                </p>
              </div>

              <div className="col-span-2 rounded-xl bg-[#F5F7F4] p-4 md:col-span-1">
                <p className="text-xs text-gray-500">Terminal</p>
                <p className="mt-2 font-bold text-[#103C34]">
                  {flight.terminal}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              {connection === "live" ? (
                <Wifi size={14} className="text-emerald-600" />
              ) : (
                <WifiOff size={14} className="text-amber-600" />
              )}

              {connection === "offline"
                ? "Connection lost. Showing the last received update."
                : `Updated ${secondsAgo} seconds ago`}
            </div>
          </>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={enableNotifications}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE4DF] px-4 py-3 text-sm font-semibold text-[#103C34] transition hover:bg-[#F5F7F4]"
          >
            {notificationsEnabled ? (
              <Bell size={16} />
            ) : (
              <BellOff size={16} />
            )}
            {notificationsEnabled ? "Notifications on" : "Notify me"}
          </button>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Radio size={14} />
            Automatic updates
          </div>
        </div>

        {notificationMessage && (
          <p
            className="mt-3 rounded-lg bg-[#EDF3EF] px-3 py-2 text-xs text-[#176B58]"
            aria-live="polite"
          >
            {notificationMessage}
          </p>
        )}
      </div>
    </section>
  );
}
