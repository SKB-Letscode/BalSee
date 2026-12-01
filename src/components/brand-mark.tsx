import Image from "next/image";
import { cn } from "@/lib/utils";

const art = {
  lockup: {
    src: "/brand/balsee-logo.jpg",
    width: 691,
    height: 634,
  },
  wordmark: {
    src: "/brand/balsee-wordmark.jpg",
    width: 731,
    height: 248,
  },
} as const;

export function BrandMark({
  variant = "lockup",
  priority = false,
  className,
  imageClassName,
}: {
  variant?: keyof typeof art;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  const image = art[variant];
  return (
    <span
      className={cn(
        "inline-flex overflow-hidden bg-[#070707] ring-1 ring-[#e2c58a]/80",
        variant === "lockup"
          ? "p-1.5 shadow-[0_28px_60px_-32px_rgba(36,20,6,0.8)]"
          : "px-1.5 py-1 shadow-[0_12px_28px_-18px_rgba(36,20,6,0.85)]",
        className,
      )}
    >
      <Image
        src={image.src}
        alt="BalSee Comfies"
        width={image.width}
        height={image.height}
        priority={priority}
        className={cn("block h-auto w-auto max-w-none", imageClassName)}
      />
    </span>
  );
}
