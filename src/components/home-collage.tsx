import { connection } from "next/server";
import Image from "next/image";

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

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function Frame({
  photo,
  className,
  priority = false,
  sizes,
}: {
  photo: (typeof photos)[number];
  className: string;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <figure className={className}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-[center_32%]"
      />
    </figure>
  );
}

export async function HomeCollage() {
  await connection();
  const [lead, left, right] = shuffle(photos);

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="grid grid-cols-2 gap-2 sm:h-[640px] sm:grid-cols-[1.55fr_1fr] sm:grid-rows-2 sm:gap-3">
        <Frame
          photo={lead}
          priority
          sizes="(min-width: 1024px) 24rem, 90vw"
          className="relative col-span-2 aspect-[3/4] overflow-hidden sm:col-span-1 sm:row-span-2 sm:aspect-auto sm:h-full sm:min-h-0"
        />
        <Frame
          photo={left}
          sizes="(min-width: 640px) 16rem, 45vw"
          className="relative aspect-[3/4] overflow-hidden sm:aspect-auto sm:h-full sm:min-h-0"
        />
        <Frame
          photo={right}
          sizes="(min-width: 640px) 16rem, 45vw"
          className="relative aspect-[3/4] overflow-hidden sm:aspect-auto sm:h-full sm:min-h-0"
        />
      </div>
      <p className="mt-3 text-[11px] tracking-[0.22em] uppercase">Worn · the same pant, out the door</p>
    </div>
  );
}

export function HomeCollageFallback() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="aspect-[3/4] w-full sm:h-[640px] sm:aspect-auto" />
    </div>
  );
}
