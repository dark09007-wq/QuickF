import {
  Code,
  Shield,
  Cloud,
  Headphones,
  Database,
  ArrowRight,
  Users,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router";
import { useFreelancers } from "../contexts/FreelancerContext";
import { useEffect } from "react";

export function Services() {
  const { freelancers, refreshFreelancers, isLoading, error } = useFreelancers();

  // ALWAYS refresh freelancers when page loads to get latest data from Supabase
  useEffect(() => {
    console.log('[Services] 🔄 Services page loaded - fetching FRESH data from Supabase');
    console.log('[Services] Forcing backend sync for realtime updates');
    refreshFreelancers();

    // Also refresh every time the component becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('[Services] 👁️ Page visible - refreshing data');
        refreshFreelancers();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []); // Only run once on mount

  // Log freelancers on mount and when they change
  useEffect(() => {
    console.log('[Services] 📊 Freelancers updated:', freelancers.length);
    console.log('[Services] Loading:', isLoading, 'Error:', error);

    // Log breakdown by category
    const breakdown = freelancers.reduce((acc, f) => {
      acc[f.serviceCategory] = (acc[f.serviceCategory] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    console.log('[Services] 📂 Category breakdown:', breakdown);
  }, [freelancers, isLoading, error]);

  // Count freelancers per category
  const getFreelancerCount = (serviceId: string): number => {
    const count = freelancers.filter(f => f.serviceCategory === serviceId).length;
    console.log(`[Services] Count for ${serviceId}:`, count);
    return count;
  };
  const serviceCategories = [
    {
      id: "software-development",
      icon: <Code className="w-10 h-10" />,
      title: "Software Development",
      description:
        "Custom software solutions built to meet your specific business requirements.",
      services: [
        "Web Application Development",
        "Mobile App Development",
        "Custom Software Solutions",
        "API Development & Integration",
      ],
    },
    {
      id: "cloud-services",
      icon: <Cloud className="w-10 h-10" />,
      title: "Cloud Services",
      description: "Scalable cloud infrastructure and migration expertise.",
      services: [
        "Cloud Migration",
        "AWS/Azure/Google Cloud Setup",
        "Cloud Infrastructure Management",
        "DevOps & CI/CD",
      ],
    },
    {
      id: "cybersecurity",
      icon: <Shield className="w-10 h-10" />,
      title: "Cybersecurity",
      description:
        "Comprehensive security solutions to protect your digital assets.",
      services: [
        "Security Audits & Assessments",
        "Penetration Testing",
        "Firewall Configuration",
        "Data Encryption",
      ],
    },
    {
      id: "it-support",
      icon: <Headphones className="w-10 h-10" />,
      title: "IT Support & Helpdesk",
      description: "Round-the-clock technical support for your business operations.",
      services: [
        "24/7 Technical Support",
        "Remote Desktop Support",
        "System Maintenance",
        "Software Troubleshooting",
      ],
    },
    {
      id: "database-management",
      icon: <Database className="w-10 h-10" />,
      title: "Database Management",
      description: "Expert database design, optimization, and administration.",
      services: [
        "Database Design & Architecture",
        "Performance Optimization",
        "Data Migration",
        "Backup & Recovery Solutions",
      ],
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Services</h1>
            <p className="text-xl text-indigo-100">
              Top 5 most in-demand IT solutions delivered by experienced freelancers. 
              Expert skills in the technologies your business needs most.
            </p>
          </div>
        </div>
      </section>

      {/* Status Banner */}
      {(isLoading || error) && (
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {isLoading && (
              <div className="flex items-center justify-center gap-3 text-indigo-600">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-medium">Loading freelancers from database...</span>
              </div>
            )}
            {error && !isLoading && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-red-600">
                  <AlertCircle className="w-5 h-5" />
                  <span className="font-medium">Error loading freelancers: {error}</span>
                </div>
                <button
                  onClick={refreshFreelancers}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-semibold">{freelancers.length}</span> total freelancers available
            </div>
            <button
              onClick={refreshFreelancers}
              disabled={isLoading}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {freelancers.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Freelancers Found</h3>
              <p className="text-gray-600 mb-4">
                There are currently no freelancers registered in the system.
              </p>
              <p className="text-sm text-gray-500">
                New freelancer accounts will appear here automatically after signup.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {serviceCategories.map((category, index) => {
              const freelancerCount = getFreelancerCount(category.id);

              return (
                <div
                  key={index}
                  className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-indigo-600">{category.icon}</div>
                    <div className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">
                      <Users className="w-4 h-4" />
                      <span>{freelancerCount} {freelancerCount === 1 ? 'Expert' : 'Experts'}</span>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {category.title}
                  </h3>
                  <p className="text-gray-600 mb-6">{category.description}</p>
                  <ul className="space-y-2 mb-6">
                    {category.services.map((service, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-600 mt-1">•</span>
                        <span className="text-gray-700">{service}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={`/services/${category.id}`}
                    className="inline-flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700 transition-colors"
                  >
                    View Freelancers <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Getting started with QuickFix IT is simple and straightforward
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-indigo-600">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Tell Us Your Needs
              </h3>
              <p className="text-gray-600">
                Share your project requirements and technical challenges with us
              </p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-indigo-600">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Get Matched
              </h3>
              <p className="text-gray-600">
                We connect you with the perfect IT professional for your project
              </p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-indigo-600">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Start Working
              </h3>
              <p className="text-gray-600">
                Begin your project with confidence and expert support
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}