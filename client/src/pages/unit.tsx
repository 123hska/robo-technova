import { Link, useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import Footer from "@/components/footer";
import { useUnit } from "@/hooks/use-content";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/hooks/use-progress";
import NotFound from "./not-found";

export default function Unit() {
  const { section: sectionId, unit: unitId } = useParams<{ section: string; unit: string }>();
  const { user } = useAuth();
  const { completedLessonIds } = useProgress();
  const { section, unit, isLoading } = useUnit(sectionId, unitId);

  if (!sectionId || !unitId) {
    return <NotFound />;
  }
  if (isLoading) {
    return <div className="pt-24 text-center text-gray-500">Loading…</div>;
  }
  if (!section || !unit) {
    return <NotFound />;
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "Advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="pt-16">
      <section className="py-16 bg-[#122350]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-blue-200 text-sm mb-8">
            <Link href="/" className="hover:text-white">Home</Link> {" > "}
            <Link href={`/${sectionId}`} className="hover:text-white ml-1">{section.name}</Link> {" > "}
            <span className="text-white font-medium ml-1">{unit.title}</span>
          </nav>
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-4xl md:text-5xl font-bold text-white">{unit.title}</h1>
            <Badge className={getDifficultyColor(unit.difficulty)}>
              {unit.difficulty}
            </Badge>
          </div>
          <p className="text-blue-100 text-lg max-w-3xl">{unit.description}</p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#122350] mb-8">Lessons ({unit.lessons.length})</h2>
          {unit.lessons.length === 0 ? (
            <p className="text-gray-500">No lessons yet for this unit.</p>
          ) : (
            <div className="space-y-4">
              {unit.lessons.map((lesson) => {
                const completed = !!user && completedLessonIds.has(lesson.id);
                return (
                  <Card key={lesson.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-[#FFB419] rounded-full flex items-center justify-center text-[#122350] font-bold text-sm mr-4 flex-shrink-0">
                          {lesson.order}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-[#122350]">{lesson.title}</h3>
                            {completed && (
                              <span className="inline-flex items-center gap-1 text-green-700 text-xs font-medium bg-green-100 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" /> Completed
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mt-1">{lesson.description}</p>
                        </div>
                        <div className="flex items-center gap-4 ml-4">
                          <Badge className={getDifficultyColor(lesson.difficulty)}>
                            {lesson.difficulty}
                          </Badge>
                          <span className="text-sm text-gray-500 whitespace-nowrap">{lesson.readTime}</span>
                          <Link href={`/${sectionId}/${unitId}/${lesson.id}`}>
                            <Button size="sm" className="bg-[#122350] hover:bg-[#1e3a8a] text-white">
                              Read
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
