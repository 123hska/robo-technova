import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Footer from "@/components/footer";
import { useSection } from "@/hooks/use-content";
import { useAuth } from "@/hooks/use-auth";
import { useProgress } from "@/hooks/use-progress";
import { UnitStatusBadge } from "@/lib/unit-status";

export default function Hardware() {
  const { section: hardwareSection, isLoading } = useSection("hardware");
  const { user } = useAuth();
  const { completedLessonIds } = useProgress();

  if (isLoading) {
    return <div className="pt-24 text-center text-gray-500">Loading…</div>;
  }
  if (!hardwareSection) {
    return <div className="pt-24 text-center">Section not found</div>;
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
            <span className="text-white font-medium ml-1">{hardwareSection.name}</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{hardwareSection.title}</h1>
          <p className="text-blue-100 text-lg max-w-3xl">{hardwareSection.description}</p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#122350] mb-8">Available Units</h2>
          {hardwareSection.units.length === 0 ? (
            <p className="text-gray-500">No units yet. Check back soon!</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hardwareSection.units.map((unit) => (
                <Card key={unit.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3 gap-2">
                      <h3 className="text-xl font-semibold text-[#122350] flex-1">{unit.title}</h3>
                      <div className="flex flex-col items-end gap-1">
                        <Badge className={getDifficultyColor(unit.difficulty)}>
                          {unit.difficulty}
                        </Badge>
                        <UnitStatusBadge
                          unit={unit}
                          completedLessonIds={completedLessonIds}
                          loggedIn={!!user}
                        />
                      </div>
                    </div>
                    <p className="text-gray-600 mb-4 text-sm leading-relaxed">{unit.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500">{unit.lessons.length} lessons</span>
                    </div>
                    <Link href={`/hardware/${unit.id}`}>
                      <Button className="bg-[#FFB419] hover:bg-[#d97706] text-[#122350] w-full font-semibold">
                        Start Unit
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
