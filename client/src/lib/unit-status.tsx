import { Badge } from "@/components/ui/badge";
import type { Unit } from "@/hooks/use-content";

export type UnitStatus = "not-started" | "in-progress" | "completed";

export function getUnitStatus(unit: Unit, completedLessonIds: Set<string>): UnitStatus {
  if (unit.lessons.length === 0) return "not-started";
  const done = unit.lessons.filter((l) => completedLessonIds.has(l.id)).length;
  if (done === 0) return "not-started";
  if (done === unit.lessons.length) return "completed";
  return "in-progress";
}

export function UnitStatusBadge({
  unit,
  completedLessonIds,
  loggedIn,
}: {
  unit: Unit;
  completedLessonIds: Set<string>;
  loggedIn: boolean;
}) {
  if (!loggedIn) return null;
  const status = getUnitStatus(unit, completedLessonIds);
  if (status === "completed") {
    return (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
        Completed
      </Badge>
    );
  }
  if (status === "in-progress") {
    return (
      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
        In Progress
      </Badge>
    );
  }
  return (
    <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
      Not Started
    </Badge>
  );
}
