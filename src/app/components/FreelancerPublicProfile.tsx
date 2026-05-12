import { useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router";
import { useFreelancers } from "../contexts/FreelancerContext";
import { useAuth } from "../contexts/AuthContext";
import { 
  Star, 
  MapPin, 
  DollarSign, 
  Briefcase, 
  Mail, 
  Phone, 
  Globe,
  ArrowLeft,
  CheckCircle,
  Award
} from "lucide-react";

export function FreelancerPublicProfile() {
  const { freelancerId } = useParams<{ freelancerId: string }>();
  const { freelancers } = useFreelancers();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const freelancer = freelancers.find((f) => f.id === freelancerId);

  // Handle back navigation
  const handleBackClick = () => {
    // Check if there's state indicating where we came from
    const from = (location.state as any)?.from;
    if (from) {
      navigate(from);
    } else {
      // Default to home page if no state
      navigate("/");
    }
  };

  if (!freelancer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Freelancer not found</h2>
          <Link to="/services" className="text-indigo-600 hover:text-indigo-700">
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  // Only show portfolio for freelancers with reviews (established freelancers)
  const portfolioProjects = freelancer.reviewCount > 0 ? [
    {
      id: 1,
      title: "E-Commerce Platform Redesign",
      description: "Complete overhaul of online shopping platform with modern UI/UX",
      duration: "3 months",
      technologies: freelancer.skills.slice(0, 3),
    },
    {
      id: 2,
      title: "Enterprise CRM System",
      description: "Custom CRM solution for managing client relationships and sales pipeline",
      duration: "4 months",
      technologies: freelancer.skills.slice(1, 4),
    },
    {
      id: 3,
      title: "Mobile Banking Application",
      description: "Secure mobile app for banking transactions and account management",
      duration: "5 months",
      technologies: freelancer.skills.slice(2, 5),
    },
  ] : [];

  // Only show reviews for freelancers with reviews (established freelancers)
  const reviews = freelancer.reviewCount > 0 ? (() => {
    const filipinoNames = [
      "Benjamin Aquino", "Sofia Villanueva", "Marco Castillo", "Isabella Ramos",
      "Diego Fernandez", "Maria Santos", "Carlos Reyes", "Gabriela Cruz",
      "Juan Dela Cruz", "Ana Garcia", "Miguel Torres", "Lucia Mendoza",
      "Rafael Gonzales", "Carmen Flores", "Jose Rodriguez", "Elena Morales",
      "Antonio Rivera", "Beatriz Pascual", "Francisco Navarro", "Rosa Bautista"
    ];

    const projects = [
      "E-commerce Website Development", "Database Optimization", "Mobile App Development",
      "API Integration", "System Architecture Design", "Cloud Migration Project",
      "Security Audit Implementation", "Web Application Redesign", "CRM System Development",
      "Payment Gateway Integration", "Inventory Management System", "Network Infrastructure Setup",
      "Data Analytics Dashboard", "Backend API Development", "Frontend Modernization",
      "WordPress Custom Plugin", "React Native Mobile App", "DevOps Pipeline Setup",
      "Database Migration", "Performance Optimization"
    ];

    const comments = [
      "Excellent work! Very professional and delivered ahead of schedule. Highly recommend!",
      "Outstanding expertise and communication. Solved complex problems efficiently.",
      "Great developer with solid skills. Would work with again!",
      "Fantastic experience! Very responsive and knowledgeable. Exceeded expectations.",
      "Top-notch professional. Delivered high-quality work on time and within budget.",
      "Very skilled and patient. Explained everything clearly and delivered exceptional results.",
      "Incredible attention to detail. The project was completed perfectly!",
      "Amazing work ethic and technical skills. Will definitely hire again!",
      "Professional, reliable, and talented. Made the entire process smooth and easy.",
      "Superb quality of work. Delivered exactly what was needed and more!",
      "Highly competent and efficient. Completed the project faster than expected.",
      "Excellent communication throughout the project. Very satisfied with the results!",
      "Knowledgeable and creative problem solver. Great to work with!",
      "Delivered outstanding results. Very professional and responsive.",
      "Exceptional technical skills and work quality. Highly recommended!",
      "Very impressed with the quality and speed of delivery. Will work together again!",
      "Professional service from start to finish. Exceeded all expectations!",
      "Reliable and skilled freelancer. Completed everything on time and perfectly.",
      "Great experience working together. Very talented and easy to communicate with.",
      "Outstanding work! Attention to detail and quality were excellent."
    ];

    const ratings = [5, 5, 5, 5, 4, 5, 4, 5, 5, 4, 5, 5, 5, 4, 5, 5, 5, 4, 5, 5];

    const generateDate = (index: number) => {
      const daysAgo = index * 7 + Math.floor(Math.random() * 7);
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    };

    return Array.from({ length: Math.min(freelancer.reviewCount, 20) }, (_, idx) => ({
      id: idx + 1,
      name: filipinoNames[idx % filipinoNames.length],
      rating: ratings[idx % ratings.length],
      date: generateDate(idx),
      comment: comments[idx % comments.length],
      project: projects[idx % projects.length]
    }));
  })() : [];

  // Handle booking button click with authentication check
  const handleBookNowClick = () => {
    if (!user) {
      setShowLoginPrompt(true);
    } else {
      setShowBookingModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={handleBackClick}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-lg -ml-3 inline-flex"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              {/* Avatar */}
              <div className="flex flex-col items-center mb-6">
                <div className="w-32 h-32 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-full flex items-center justify-center text-white text-4xl font-bold mb-4">
                  {freelancer.avatar}
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1 text-center">
                  {freelancer.name}
                </h1>
                <p className="text-gray-600 mb-3 text-center">{freelancer.title}</p>
                
                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-lg font-bold text-gray-900">
                      {freelancer.rating > 0 ? freelancer.rating : "No rating yet"}
                    </span>
                  </div>
                  <span className="text-gray-500">
                    ({freelancer.reviewCount} {freelancer.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              </div>

              {/* Quick Info */}
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{freelancer.location}</span>
                </div>
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-gray-700 font-semibold">{freelancer.hourlyRate}</div>
                    <div className="text-sm text-gray-500">Hourly Rate</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-gray-700 font-semibold">{freelancer.experience}</div>
                    <div className="text-sm text-gray-500">Experience</div>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              {(freelancer.email || freelancer.phone || freelancer.portfolio) && (
                <div className="space-y-3 mb-6">
                  {freelancer.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <a
                        href={`mailto:${freelancer.email}`}
                        className="text-indigo-600 hover:text-indigo-700 text-sm"
                      >
                        {freelancer.email}
                      </a>
                    </div>
                  )}
                  {freelancer.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-700 text-sm">{freelancer.phone}</span>
                    </div>
                  )}
                  {freelancer.portfolio && (
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-gray-400" />
                      <a
                        href={freelancer.portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-700 text-sm"
                      >
                        View Portfolio
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleBookNowClick}
                  className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Book Now
                </button>
                <button
                  onClick={() => setShowReviewsModal(true)}
                  className="w-full bg-white text-indigo-600 border-2 border-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
                >
                  View All Reviews
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Detailed Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
              <p className="text-gray-700 leading-relaxed">{freelancer.description}</p>
            </div>

            {/* Skills Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Skills & Expertise</h2>
              <div className="flex flex-wrap gap-3">
                {freelancer.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Portfolio Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-2 mb-6">
                <Award className="w-6 h-6 text-indigo-600" />
                <h2 className="text-2xl font-bold text-gray-900">Portfolio</h2>
              </div>
              <div className="space-y-4">
                {portfolioProjects.length > 0 ? (
                  portfolioProjects.map((project) => (
                    <div
                      key={project.id}
                      className="border border-gray-200 rounded-lg p-5 hover:border-indigo-300 hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-lg font-bold text-gray-900">{project.title}</h3>
                        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium flex-shrink-0">
                          {project.duration}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4">{project.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No portfolio projects yet.</p>
                    <p className="text-sm mt-2">This freelancer is new to the platform and will add projects soon!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Reviews Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Recent Reviews</h2>
                {reviews.length > 0 && (
                  <button
                    onClick={() => setShowReviewsModal(true)}
                    className="text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    View All
                  </button>
                )}
              </div>
              <div className="space-y-4">
                {reviews.length > 0 ? (
                  reviews.slice(0, 3).map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-gray-200 last:border-b-0 pb-4 last:pb-0"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{review.name}</h4>
                        <p className="text-sm text-gray-500">{review.date}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{review.project}</p>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No reviews yet.</p>
                    <p className="text-sm mt-2">Be the first to hire and review this freelancer!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Book {freelancer.name}
              </h3>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Project Details
                  </label>
                  <textarea
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                    placeholder="Describe your project..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Estimated Budget (PHP)
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                    placeholder="₱50,000"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Send Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      {showReviewsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Reviews for {freelancer.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-bold text-gray-900">
                    {freelancer.rating > 0 ? freelancer.rating : "No rating yet"}
                  </span>
                  <span className="text-gray-500">
                    ({freelancer.reviewCount} {freelancer.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowReviewsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <CheckCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {reviews.length === 0 ? (
                <div className="text-center py-12">
                  <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No reviews yet</h3>
                  <p className="text-gray-600">Be the first to review {freelancer.name}'s work!</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-gray-200 last:border-b-0 pb-6 last:pb-0"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{review.name}</h4>
                        <p className="text-sm text-gray-500">{review.date}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm font-medium text-indigo-600 mb-2">
                      {review.project}
                    </p>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Login Required
              </h3>
              <p className="text-gray-600 mb-6">
                You need to be logged in to book a freelancer. Please sign in or create an account to continue.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => navigate("/login")}
                  className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  Go to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}