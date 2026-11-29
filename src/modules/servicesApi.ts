export interface InsulinService {
  id: number; name: string; description: string;
  age: number | null; weight: number | null; sensitivityCoefficient: number | null;
  imageUrl: string | null; videoUrl: string | null;
  status?: string; creatorId?: number; isCreator?: number; isLiked?: number; likesCount?: number;
}
export interface SensitivityFilter { name: string; ageRange: string; }
export function filterQuery(filter: SensitivityFilter) {
  const ranges: Record<string, [number, number]> = { '0':[18,39], '1':[40,59], '2':[60,79], '3':[80,150] };
  const range = ranges[filter.ageRange];
  return { name: filter.name || undefined, ageFrom: range?.[0], ageTo: range?.[1] };
}
export function mediaUrl(value: string | null) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.port === '9000' || url.hostname === 'minio') return `/s3${url.pathname}${url.search}`;
  } catch { return null; }
  if (value.startsWith('/media/')) return `${import.meta.env.BASE_URL}${value.slice(1)}`;
  return value;
}
export function presentService(item: InsulinService): InsulinService {
  return { ...item, imageUrl: mediaUrl(item.imageUrl), videoUrl: mediaUrl(item.videoUrl) };
}
