import { NextResponse } from "next/server";
import { getAllDestinations } from "@/lib/data/destinations";

export async function GET() {
  try {
    const destinations = await getAllDestinations();

    return NextResponse.json(
      {
        success: true,
        count: destinations.length,
        data: destinations,
      },
      {
        status: 200,
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve destinations.",
      },
      {
        status: 500,
      }
    );
  }
}
