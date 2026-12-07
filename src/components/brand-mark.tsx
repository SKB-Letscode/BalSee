import Image from "next/image";
import { cn } from "@/lib/utils";

const art = {
  lockup: {
    src: "/brand/balsee-lockup.png",
    width: 1024,
    height: 682,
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
        "inline-flex overflow-hidden",
        variant === "lockup"
          ? "bg-transparent"
          : "bg-[#070707] shadow-[0_12px_28px_-18px_rgba(36,20,6,0.85)]",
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
        unoptimized={variant === "lockup"}
        className={cn("block h-auto w-auto max-w-none", imageClassName)}
      />
    </span>
  );
}
