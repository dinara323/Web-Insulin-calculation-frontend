import { useEffect, useState } from 'react';

export const DEFAULT_IMAGE = `${import.meta.env.BASE_URL}media/individual.png`;
const DEMO_VIDEO_FILES = ["food-salmon-loop-c272bef0ff5b.mp4", "calm-breakfast-loop-d67cafb999cf.mp4", "calm-insulin-loop-bf1aa998b3be.mp4", "calm-glucose-care-loop-166170d71619.mp4"];
export const DEFAULT_VIDEO = `${import.meta.env.BASE_URL}media/calm-insulin-loop-bf1aa998b3be.mp4`;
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
  const filename = src?.split('?')[0].split('/').pop();
  const fallback = filename && DEMO_VIDEO_FILES.includes(filename)
    ? `${import.meta.env.BASE_URL}media/${filename}` : DEFAULT_VIDEO;
  const video = failed ? fallback : resolveMedia(src, DEFAULT_VIDEO);
  if (fallbackFailed) return <ServiceImage src={poster} alt={name} className="feedMedia" />;
  return <video className="feedMedia" key={video} src={video} poster={resolveMedia(poster, DEFAULT_IMAGE)}
    autoPlay loop muted playsInline controls aria-label={name} data-default={video === DEFAULT_VIDEO}
    onError={() => video === fallback ? setFallbackFailed(true) : setFailed(true)} />;
}
