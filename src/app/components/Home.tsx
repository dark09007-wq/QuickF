import { Link } from "react-router";
import { 
  Code, 
  Shield, 
  Cloud, 
  Headphones, 
  Clock, 
  CheckCircle, 
  Users, 
  Zap,
  ArrowRight,
  Database,
  Star,
  MapPin,
  DollarSign,
  Briefcase,
  Calendar
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useFreelancers } from "../contexts/FreelancerContext";
import { useTransactions } from "../contexts/TransactionContext";

export function Home() {
  const { freelancers } = useFreelancers();
  const { transactions } = useTransactions();

  // Get top-rated freelancers (sorted by rating, then by review count)
  const topRatedFreelancers = [...freelancers]
    .sort((a, b) => {
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.reviewCount - a.reviewCount;
    })
    .slice(0, 6);

  // Get recent completed projects from transactions
  const recentProjects = [...transactions]
    .filter((t) => t.status === "completed" || t.status === "paid") // ✅ Accept both statuses
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  console.log('[Home] 📊 Recent Projects Stats:');
  console.log('  All transactions:', transactions.length);
  console.log('  Completed/Paid:', transactions.filter(t => t.status === "completed" || t.status === "paid").length);
  console.log('  Showing recent:', recentProjects.length);

  const features = [
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Fast Response",
      description: "Get matched with IT experts within hours, not days.",
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Quality Guaranteed",
      description: "All freelancers are vetted and highly experienced.",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Flexible Teams",
      description: "Scale your team up or down based on your needs.",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Project-Based",
      description: "Pay only for the work you need, when you need it.",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Tech Problems?
              <span className="block text-indigo-200">QuickFix IT.</span>
            </h1>
            <p className="text-xl mb-8 text-indigo-100">
              Connect with top-tier IT freelancers for all your technical needs. 
              Fast, reliable, and cost-effective solutions for your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/services"
                className="bg-white text-indigo-600 px-8 py-4 rounded-lg font-semibold hover:bg-indigo-50 transition-colors text-center"
              >
                Hire Experts
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section className="bg-white py-20 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Recent Completed Projects
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See what our talented freelancers have been working on
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                    Completed
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {project.projectName}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>Client: {project.clientName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(project.date).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-indigo-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Project Value</span>
                    <span className="text-xl font-bold text-indigo-600">
                      ₱{(project.amount && !isNaN(project.amount) ? project.amount : 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              Start Your Project <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Top-Rated Freelancers Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Top-Rated IT Freelancers
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Work with the best professionals in the industry
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topRatedFreelancers.map((freelancer) => (
              <div
                key={freelancer.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                      {freelancer.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">
                        {freelancer.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {freelancer.title}
                      </p>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold text-gray-900">
                          {(freelancer.rating && freelancer.rating > 0) ? freelancer.rating : "New"}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({freelancer.reviewCount || 0} {freelancer.reviewCount === 1 ? "review" : "reviews"})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span>{freelancer.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <DollarSign className="w-4 h-4 flex-shrink-0" />
                      <span>{freelancer.hourlyRate}/hr</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Briefcase className="w-4 h-4 flex-shrink-0" />
                      <span>{freelancer.experience} experience</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6 min-h-[64px]">
                    {(freelancer.skills || []).slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium h-fit"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/freelancer/${freelancer.id}`}
                    state={{ from: "/" }}
                    className="block w-full text-center bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1515879218367-8466d910aaa4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMGNvZGluZyUyMHByb2dyYW1taW5nfGVufDF8fHx8MTc3MjU0NjcyN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Developer coding"
                className="rounded-lg shadow-lg"
              />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Choose QuickFix IT?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                We connect businesses with the best IT freelancers in the industry, 
                ensuring quality, reliability, and flexibility.
              </p>
              <div className="space-y-6">
                {features.map((feature, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0 text-indigo-600">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 text-indigo-100">
            Join hundreds of businesses that trust QuickFix IT for their technical needs
          </p>
          <Link
            to="/contact"
            className="inline-block bg-white text-indigo-600 px-8 py-4 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
          >
            Contact Us Today
          </Link>
        </div>
      </section>
    </div>
  );
}