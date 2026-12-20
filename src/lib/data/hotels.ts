
import "server-only";

import hotelsData from "@/data/hotels.json";

export interface Hotel {
  id: string;
  name: string;
  destinationSlug: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  latitude: number;
  longitude: number;
  nearbyStopIds: string[];
  amenities: string[];
  roomTypes: string[];
  image: string;
}

const hotels = hotelsData as Hotel[];

export function getAllHotels(): Hotel[] {
  return hotels;
}

export function getHotelsByDestination(
  destinationSlug: string
): Hotel[] {
  return hotels.filter(
    (hotel) => hotel.destinationSlug === destinationSlug
  );
}

export function getHotelById(
  hotelId: string
): Hotel | undefined {
  return hotels.find((hotel) => hotel.id === hotelId);
}

export function getHotelCount(): number {
  return hotels.length;
}
