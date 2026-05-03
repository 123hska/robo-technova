import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import type { ProgressEntry, RecordProgressInput } from "@shared/schema";

export const PROGRESS_KEY = ["/api/progress/me"] as const;

export function useProgress() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const enabled = !!user;
  const query = useQuery<ProgressEntry[]>({
    queryKey: PROGRESS_KEY,
    enabled,
  });

  const completedLessonIds = useMemo(
    () => new Set((query.data ?? []).map((e) => e.lessonId)),
    [query.data],
  );

  const markComplete = useMutation({
    mutationFn: async (input: RecordProgressInput) => {
      const res = await apiRequest("POST", "/api/progress", input);
      return (await res.json()) as ProgressEntry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROGRESS_KEY });
      qc.invalidateQueries({ queryKey: ["/api/admin/students"] });
    },
  });

  const markIncomplete = useMutation({
    mutationFn: async (lessonId: string) => {
      await apiRequest("DELETE", `/api/progress/${lessonId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROGRESS_KEY });
      qc.invalidateQueries({ queryKey: ["/api/admin/students"] });
    },
  });

  return {
    entries: query.data ?? [],
    completedLessonIds,
    isLoading: query.isLoading,
    markComplete: markComplete.mutateAsync,
    markIncomplete: markIncomplete.mutateAsync,
    isMutating: markComplete.isPending || markIncomplete.isPending,
  };
}
