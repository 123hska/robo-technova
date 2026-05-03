import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Shield, Code, Wrench, BarChart3 } from "lucide-react";
import Footer from "@/components/footer";
import { useAuth } from "@/hooks/use-auth";
import { useSections } from "@/hooks/use-content";
import { useProgress } from "@/hooks/use-progress";

const SECTION_ICONS: Record<string, typeof Code> = {
  software: Code,
  hardware: Wrench,
  business: BarChart3,
};

export default function Dashboard() {
  const { user, isLoading: authLoading, isAdmin } = useAuth();
  const { data: sections, isLoading: sectionsLoading } = useSections();
  const { entries, completedLessonIds } = useProgress();

  if (authLoading || sectionsLoading) {
    return <div className="pt-24 text-center text-gray-500">Loading…</div>;
  }

  const sectionStats = (sections ?? []).map((s) => {
    const total = s.units.reduce((acc, u) => acc + u.lessons.length, 0);
    const done = s.units.reduce(
      (acc, u) => acc + u.lessons.filter((l) => completedLessonIds.has(l.id)).length,
      0,
    );
    return { section: s, total, done };
  });

  // ---------- Unauthenticated: section browser ----------
  if (!user) {
    return (
      <div className="pt-16">
        <section className="py-12 bg-[#122350]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white">Dashboard</h1>
            <p className="text-blue-100 mt-2">
              Browse any section to start learning. {" "}
              <Link href="/login" className="text-[#FFB419] underline">
                Sign in
              </Link>{" "}
              or{" "}
              <Link href="/register" className="text-[#FFB419] underline">
                create an account
              </Link>{" "}
              to save your progress across sessions.
            </p>
          </div>
        </section>

        <section className="py-12 bg-gray-50 min-h-[60vh]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-6">
              {(sections ?? []).map((s) => {
                const Icon = SECTION_ICONS[s.id] ?? Code;
                const total = s.units.reduce((acc, u) => acc + u.lessons.length, 0);
                return (
                  <Card key={s.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-[#122350]" />
                      </div>
                      <h3 className="text-xl font-semibold text-[#122350] mb-2">{s.name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{s.description}</p>
                      <p className="text-xs text-gray-500 mb-4">
                        {s.units.length} unit{s.units.length === 1 ? "" : "s"} · {total} lesson
                        {total === 1 ? "" : "s"}
                      </p>
                      <Link href={`/${s.id}`}>
                        <Button className="w-full bg-[#122350] hover:bg-[#1e3a8a] text-white">
                          Browse {s.name}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  // ---------- Authenticated: personal dashboard ----------
  const totalCompleted = entries.length;

  const lastEntry = [...entries].sort((a, b) =>
    a.completedAt < b.completedAt ? 1 : -1,
  )[0];
  let continueLink: { href: string; label: string } | null = null;
  if (lastEntry && sections) {
    const sec = sections.find((s) => s.id === lastEntry.sectionId);
    const unit = sec?.units.find((u) => u.id === lastEntry.unitId);
    if (sec && unit) {
      const idx = unit.lessons.findIndex((l) => l.id === lastEntry.lessonId);
      const next = idx >= 0 && idx < unit.lessons.length - 1 ? unit.lessons[idx + 1] : null;
      if (next) {
        continueLink = {
          href: `/${sec.id}/${unit.id}/${next.id}`,
          label: `Continue: ${next.title}`,
        };
      } else {
        continueLink = {
          href: `/${sec.id}/${unit.id}`,
          label: `Back to ${unit.title}`,
        };
      }
    }
  }

  return (
    <div className="pt-16">
      <section className="py-12 bg-[#122350]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            Welcome back, {user.username}
          </h1>
          <p className="text-blue-100 mt-2">
            You've completed {totalCompleted} lesson{totalCompleted === 1 ? "" : "s"}.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {continueLink && (
              <Link href={continueLink.href}>
                <Button className="bg-[#FFB419] hover:bg-[#d97706] text-[#122350] font-semibold">
                  {continueLink.label}
                </Button>
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin">
                <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white">
                  <Shield className="w-4 h-4 mr-2" />
                  Open Admin Panel
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl font-bold text-[#122350]">Your progress</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {sectionStats.map(({ section, total, done }) => {
              const pct = total === 0 ? 0 : Math.round((done / total) * 100);
              return (
                <Card key={section.id}>
                  <CardHeader>
                    <CardTitle className="text-[#122350] flex items-center justify-between">
                      <span>{section.name}</span>
                      <span className="text-sm font-normal text-gray-500">
                        {done}/{total}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={pct} className="mb-3" />
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>{pct}% complete</span>
                      <Link href={`/${section.id}`}>
                        <Button size="sm" variant="outline">
                          Browse units
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <h2 className="text-2xl font-bold text-[#122350] pt-4">Pick up where you left off</h2>
          {(sections ?? []).map((section) => {
            const unitsWithProgress = section.units
              .map((u) => {
                const completed = u.lessons.filter((l) => completedLessonIds.has(l.id)).length;
                const nextLesson = u.lessons.find((l) => !completedLessonIds.has(l.id));
                return { unit: u, completed, total: u.lessons.length, nextLesson };
              })
              .filter((u) => u.completed > 0 && u.nextLesson);
            if (unitsWithProgress.length === 0) return null;
            return (
              <div key={section.id} className="space-y-3">
                <h3 className="text-lg font-semibold text-[#122350]">{section.name}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {unitsWithProgress.map(({ unit, completed, total, nextLesson }) => (
                    <Card key={unit.id}>
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-[#122350]">{unit.title}</h4>
                          <span className="text-xs text-gray-500">{completed}/{total}</span>
                        </div>
                        {nextLesson && (
                          <>
                            <p className="text-sm text-gray-600 mb-3">
                              Next: <span className="font-medium">{nextLesson.title}</span>
                            </p>
                            <Link href={`/${section.id}/${unit.id}/${nextLesson.id}`}>
                              <Button size="sm" className="bg-[#122350] hover:bg-[#1e3a8a] text-white">
                                Continue
                              </Button>
                            </Link>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
