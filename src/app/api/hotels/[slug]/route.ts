
import { NextRequest, NextResponse } from "next/server";
import { getHotelsByDestination } from "@/lib/data/hotels";
import { getDestinationBySlug } from "@/lib/data/destinations";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const destination = await getDestinationBySlug(slug);

    if (!destination) {
      return NextResponse.json(
        { success: false, message: "Destination not found." },
        { status: 404 }
      );
    }

    const hotels = getHotelsByDestination(slug);

    return NextResponse.json({
      success: true,
      destination: destination.name,
      count: hotels.length,
      data: hotels,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load hotels." },
      { status: 500 }
    );
  }
}
