import { Mail, Phone, MapPin, CheckCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-12">
          
          {/* Why Us Section */}
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold text-[#122350] mb-6">Why Choose Tech Academy?</h3>
            <div className="space-y-4">
              {[
                {
                  title: "To Help Others",
                  description: "Complete free coverage of software, hardware, and business aspects"
                },
                {
                  title: "Self-Paced Learning",
                  description: "Learn at your own speed, access content anytime"
                },
                {
                  title: "Free Access",
                  description: "Browse for free, or sign up to save your progress"
                },
                {
                  title: "Kid-Friendly Content",
                  description: "Designed specifically for young learners"
                }
              ].map((item, index) => (
                <div key={index} className="flex items-start">
                  <div className="w-6 h-6 bg-[#FFB419] rounded-full flex items-center justify-center mr-3 mt-1">
                    <CheckCircle className="w-3 h-3 text-[#122350]" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#122350]">{item.title}</h4>
                    <p className="text-gray-600 text-sm">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Us Section */}
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold text-[#122350] mb-6">Contact Us</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-center md:justify-start">
                <Mail className="w-5 h-5 text-[#FFB419] mr-3" />
                <span className="text-gray-700">ananyshome@gmail.com</span>
              </div>
              <div className="flex items-center justify-center md:justify-start">
                <MapPin className="w-5 h-5 text-[#FFB419] mr-3" />
                <span className="text-gray-700">Virtual Campus, Online</span>
              </div>
            </div>
            
            <div className="mt-8">
              <h4 className="font-semibold text-[#122350] mb-4">Follow Us</h4>
              <div className="flex space-x-4 justify-center md:justify-start">
                {["twitter", "facebook", "linkedin"].map((social) => (
                  <a
                    key={social}
                    href="#"
                    className="w-10 h-10 bg-[#122350] hover:bg-[#1e3a8a] rounded-full flex items-center justify-center transition-colors"
                  >
                    <div className="w-5 h-5 text-white" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold text-[#122350] mb-6">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {[
                {
                  question: "Is this really free?",
                  answer: "Yes! All our content is completely free to access. No hidden fees or subscriptions required."
                },
                {
                  question: "Do I need to register?",
                  answer: "Registration is optional. You can browse any section without an account, but signing up lets us save your progress so you can pick up exactly where you left off."
                },
                {
                  question: "What age group is this for?",
                  answer: "Our content is designed for kids and teens, but learners of all ages are welcome."
                },
                {
                  question: "Can I learn out of order?",
                  answer: "Absolutely! Jump between sections and lessons as your interests guide you."
                }
              ].map((item, index) => (
                <div key={index}>
                  <h4 className="font-semibold text-[#122350] mb-2">{item.question}</h4>
                  <p className="text-gray-600 text-sm">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Copyright Section */}
        <div className="border-t border-gray-200 mt-12 pt-8 text-center">
          <p className="text-gray-500">© 2026 Tech Academy. Made with ❤️ for curious minds everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
