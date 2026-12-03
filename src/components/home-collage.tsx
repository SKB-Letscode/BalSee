import { connection } from "next/server";
import Image from "next/image";
import { cn } from "@/lib/utils";

const photos = [
  {
    src: "/home/slide-01.jpg",
    alt: "Red and black check harem pants with a black hoodie, seated on a street bollard",
  },
  {
    src: "/home/slide-02.jpg",
    alt: "Red and black check harem pants with a black hoodie, standing with hands in the pockets",
  },
  {
    src: "/home/slide-03.jpg",
    alt: "Green paisley harem pants with a printed shirt, seated on the pavement",
  },
  {
    src: "/home/slide-04.jpg",
    alt: "Red and black check harem pants with the hood up, standing against a painted wall",
  },
  {
    src: "/home/slide-05.jpg",
    alt: "Red and black check harem pants, seated low on the street",
  },
  {
    src: "/home/slide-06.jpg",
    alt: "Green paisley harem pants with a printed overshirt, standing on the pavement",
  },
  {
    src: "/home/slide-07.jpg",
    alt: "Red and black check harem pants in a wide seat between street bollards",
  },
  {
    src: "/home/slide-08.jpg",
    alt: "Red and black check harem pants, reclining on stone steps",
  },
] as const;

const layouts = [
  [
    "left-[4%] top-[12%] z-20 w-[68%] -rotate-2",
    "right-[0%] top-[0%] z-10 w-[48%] rotate-6",
    "right-[6%] bottom-[0%] z-30 w-[44%] rotate-2",
  ],
  [
    "right-[4%] top-[12%] z-20 w-[68%] rotate-2",
    "left-[-4%] top-[0%] z-10 w-[48%] -rotate-6",
    "left-[6%] bottom-[0%] z-30 w-[44%] -rotate-2",
  ],
] as const;

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export async function HomeCollage() {
  await connection();
  const chosen = shuffle(photos).slice(0, 3);
  const places = layouts[Math.floor(Math.random() * layouts.length)];

  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-2xl sm:aspect-auto sm:h-[700px]">
      {chosen.map((photo, index) => (
        <figure
          key={photo.src}
          className={cn(
            "absolute bg-background p-2 shadow-[0_22px_40px_-28px_rgba(36,20,6,0.85)] ring-1 ring-foreground/15",
            places[index],
          )}
        >
          <div className="relative aspect-[3/4]">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 1024px) 26rem, 80vw"
              priority={index === 0}
              className="object-cover"
            />
          </div>
        </figure>
      ))}
    </div>
  );
}

export function HomeCollageFallback() {
  return <div className="mx-auto aspect-[4/5] w-full max-w-2xl sm:aspect-auto sm:h-[700px]" />;
}
