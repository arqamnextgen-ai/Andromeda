import React from "react";

export function EditorialMediaBanner({
  src,
  alt,
  figureLabel,
  caption,
  credit,
  heightClass = "h-72 md:h-96",
  children,
}: {
  src: string;
  alt: string;
  figureLabel: string;
  caption: string;
  credit: string;
  heightClass?: string;
  children?: React.ReactNode;
}) {
  return (
    <figure className="overflow-hidden border border-hairline bg-navy">
      <div className={`relative w-full ${heightClass}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,26,43,0.30) 0%, rgba(16,26,43,0.72) 100%)",
          }}
        />
        {children && (
          <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
            {children}
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-navy px-5 py-2.5 font-mono text-[10px] tracking-wider text-steel">
        <span>
          <strong className="text-soft-white">{figureLabel}</strong> — {caption}
        </span>
        <span>{credit}</span>
      </figcaption>
    </figure>
  );
}
