import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const photos = [
  {
    src: "/home/slide-01.jpg",
    alt: "Red and black check harem pants with a black hoodie, seated on a street bollard",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-02.jpg",
    alt: "Red and black check harem pants with a black hoodie, standing with hands in the pockets",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-03.jpg",
    alt: "Green paisley harem pants with a printed shirt, seated on the pavement",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-04.jpg",
    alt: "Red and black check harem pants with the hood up, standing against a painted wall",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-05.jpg",
    alt: "Red and black check harem pants, seated low on the street",
    width: 1024,
    height: 683,
  },
  {
    src: "/home/slide-06.jpg",
    alt: "Green paisley harem pants with a printed overshirt, standing on the pavement",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-07.jpg",
    alt: "Red and black check harem pants in a wide seat between street bollards",
    width: 683,
    height: 1024,
  },
  {
    src: "/home/slide-08.jpg",
    alt: "Red and black check harem pants, reclining on stone steps",
    width: 1024,
    height: 683,
  },
] as const;

type Photo = (typeof photos)[number];

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

const stage = "h-[calc(100svh-15.25rem)] w-full items-center justify-center";

function Frame({
  photo,
  className,
  priority = false,
  sizes,
  align = "center",
  children,
}: {
  photo: Photo;
  className?: string;
  priority?: boolean;
  sizes: string;
  align?: "center" | "bottom";
  children?: ReactNode;
}) {
  return (
    <figure className={cn("relative h-full min-h-0 w-full overflow-hidden", className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={align === "bottom" ? "object-contain object-bottom" : "object-contain object-center"}
      />
      {children}
    </figure>
  );
}

function HeroCopy() {
  return (
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 text-white sm:p-6">
      <p className="text-[11px] tracking-[0.22em] uppercase">The old seat, cut for now</p>
      <h1 className="font-display mt-2 max-w-xl text-[clamp(1.5rem,3vw,2.8rem)] leading-none">Room to sit. Room to breathe.</h1>
      <p className="mt-3 hidden max-w-md text-sm leading-6 sm:block">
        A low seat, a full thigh, a soft waist, and a cuff at the ankle. Sit, fold, stand, and wear it out the door.
      </p>
      <div className="mt-4 flex flex-wrap gap-3 sm:mt-6">
        <Link href="/shop?kind=harem-pants" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-none px-4 text-sm sm:h-12 sm:px-6 sm:text-base")}>
          Shop harem pants
        </Link>
        <Link
          href="/shop?kind=top"
          className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-none border-white bg-transparent px-4 text-sm text-white hover:bg-white/15 hover:text-white sm:h-12 sm:px-6 sm:text-base")}
        >
          Shop light tops
        </Link>
      </div>
    </div>
  );
}

export async function HomeCollage() {
  await connection();
  const portraits = shuffle(photos.filter((photo) => photo.height > photo.width)).slice(0, 2);
  const landscapes = shuffle(photos.filter((photo) => photo.width > photo.height));
  const [left, right] = portraits;
  const [upper, lower] = landscapes;

  return (
    <>
      <div className="grid grid-cols-2 gap-1 lg:hidden">
        <Frame photo={left} priority align="bottom" sizes="100vw" className="col-span-2 aspect-[2/3]">
          <HeroCopy />
        </Frame>
        <Frame photo={upper} sizes="50vw" className="aspect-[3/2]" />
        <Frame photo={lower} sizes="50vw" className="aspect-[3/2]" />
        <Frame photo={right} sizes="100vw" className="col-span-2 aspect-[2/3]" />
      </div>
      <div className={cn(stage, "hidden lg:flex")}>
        <div className="grid aspect-[25/12] w-[min(100%,calc((100svh-15.25rem)*25/12))] grid-cols-[8fr_9fr_8fr] grid-rows-2 gap-1">
          <Frame photo={left} priority align="bottom" sizes="32vw" className="col-start-1 row-span-2 row-start-1">
            <HeroCopy />
          </Frame>
          <Frame photo={upper} sizes="36vw" className="col-start-2 row-start-1" />
          <Frame photo={lower} sizes="36vw" className="col-start-2 row-start-2" />
          <Frame photo={right} sizes="32vw" className="col-start-3 row-span-2 row-start-1" />
        </div>
      </div>
    </>
  );
}

export function HomeCollageFallback() {
  return (
    <>
      <div className="aspect-[2/3] w-full lg:hidden" />
      <div className={cn(stage, "hidden lg:flex")} />
    </>
  );
}
