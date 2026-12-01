import { useId } from "react";
import { MOTIFS, type Kind, type Motif } from "@/lib/wardrobe";
import { cn } from "@/lib/utils";

type LookProps = {
  motif: Motif;
  kind: Kind;
  silhouette?: string;
  label?: string;
  className?: string;
};

export function Look({ motif, kind, silhouette, label, className }: LookProps) {
  const tone = MOTIFS[motif];
  const pattern = useId().replace(/:/g, "");
  const wide = silhouette === "Wide sail";
  const tapered = silhouette === "Tapered cuff";
  const cropped = silhouette === "Cropped";
  const scaleX = wide ? 1.12 : tapered ? 0.9 : 1;
  const scaleY = cropped ? 0.86 : 1;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundColor: tone.ground }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 400 520" className="h-full w-full">
        <defs>
          <pattern id={pattern} width="22" height="22" patternUnits="userSpaceOnUse">
            <PatternShape motif={motif} thread={tone.thread} />
          </pattern>
        </defs>
        <rect width="400" height="520" fill={tone.ground} />
        <rect width="400" height="520" fill={`url(#${pattern})`} />
        <g
          transform={`translate(200 250) scale(${scaleX} ${scaleY}) translate(-200 -250)`}
          fill={tone.cloth}
          stroke={tone.stitch}
          strokeWidth="2.4"
          strokeLinejoin="round"
        >
          {kind === "harem-pants" ? <Pants silhouette={silhouette} /> : <Top silhouette={silhouette} />}
        </g>
      </svg>
    </div>
  );
}

function PatternShape({ motif, thread }: { motif: Motif; thread: string }) {
  if (motif === "indigo") {
    return <path d="M11 1 L21 11 L11 21 L1 11 Z" fill="none" stroke={thread} strokeWidth="1" />;
  }
  if (motif === "clay" || motif === "olive") {
    return <path d="M0 11 H22 M11 0 V22" stroke={thread} strokeWidth="1" />;
  }
  if (motif === "monsoon") {
    return <path d="M0 22 L22 0 M-6 6 L6 -6 M16 28 L28 16" stroke={thread} strokeWidth="1" />;
  }
  if (motif === "saffron" || motif === "brass") {
    return <circle cx="4" cy="4" r="1.6" fill={thread} />;
  }
  if (motif === "ivory") {
    return <rect x="1" y="1" width="20" height="20" fill="none" stroke={thread} strokeWidth="0.6" />;
  }
  return <path d="M0 8 H22 M0 16 H22" stroke={thread} strokeWidth="0.8" />;
}

function Pants({ silhouette }: { silhouette?: string }) {
  const high = silhouette === "High rise";
  const pleated = silhouette === "Pleated";
  const waistY = high ? 64 : 86;
  return (
    <g>
      <path d="M146 132 C118 168 86 230 96 300 C108 372 132 410 150 448 L162 478 H198 L190 392 C184 348 196 318 200 308 C204 318 216 348 210 392 L202 478 H238 L250 448 C268 410 292 372 304 300 C314 230 282 168 254 132 Z" />
      <rect x="142" y={waistY} width="116" height={high ? 52 : 40} rx="7" />
      <path d="M162 478 H198 M202 478 H238" fill="none" strokeWidth="3" />
      {pleated ? (
        <g fill="none" strokeWidth="1.4">
          <path d="M168 140 V250" />
          <path d="M184 136 V260" />
          <path d="M216 136 V260" />
          <path d="M232 140 V250" />
        </g>
      ) : null}
    </g>
  );
}

function Top({ silhouette }: { silhouette?: string }) {
  if (silhouette === "Camp shirt") {
    return (
      <g>
        <path d="M150 118 L92 150 L112 214 L154 188 L150 330 L250 330 L246 188 L288 214 L308 150 L250 118 Z" />
        <path d="M176 118 L200 146 L224 118" fill="none" />
      </g>
    );
  }
  if (silhouette === "Boxy") {
    return <path d="M118 140 L96 176 L128 196 L128 318 L272 318 L272 196 L304 176 L282 140 L230 128 L200 150 L170 128 Z" />;
  }
  if (silhouette === "Wrap") {
    return (
      <g>
        <path d="M156 120 L112 156 L132 214 L160 190 L168 300 L250 300 L246 188 L286 160 L250 116 Z" />
        <path d="M168 150 L236 230" fill="none" />
      </g>
    );
  }
  if (silhouette === "Tunic") {
    return <path d="M158 112 L108 146 L128 196 L158 176 L150 360 L250 360 L242 176 L272 196 L292 146 L242 112 L214 132 L186 112 Z" />;
  }
  return (
    <path
      fillRule="evenodd"
      d="M156 112 L114 146 L134 206 L164 180 L160 292 L240 292 L236 180 L266 206 L286 146 L244 112 C230 136 170 136 156 112 Z M184 124 C184 142 216 142 216 124 C216 116 184 116 184 124 Z"
    />
  );
}
