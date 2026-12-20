import "server-only";

import { z } from "zod";
import destinationsData from "@/data/destinations.json";
import type { Destination } from "@/types";

const stopSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.enum([
    "beach",
    "restaurant",
    "attraction",
    "temple",
    "nature",
    "adventure",
    "shopping",
    "hotel",
    "viewpoint",
  ]),
  day: z.number().int().min(1),
  time: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

const destinationSchema = z.object({
  slug: z.string(),
  name: z.string(),
  country: z.string(),
  state: z.string(),
  description: z.string(),
  shortDescription: z.string(),
  pricePerNight: z.number().positive(),
  currency: z.string(),
  image: z.string(),
  featured: z.boolean(),
  stops: z.array(stopSchema).min(6),
});

const destinationsSchema = z.array(destinationSchema).min(5);

const destinations: Destination[] =
  destinationsSchema.parse(destinationsData);

export async function getAllDestinations(): Promise<Destination[]> {
  return destinations;
}

export async function getFeaturedDestinations(): Promise<Destination[]> {
  return destinations.filter((destination) => destination.featured);
}

export async function getDestinationBySlug(
  slug: string
): Promise<Destination | undefined> {
  return destinations.find((destination) => destination.slug === slug);
}

export async function getDestinationCount(): Promise<number> {
  return destinations.length;
}
