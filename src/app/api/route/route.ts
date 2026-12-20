import { NextRequest, NextResponse } from "next/server";
import { getDestinationBySlug } from "@/lib/data/destinations";
import type {
  ItineraryRoute,
  RouteLeg,
  Stop,
} from "@/types";

interface OsrmResponse {
  code: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: {
      coordinates: [number, number][];
    };
  }[];
}

function calculateDistance(from: Stop, to: Stop): number {
  const earthRadius = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(to.latitude - from.latitude);
  const longitudeDifference = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function calculateLeg(
  from: Stop,
  to: Stop
): Promise<RouteLeg> {
  const coordinates = `${from.longitude},${from.latitude};${to.longitude},${to.latitude}`;

  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      throw new Error("Routing service unavailable");
    }

    const result = (await response.json()) as OsrmResponse;
    const route = result.routes?.[0];

    if (result.code !== "Ok" || !route) {
      throw new Error("No route found");
    }

    return {
      fromStopId: from.id,
      toStopId: to.id,
      distanceKm: Number((route.distance / 1000).toFixed(1)),
      durationMinutes: Math.round(route.duration / 60),
      coordinates: route.geometry.coordinates.map(
        ([longitude, latitude]) => [latitude, longitude]
      ),
    };
  } catch {
    // Fallback: approximate straight-line distance.
    const distanceKm = calculateDistance(from, to);

    return {
      fromStopId: from.id,
      toStopId: to.id,
      distanceKm: Number(distanceKm.toFixed(1)),
      durationMinutes: Math.round((distanceKm / 30) * 60),
      coordinates: [
        [from.latitude, from.longitude],
        [to.latitude, to.longitude],
      ],
    };
  }
}

export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Destination slug is required." },
        { status: 400 }
      );
    }

    const destination = await getDestinationBySlug(slug);

    if (!destination) {
      return NextResponse.json(
        { success: false, message: "Destination not found." },
        { status: 404 }
      );
    }

    const days = [...new Set(destination.stops.map((stop) => stop.day))]
      .sort((a, b) => a - b);

    const legs: RouteLeg[] = [];

    for (const day of days) {
      const dayStops = destination.stops
        .filter((stop) => stop.day === day)
        .sort((a, b) => a.time.localeCompare(b.time));

      for (let index = 0; index < dayStops.length - 1; index++) {
        const leg = await calculateLeg(
          dayStops[index],
          dayStops[index + 1]
        );

        legs.push(leg);
      }
    }

    const route: ItineraryRoute = {
      destinationSlug: destination.slug,
      legs,
      totalDistanceKm: Number(
        legs.reduce((total, leg) => total + leg.distanceKm, 0).toFixed(1)
      ),
      totalDurationMinutes: legs.reduce(
        (total, leg) => total + leg.durationMinutes,
        0
      ),
    };

    return NextResponse.json({
      success: true,
      data: route,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to calculate the itinerary route.",
      },
      { status: 500 }
    );
  }
}
