import Image from "next/image";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}

export function OptimizedImage({ src, alt, width, height, priority = false, className }: OptimizedImageProps) {
  return (
    <Image src={src} alt={alt} width={width} height={height} sizes={priority ? "(max-width: 760px) 100vw, (max-width: 1700px) 68vw, 1120px" : "(max-width: 650px) 100vw, (max-width: 900px) 50vw, 33vw"} preload={priority} className={className} />
  );
}
