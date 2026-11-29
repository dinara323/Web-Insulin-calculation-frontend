import type { InsulinService } from './servicesApi';

export const SERVICES_MOCK: InsulinService[] = [
  { id: 1, name: 'Коэффициент чувствительности = 1', age: 25, weight: 60, sensitivityCoefficient: 1,
    description: 'Расчёт дозы для приёма пищи по коэффициенту чувствительности.', imageUrl: '/media/breakfast.png', videoUrl: '/media/food-salmon-loop-c272bef0ff5b.mp4', likesCount: 1 },
  { id: 4, name: 'Коэффициент чувствительности = 2', age: 35, weight: 70, sensitivityCoefficient: 2,
    description: 'Расчёт дозы для приёма пищи по коэффициенту чувствительности.', imageUrl: '/media/correction.png', videoUrl: '/media/calm-breakfast-loop-d67cafb999cf.mp4', likesCount: 0 },
  { id: 9, name: 'Коэффициент чувствительности = 4', age: 55, weight: 85, sensitivityCoefficient: 4,
    description: 'Расчёт дозы для приёма пищи по коэффициенту чувствительности.', imageUrl: '/media/individual.png', videoUrl: '/media/calm-glucose-care-loop-166170d71619.mp4', likesCount: 0 },
  { id: 12, name: 'Коэффициент чувствительности = 2', age: 65, weight: 90, sensitivityCoefficient: 2,
    description: 'Учебный пример для старшей возрастной группы. Изображение и видео не заданы — используются локальные файлы по умолчанию.', imageUrl: null, videoUrl: null, likesCount: 0 },
  { id: 15, name: 'Коэффициент чувствительности = 3', age: 18, weight: 50, sensitivityCoefficient: 3,
    description: 'Учебный пример для проверки фильтра и переходов между карточками.', imageUrl: '/media/breakfast.png', videoUrl: '/media/calm-breakfast-loop-d67cafb999cf.mp4', likesCount: 2 },
  { id: 20, name: 'Коэффициент чувствительности = 5', age: 82, weight: 90, sensitivityCoefficient: 5,
    description: 'Учебный пример для возрастной группы 80+. Значения демонстрируют интерфейс.', imageUrl: '', videoUrl: '   ', likesCount: 6 },
];

export function parseAgeRange(value: string | null): string | null {
  return value !== null && /^[0-3]$/.test(value) ? value : null;
}

export function filterServices(ageRange: string | null): InsulinService[] {
  const ranges: Record<string, [number, number]> = { '0': [18, 39], '1': [40, 59], '2': [60, 79], '3': [80, Infinity] };
  if (ageRange === null) return SERVICES_MOCK;
  const [from, to] = ranges[ageRange];
  return SERVICES_MOCK.filter((service) => (service.age ?? 0) >= from && (service.age ?? 0) <= to);
}
