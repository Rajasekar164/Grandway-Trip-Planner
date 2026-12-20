
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag, ArrowRight } from "lucide-react";

import { useCart } from "@/context/cart-context";

interface SelectHotelButtonProps {
  hotelId: string;
  hotelName: string;
  destinationSlug: string;
  pricePerNight: number;
  image: string;
}

export default function SelectHotelButton({
  hotelId,
  hotelName,
  destinationSlug,
  pricePerNight,
  image,
}: SelectHotelButtonProps) {
  const router = useRouter();

  const { addToCart, isInCart, isLoaded } = useCart();

  const [added, setAdded] = useState(false);

  const alreadyAdded = isLoaded && isInCart(hotelId);

  function handleAddToCart() {
    if (alreadyAdded) {
      router.push("/cart");
      return;
    }

    addToCart({
      hotelId,
      hotelName,
      destinationSlug,
      pricePerNight,
      image,
      rooms: 1,
      checkInDate: "",
      checkOutDate: "",
      addedAt: new Date().toISOString(),
    });

    setAdded(true);
  }

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={!isLoaded}
      className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 font-semibold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60 ${
        alreadyAdded || added
          ? "bg-[#103C34] hover:bg-[#176B58]"
          : "bg-[#176B58] hover:bg-[#103C34]"
      }`}
    >
      {alreadyAdded || added ? (
        <>
          <Check size={18} />
          Added to Cart
          <ArrowRight size={18} />
        </>
      ) : (
        <>
          <ShoppingBag size={18} />
          Add to Cart
          <ArrowRight size={18} />
        </>
      )}
    </button>
  );
}
