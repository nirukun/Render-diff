"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface MediaFrameProps extends HTMLAttributes<HTMLDivElement> {
  src: string;
  alt?: string;
  caption?: string;
  type?: "image" | "video";
  aspectRatio?: "16/9" | "4/3" | "1/1";
}

export const MediaFrame = forwardRef<HTMLDivElement, MediaFrameProps>(
  ({ className, src, alt, caption, type = "image", aspectRatio = "16/9", ...props }, ref) => {
    const aspectRatios = {
      "16/9": "aspect-video",
      "4/3": "aspect-[4/3]",
      "1/1": "aspect-square",
    };

    return (
      <div
        ref={ref}
        className={cn("media-frame relative bg-ink rounded-[8px] overflow-hidden", aspectRatios[aspectRatio], className)}
        {...props}
      >
        {type === "video" ? (
          <video
            src={src}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img src={src} alt={alt || ""} className="w-full h-full object-cover" loading="lazy" />
        )}
        {caption && (
          <div className="media-caption">
            {caption}
          </div>
        )}
      </div>
    );
  }
);

MediaFrame.displayName = "MediaFrame";