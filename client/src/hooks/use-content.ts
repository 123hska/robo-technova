import { useQuery } from "@tanstack/react-query";
import type { Lesson, Section, Unit } from "@shared/seed-content";

export const SECTIONS_KEY = ["/api/sections"] as const;

export function useSections() {
  return useQuery<Section[]>({
    queryKey: SECTIONS_KEY,
  });
}

export function useSection(sectionId: string | undefined) {
  const query = useSections();
  const section = sectionId
    ? query.data?.find((s) => s.id === sectionId)
    : undefined;
  return { ...query, section };
}

export function useUnit(sectionId: string | undefined, unitId: string | undefined) {
  const { section, ...rest } = useSection(sectionId);
  const unit = unitId ? section?.units.find((u) => u.id === unitId) : undefined;
  return { ...rest, section, unit };
}

export function useLesson(
  sectionId: string | undefined,
  unitId: string | undefined,
  lessonId: string | undefined,
) {
  const { section, unit, ...rest } = useUnit(sectionId, unitId);
  const lesson = lessonId ? unit?.lessons.find((l) => l.id === lessonId) : undefined;
  return { ...rest, section, unit, lesson };
}

export type { Lesson, Section, Unit };
