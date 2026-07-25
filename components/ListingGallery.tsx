"use client";

import Image from "next/image";
import { useState } from "react";
import { listingImageUrl } from "@/lib/supabase/images";

export function ListingGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-brand-100 text-brand-400">
        No image
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-brand-100">
        <Image
          src={listingImageUrl(images[active])}
          alt={title}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 50vw, 100vw"
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((path, i) => (
            <button
              key={path}
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 overflow-hidden rounded-md border-2 ${
                i === active ? "border-brand-600" : "border-transparent"
              }`}
            >
              <Image src={listingImageUrl(path)} alt="" fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
