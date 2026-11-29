import { useEffect, useState } from 'react';

export const DEFAULT_IMAGE = `${import.meta.env.BASE_URL}media/individual.png`;
export const DEFAULT_VIDEO = `${import.meta.env.BASE_URL}media/default-calculation.mp4`;
export const resolveMedia = (url: string | null, fallback: string) => url?.trim() || fallback;

export function ServiceImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  const image = failed ? DEFAULT_IMAGE : resolveMedia(src, DEFAULT_IMAGE);
  return <img className={className} src={image} alt={alt} data-default={image === DEFAULT_IMAGE}
    onError={image === DEFAULT_IMAGE ? undefined : () => setFailed(true)} />;
}

export function ServiceVideo({ src, poster, name }: { src: string | null; poster: string | null; name: string }) {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  useEffect(() => { setFailed(false); setFallbackFailed(false); }, [src]);
  const video = failed ? DEFAULT_VIDEO : resolveMedia(src, DEFAULT_VIDEO);
  if (fallbackFailed) return <ServiceImage src={poster} alt={name} className="feedMedia" />;
  return <video className="feedMedia" key={video} src={video} poster={resolveMedia(poster, DEFAULT_IMAGE)}
    autoPlay loop muted playsInline controls aria-label={name} data-default={video === DEFAULT_VIDEO}
    onError={() => video === DEFAULT_VIDEO ? setFallbackFailed(true) : setFailed(true)} />;
}
