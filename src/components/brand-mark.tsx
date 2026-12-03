import Image from "next/image";
import { cn } from "@/lib/utils";

const art = {
  lockup: {
    src: "/brand/balsee-couture.png",
    width: 880,
    height: 880,
  },
  wordmark: {
    src: "/brand/balsee-wordmark-menu.png",
    width: 784,
    height: 345,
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
        "inline-flex overflow-hidden bg-[#070707]",
        variant === "lockup"
          ? "shadow-[0_28px_60px_-32px_rgba(36,20,6,0.8)]"
          : "shadow-[0_12px_28px_-18px_rgba(36,20,6,0.85)]",
        className,
      )}
    >
      <Image
        src={image.src}
        alt="BalSee Couture"
        width={image.width}
        height={image.height}
        priority={priority}
        quality={95}
        className={cn("block h-auto w-auto max-w-none", imageClassName)}
      />
    </span>
  );
}
