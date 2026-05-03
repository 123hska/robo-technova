import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, CheckCircle2, Circle } from "lucide-react";
import Footer from "@/components/footer";
import { useLesson } from "@/hooks/use-content";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/hooks/use-progress";
import { renderMarkdown } from "@/lib/markdown";
import NotFound from "./not-found";

export default function Lesson() {
  const { section: sectionId, unit: unitId, lesson: lessonId } = useParams<{
    section: string;
    unit: string;
    lesson: string;
  }>();
  const { user } = useAuth();
  const { completedLessonIds, markComplete, markIncomplete, isMutating } = useProgress();
  const { section, unit, lesson, isLoading } = useLesson(sectionId, unitId, lessonId);

  if (!sectionId || !unitId || !lessonId) {
    return <NotFound />;
  }
  if (isLoading) {
    return <div className="pt-24 text-center text-gray-500">Loading…</div>;
  }
  if (!section || !unit || !lesson) {
    return <NotFound />;
  }

  const currentIndex = unit.lessons.findIndex((l) => l.id === lessonId);
  const previousLesson = currentIndex > 0 ? unit.lessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < unit.lessons.length - 1 ? unit.lessons[currentIndex + 1] : null;

  const isCompleted = completedLessonIds.has(lessonId);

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


  const handleToggleComplete = async () => {
    if (!user) return;
    if (isCompleted) {
      await markIncomplete(lessonId);
    } else {
      await markComplete({ sectionId, unitId, lessonId });
    }
  };

  return (
    <div className="pt-16">
      <section className="py-12 bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-gray-500 text-sm mb-8">
            <Link href="/" className="hover:text-[#122350]">Home</Link> {" > "}
            <Link href={`/${sectionId}`} className="hover:text-[#122350] ml-1">{section.name}</Link> {" > "}
            <Link href={`/${sectionId}/${unitId}`} className="hover:text-[#122350] ml-1">{unit.title}</Link> {" > "}
            <span className="text-[#122350] font-medium ml-1">{lesson.title}</span>
          </nav>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-[#122350] mb-4">{lesson.title}</h1>
              <div className="flex items-center gap-4 text-gray-500 text-sm">
                <span>{lesson.readTime}</span>
                <span>•</span>
                <Badge className={getDifficultyColor(lesson.difficulty)}>
                  {lesson.difficulty}
                </Badge>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-green-700 text-xs font-medium bg-green-100 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Completed
                  </span>
                )}
              </div>
            </div>
            {user ? (
              <Button
                onClick={handleToggleComplete}
                disabled={isMutating}
                className={
                  isCompleted
                    ? "bg-white border border-green-600 text-green-700 hover:bg-green-50"
                    : "bg-green-600 hover:bg-green-700 text-white"
                }
              >
                {isCompleted ? (
                  <>
                    <Circle className="w-4 h-4 mr-2" />
                    Mark as incomplete
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark as complete
                  </>
                )}
              </Button>
            ) : (
              <Link href="/login">
                <Button variant="outline">Sign in to track progress</Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <article
            className="max-w-none text-gray-800 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(lesson.content) }}
          />

          <div className="mt-12 flex justify-between items-center pt-8 border-t">
            {previousLesson ? (
              <Link href={`/${sectionId}/${unitId}/${previousLesson.id}`}>
                <Button variant="outline" className="flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  Previous: {previousLesson.title}
                </Button>
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link href={`/${sectionId}/${unitId}/${nextLesson.id}`}>
                <Button className="bg-[#FFB419] hover:bg-[#d97706] text-[#122350] flex items-center gap-2">
                  Next: {nextLesson.title}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link href={`/${sectionId}/${unitId}`}>
                <Button className="bg-[#122350] hover:bg-[#1e3a8a] text-white">
                  Back to Unit
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
