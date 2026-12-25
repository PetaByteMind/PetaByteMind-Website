import Image from 'next/image';

/** Circuit-brain mark in flat brand colours, drawn pixel for pixel at each size. */
export function Emblem({ size }: { size: 24 | 36 }) {
  return (
    <Image
      src={`/brand/emblem-${size}.png`}
      width={size}
      height={size}
      alt=""
      loading="eager"
      unoptimized
      className="shrink-0 [image-rendering:pixelated]"
    />
  );
}
