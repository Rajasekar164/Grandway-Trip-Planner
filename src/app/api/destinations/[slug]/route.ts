import { NextResponse } from "next/server";
import { getDestinationBySlug } from "@/lib/data/destinations";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { slug } = await context.params;
    const destination = await getDestinationBySlug(slug);

    if (!destination) {
      return NextResponse.json(
        {
          success: false,
          message: "Destination not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      data: destination,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve destination.",
      },
      {
        status: 500,
      }
    );
  }
}
