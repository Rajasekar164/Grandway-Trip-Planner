
import { NextResponse } from "next/server";
import { getAllHotels } from "@/lib/data/hotels";

export async function GET() {
  try {
    const hotels = getAllHotels();

    return NextResponse.json({
      success: true,
      count: hotels.length,
      data: hotels,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to load hotels.",
      },
      { status: 500 }
    );
  }
}
