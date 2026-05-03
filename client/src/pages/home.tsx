import { Link } from "wouter";
import { Code, Wrench, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/footer";
import { useSections } from "@/hooks/use-content";

export default function Home() {
  const { data: liveSections } = useSections();
  const totalDepartments = liveSections?.length ?? 0;
  const totalUnits = (liveSections ?? []).reduce((acc, s) => acc + s.units.length, 0);
  const totalLessons = (liveSections ?? []).reduce(
    (acc, s) => acc + s.units.reduce((u, unit) => u + unit.lessons.length, 0),
    0,
  );
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const sections = [
    {
      id: 'software',
      title: 'Software',
      description: 'Learn programming languages, algorithms, and software development for robotics applications. Master the code that brings robots to life.',
      icon: Code,
      color: 'bg-blue-100 group-hover:bg-blue-200',
      iconColor: 'text-[#122350]',
      buttonColor: 'bg-[#122350] hover:bg-[#1e3a8a]',
      features: [
        'Python & C++ Programming',
        'Robot Operating System (ROS)',
        'AI & Machine Learning',
        'Sensor Integration'
      ]
    },
    {
      id: 'hardware',
      title: 'Hardware',
      description: 'Understand the physical components, electronics, and mechanical systems that make robots move and interact with the world.',
      icon: Wrench,
      color: 'bg-yellow-100 group-hover:bg-yellow-200',
      iconColor: 'text-[#FFB419]',
      buttonColor: 'bg-[#FFB419] hover:bg-[#d97706] text-[#122350]',
      features: [
        'Circuit Design & Electronics',
        'Motors & Actuators',
        'Sensors & Components',
        '3D Design & Printing'
      ]
    },
    {
      id: 'business',
      title: 'Business',
      description: 'Discover the entrepreneurial side of robotics, from startup strategies to market analysis and product development.',
      icon: BarChart3,
      color: 'bg-green-100 group-hover:bg-green-200',
      iconColor: 'text-green-600',
      buttonColor: 'bg-green-600 hover:bg-green-700',
      features: [
        'Robotics Market Analysis',
        'Startup & Funding',
        'Product Development',
        'Marketing & Sales'
      ]
    }
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-[#122350] to-[#1e3a8a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Learn Robotics the <span className="text-[#FFB419]">Fun Way!</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Discover the exciting world of robotics through our comprehensive courses in software, hardware, and business. Perfect for curious minds of all ages!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-[#FFB419] hover:bg-[#d97706] text-[#122350] font-semibold text-lg"
                onClick={() => scrollToSection('main-sections')}
              >
                Start Learning Now!
              </Button>
              
            </div>
          </div>
        </div>
      </section>

      {/* Main Sections */}
      <section className="py-20 bg-gray-50" id="main-sections">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#122350] mb-4">Choose Your Learning Path</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Explore our three comprehensive sections designed to give you a complete understanding of robotics
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {sections.map((section) => {
              const IconComponent = section.icon;
              return (
                <Card key={section.id} className="hover:shadow-xl transition-shadow cursor-pointer group">
                  <CardContent className="p-8 text-center">
                    <div className={`w-20 h-20 ${section.color} rounded-full flex items-center justify-center mx-auto mb-6 transition-colors`}>
                      <IconComponent className={`w-10 h-10 ${section.iconColor}`} />
                    </div>
                    <h3 className="text-2xl font-bold text-[#122350] mb-4">{section.title}</h3>
                    <p className="text-gray-600 mb-6 leading-relaxed">
                      {section.description}
                    </p>
                    <div className="bg-gray-100 rounded-lg p-4 mb-6">
                      <p className="text-sm text-gray-600 mb-2">What you'll learn:</p>
                      <ul className="text-sm text-left space-y-1">
                        {section.features.map((feature, index) => (
                          <li key={index}>• {feature}</li>
                        ))}
                      </ul>
                    </div>
                    <Link href={`/${section.id}`}>
                      <Button className={`${section.buttonColor} font-semibold w-full`}>
                        Explore {section.title} Units
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-[#122350]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { number: totalDepartments, label: "Departments" },
              { number: totalUnits, label: "Learning Units" },
              { number: totalLessons, label: "Lessons" },
            ].map((stat, index) => (
              <div key={index}>
                <div className="text-3xl md:text-4xl font-bold text-[#FFB419] mb-2">
                  {stat.number}
                </div>
                <div className="text-blue-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
