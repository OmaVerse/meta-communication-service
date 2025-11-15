"use client";

import Image from "next/image";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";

type ImageGalleryProps = {
  images: string[];
  size?: "sm" | "md";
};

export default function ImageView({ images, size = "md" }: ImageGalleryProps) {
  const triggerSizeClass =
    size === "sm" ? "h-24 w-24 rounded-sm" : "h-60 w-60 rounded-md";

  return (
    <PhotoProvider>
      <div className="flex gap-2 max-w-60 overflow-auto">
        {images.map((src, index) => (
          <PhotoView key={index} src={src}>
            <Image
              width={size === "sm" ? 48 : 80}
              height={size === "sm" ? 48 : 80}
              src={src}
              alt={`Image ${index + 1}`}
              priority
              className={`object-cover cursor-pointer shrink-0 ${triggerSizeClass}`}
            />
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  );
}
