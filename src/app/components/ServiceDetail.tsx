import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { Star, MapPin, DollarSign, Calendar, Clock, CheckCircle, User, Mail, Phone, Briefcase, X, Code, Cloud, Shield, Headphones, Database, ArrowLeft, MessageCircle } from "lucide-react";
import { useFreelancers, Freelancer } from "../contexts/FreelancerContext";
import { useBookings } from "../contexts/BookingContext";
import { useAuth } from "../contexts/AuthContext";
import { useReviews } from "../contexts/ReviewContext";
import { InquiryChatModal } from "./InquiryChatModal";
import { Avatar } from "./Avatar";
import { ProfileListSkeleton } from "./LoadingSkeleton";

interface ServiceData {
  icon: JSX.Element;
  title: string;
  description: string;
}

export function ServiceDetail() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { getFreelancersByService, isLoading, refreshFreelancers } = useFreelancers();
  const { addBooking } = useBookings();
  const { user } = useAuth();
  const { addReview, getReviewsByFreelancer } = useReviews();

  // ALWAYS refresh freelancers when page loads - fetch fresh Supabase data
  useEffect(() => {
    console.log('[ServiceDetail] 🔄 Page loaded - fetching FRESH data from Supabase for category:', serviceId);
    refreshFreelancers();

    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('[ServiceDetail] 👁️ Page visible - refreshing data');
        refreshFreelancers();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [serviceId]); // Refresh when service category changes
  const [selectedFreelancer, setSelectedFreelancer] = useState<Freelancer | null>(null);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [reviewFreelancer, setReviewFreelancer] = useState<Freelancer | null>(null);
  const [showAddReview, setShowAddReview] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [chatFreelancer, setChatFreelancer] = useState<Freelancer | null>(null);
  const [showChatModal, setShowChatModal] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    projectName: "",
    comment: ""
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  const servicesData: Record<string, ServiceData> = {
    "software-development": {
      icon: <Code className="w-10 h-10" />,
      title: "Software Development",
      description: "Connect with expert software developers for your custom solutions",
    },
    "cloud-services": {
      icon: <Cloud className="w-10 h-10" />,
      title: "Cloud Services",
      description: "Find certified cloud architects and DevOps engineers",
    },
    cybersecurity: {
      icon: <Shield className="w-10 h-10" />,
      title: "Cybersecurity",
      description: "Hire certified security professionals to protect your business",
    },
    "it-support": {
      icon: <Headphones className="w-10 h-10" />,
      title: "IT Support & Helpdesk",
      description: "Get reliable IT support professionals for your team",
    },
    "database-management": {
      icon: <Database className="w-10 h-10" />,
      title: "Database Management",
      description: "Connect with database experts and administrators",
    },
  };

  const service = serviceId ? servicesData[serviceId] : null;
  const freelancers = serviceId ? getFreelancersByService(serviceId) : [];

  // Check if there's a previous conversation with a freelancer
  const hasPreviousChat = (freelancer: Freelancer): boolean => {
    if (!user) return false;
    const chatKey = `inquiry-${user.email}-${freelancer.email || freelancer.id}`;
    const savedMessages = localStorage.getItem(chatKey);
    return savedMessages !== null && JSON.parse(savedMessages).length > 0;
  };

  const handleBookingSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) {
      alert("⚠️ Login Required\n\nPlease log in as a client to send booking requests.");
      navigate("/client-login");
      return;
    }

    const formData = new FormData(e.currentTarget);

    if (selectedFreelancer) {
      setIsSubmittingBooking(true);
      const freelancerEmail = selectedFreelancer.email || `${selectedFreelancer.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`;

      try {
        console.log("[ServiceDetail] 📝 Submitting booking request...");
        console.log("[ServiceDetail] Client:", user.email);
        console.log("[ServiceDetail] Freelancer:", freelancerEmail);

        // Get and validate form data
        const clientName = (formData.get("clientName") as string)?.trim() || "";
        const clientEmail = (formData.get("clientEmail") as string)?.trim() || "";
        const clientPhone = (formData.get("clientPhone") as string)?.trim() || "";
        const projectTitle = (formData.get("projectTitle") as string)?.trim() || "";
        const projectDescription = (formData.get("projectDescription") as string)?.trim() || "";
        const additionalNotes = (formData.get("additionalNotes") as string)?.trim() || "";
        const budget = (formData.get("budget") as string)?.trim() || "";
        const startDate = (formData.get("startDate") as string)?.trim() || "";

        // Backend requires preferredDate - use startDate or default to tomorrow
        let preferredDate = startDate;
        if (!preferredDate) {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          preferredDate = tomorrow.toISOString().split('T')[0]; // Format: YYYY-MM-DD
        }

        // Client-side validation
        if (!clientName || clientName.length < 2) {
          setIsSubmittingBooking(false);
          alert("⚠️ Please enter your name (minimum 2 characters)");
          return;
        }
        if (!clientEmail || !clientEmail.includes("@")) {
          setIsSubmittingBooking(false);
          alert("⚠️ Please enter a valid email address");
          return;
        }
        if (!clientPhone || clientPhone.length < 10) {
          setIsSubmittingBooking(false);
          alert("⚠️ Please enter a valid phone number");
          return;
        }
        if (!projectTitle || projectTitle.length < 5) {
          setIsSubmittingBooking(false);
          alert("⚠️ Project Title is required (minimum 5 characters)");
          return;
        }
        if (!projectDescription || projectDescription.length < 10) {
          setIsSubmittingBooking(false);
          alert("⚠️ Project Description is required (minimum 10 characters)");
          return;
        }

        console.log("[ServiceDetail] ✅ Validation passed, submitting to backend...");

        await addBooking({
          // Required fields for backend
          freelancerEmail: freelancerEmail,
          freelancerName: selectedFreelancer.name,
          contactName: clientName, // Backend expects 'contactName'
          contactEmail: clientEmail,
          contactPhone: clientPhone,
          service: projectTitle, // Backend requires 'service' (maps to Project Title)
          description: projectDescription, // Project Description
          location: "Remote", // Backend requires 'location'
          preferredDate: preferredDate, // Backend requires 'preferredDate' (cannot be in past)

          // Additional fields
          clientName: clientName,
          clientEmail: clientEmail,
          clientPhone: clientPhone,
          company: formData.get("company") as string || undefined,
          projectTitle: projectTitle,
          startDate: startDate,
          duration: formData.get("duration") as string || "",
          budget: budget,
          estimatedCost: budget || "To be discussed",
          additionalNotes: additionalNotes,
          status: "pending" as const,
        });

        console.log("[ServiceDetail] ✅ Booking request sent successfully!");
        setBookingSubmitted(true);
        setIsSubmittingBooking(false);

        // Show success message for 3 seconds, then navigate
        setTimeout(() => {
          navigate("/client-dashboard");
        }, 3000);
      } catch (error) {
        console.error("[ServiceDetail] ❌ Booking submission failed:", error);
        setIsSubmittingBooking(false);

        const errorMsg = error instanceof Error ? error.message : 'Unknown error';

        // Parse specific backend validation errors
        let userFriendlyMsg = errorMsg;
        if (errorMsg.includes("Service description is required")) {
          userFriendlyMsg = "Project Title must be at least 5 characters long";
        } else if (errorMsg.includes("Detailed description is required")) {
          userFriendlyMsg = "Project Description must be at least 10 characters long";
        } else if (errorMsg.includes("Location is required")) {
          userFriendlyMsg = "Location field is missing (this shouldn't happen - please refresh and try again)";
        } else if (errorMsg.includes("Preferred date is required")) {
          userFriendlyMsg = "Start date is required (this shouldn't happen - please refresh and try again)";
        } else if (errorMsg.includes("Preferred date cannot be in the past")) {
          userFriendlyMsg = "Start date must be today or in the future";
        } else if (errorMsg.includes("contact email")) {
          userFriendlyMsg = "Please enter a valid email address";
        }

        alert(`❌ Failed to Send Booking Request\n\n${userFriendlyMsg}\n\nPlease check your information and try again.`);
      }
    }
  };

  // Handle Book Now click with authentication check
  const handleBookNowClick = (freelancer: Freelancer) => {
    if (!user) {
      setShowLoginPrompt(true);
    } else {
      setSelectedFreelancer(freelancer);
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Service not found
          </h2>
          <Link
            to="/services"
            className="text-indigo-600 hover:text-indigo-700 font-semibold"
          >
            Back to Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate("/services")}
            className="flex items-center gap-2 text-indigo-100 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Services
          </button>
          <div className="flex items-center gap-4 mb-4">
            <div className="text-indigo-100">{service.icon}</div>
            <h1 className="text-4xl md:text-5xl font-bold">{service.title}</h1>
          </div>
          <p className="text-xl text-indigo-100 max-w-3xl">{service.description}</p>
        </div>
      </section>

      {/* Freelancers List */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Available Freelancers
            </h2>
            <p className="text-gray-600">
              Choose from our top-rated professionals in {service.title.toLowerCase()}
            </p>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:gap-8">
              <ProfileListSkeleton count={3} />
            </div>
          ) : freelancers.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-md">
              <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Freelancers Available
              </h3>
              <p className="text-gray-600 mb-4">
                There are currently no freelancers in this category.
              </p>
              <p className="text-sm text-gray-500">
                Check back soon or{" "}
                <Link to="/services" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                  browse other services
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:gap-8">
              {freelancers.map((freelancer) => (
                <div
                  key={freelancer.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 sm:p-6 lg:p-8"
                >
                  <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                    {/* Avatar */}
                    <div className="flex-shrink-0 mx-auto md:mx-0">
                      <Avatar
                        src={freelancer.avatar}
                        alt={freelancer.name}
                        fallback={freelancer.name}
                        size="xl"
                        className="w-20 h-20 sm:w-24 sm:h-24"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">
                          {freelancer.name}
                        </h3>
                        <p className="text-lg text-indigo-600 font-semibold mb-2">
                          {freelancer.title}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-bold text-gray-900">
                            {(freelancer.rating && freelancer.rating > 0) ? freelancer.rating : "New"}
                          </span>
                          <span className="text-gray-600">
                            ({freelancer.reviewCount || 0} {freelancer.reviewCount === 1 ? "review" : "reviews"})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
                      <div className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{freelancer.location || "Philippines"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                        <DollarSign className="w-4 h-4 flex-shrink-0" />
                        <span>{freelancer.hourlyRate || "₱500"}/hr</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 text-sm sm:text-base">
                        <Briefcase className="w-4 h-4 flex-shrink-0" />
                        <span>{freelancer.experience || "1+ years"} experience</span>
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4">{freelancer.description}</p>

                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Key Skills:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {freelancer.skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                      {/* Action Buttons - Responsive Grid */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                        <Link
                          to={`/freelancer/${freelancer.id}`}
                          state={{ from: `/services/${serviceId}` }}
                          className="flex items-center justify-center gap-1.5 sm:gap-2 bg-indigo-600 text-white px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors text-xs sm:text-sm lg:text-base"
                        >
                          <User className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                          <span className="truncate">Profile</span>
                        </Link>
                        <button
                          onClick={() => handleBookNowClick(freelancer)}
                          className="flex items-center justify-center gap-1.5 sm:gap-2 bg-white text-indigo-600 border-2 border-indigo-600 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors text-xs sm:text-sm lg:text-base"
                        >
                          <Mail className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                          <span className="truncate">Book</span>
                        </button>
                        <button
                          onClick={() => {
                            setReviewFreelancer(freelancer);
                            setShowReviews(true);
                          }}
                          className="flex items-center justify-center gap-1.5 sm:gap-2 bg-gray-100 text-gray-700 border border-gray-300 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors text-xs sm:text-sm lg:text-base"
                        >
                          <Star className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                          <span className="truncate">Reviews</span>
                        </button>
                        <button
                          onClick={() => {
                            setChatFreelancer(freelancer);
                            setShowChatModal(true);
                          }}
                          className="flex items-center justify-center gap-1.5 sm:gap-2 bg-gray-100 text-gray-700 border border-gray-300 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors relative text-xs sm:text-sm lg:text-base"
                        >
                          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                          <span className="truncate">Chat</span>
                          {hasPreviousChat(freelancer) && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">!</span>
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Can't Find the Right Fit?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            We have hundreds of other qualified professionals. Contact us and we'll
            find the perfect match for your project.
          </p>
          <Link
            to="/contact"
            className="inline-block bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
          >
            Get Personalized Recommendations
          </Link>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedFreelancer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={(e) => {
          // Close modal if clicking backdrop
          if (e.target === e.currentTarget) {
            setSelectedFreelancer(null);
            setBookingSubmitted(false);
            setIsSubmittingBooking(false);
          }
        }}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Book {selectedFreelancer.name}
                </h3>
                <p className="text-gray-600">{selectedFreelancer.title}</p>
              </div>
              <button
                onClick={() => {
                  setSelectedFreelancer(null);
                  setBookingSubmitted(false);
                  setIsSubmittingBooking(false);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1" style={{maxHeight: 'calc(90vh - 180px)'}}>
              {bookingSubmitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">
                    Booking Request Sent!
                  </h4>
                  <p className="text-gray-600">
                    {selectedFreelancer.name} will contact you soon to discuss your project.
                  </p>
                </div>
              ) : (
                <>
                <form onSubmit={handleBookingSubmit} className="space-y-6" data-booking-form>
                  {/* Freelancer Info Card */}
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-700 flex items-center justify-center text-white text-lg font-bold">
                        {selectedFreelancer.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {selectedFreelancer.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {selectedFreelancer.hourlyRate}/hr
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedFreelancer.skills.slice(0, 4).map((skill, idx) => (
                        <span
                          key={idx}
                          className="bg-white text-indigo-700 px-3 py-1 rounded-full text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Juan Dela Cruz"
                        name="clientName"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="juan@example.com"
                        name="clientEmail"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="+63 912 345 6789"
                        name="clientPhone"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Your Company"
                        name="company"
                      />
                    </div>
                  </div>

                  {/* Project Details */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Project Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="e.g., E-commerce Website Development"
                      name="projectTitle"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Project Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      placeholder="Describe your project requirements, goals, and any specific needs..."
                      name="projectDescription"
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                        <Calendar className="w-4 h-4 inline-block mr-1" />
                        Preferred Start Date
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none appearance-none bg-white"
                        style={{ height: '48px' }}
                        name="startDate"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <Clock className="w-4 h-4 inline-block mr-1" />
                        Project Duration
                      </label>
                      <select 
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none appearance-none bg-white"
                        style={{ height: '48px' }}
                        name="duration"
                      >
                        <option value="">Select Duration</option>
                        <option value="1-week">Less than 1 week</option>
                        <option value="1-2-weeks">1-2 weeks</option>
                        <option value="2-4-weeks">2-4 weeks</option>
                        <option value="1-3-months">1-3 months</option>
                        <option value="3-6-months">3-6 months</option>
                        <option value="6-months-plus">6+ months</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Budget Range (PHP)
                    </label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" name="budget">
                      <option value="">Select Budget Range</option>
                      <option value="under-50k">Under ₱50,000</option>
                      <option value="50k-100k">₱50,000 - ₱100,000</option>
                      <option value="100k-250k">₱100,000 - ₱250,000</option>
                      <option value="250k-500k">₱250,000 - ₱500,000</option>
                      <option value="500k-plus">₱500,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Additional Notes
                    </label>
                    <textarea
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      placeholder="Any other information that would be helpful..."
                      name="additionalNotes"
                    ></textarea>
                  </div>

                </form>

                {/* Submit Buttons - Fixed at bottom */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 pt-4 -mx-6 px-6 -mb-6 pb-6">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFreelancer(null);
                        setBookingSubmitted(false);
                        setIsSubmittingBooking(false);
                      }}
                      disabled={isSubmittingBooking}
                      className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async (e) => {
                        console.log("[ServiceDetail] 🖱️ Send button clicked!");
                        const form = document.querySelector('form[data-booking-form]') as HTMLFormElement;
                        if (form) {
                          console.log("[ServiceDetail] Form found, triggering submit...");
                          form.requestSubmit();
                        } else {
                          console.error("[ServiceDetail] ❌ Form not found!");
                        }
                      }}
                      disabled={isSubmittingBooking}
                      className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                    >
                      {isSubmittingBooking ? "Sending..." : "Send Booking Request"}
                    </button>
                  </div>
                </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      {showReviews && reviewFreelancer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Reviews for {reviewFreelancer.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(reviewFreelancer.rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg font-semibold text-gray-900">
                    {(reviewFreelancer.rating && reviewFreelancer.rating > 0) ? reviewFreelancer.rating : "No rating yet"}
                  </span>
                  <span className="text-gray-600">
                    ({reviewFreelancer.reviewCount || 0} {reviewFreelancer.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowReviews(false);
                  setReviewFreelancer(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Reviews */}
              {reviewFreelancer.reviewCount === 0 ? (
                <div className="text-center py-12">
                  <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No reviews yet</h3>
                  <p className="text-gray-600">Be the first to review {reviewFreelancer.name}'s work!</p>
                </div>
              ) : (
                (() => {
                  // Generate reviews based on reviewCount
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

                  const reviews = Array.from({ length: Math.min(reviewFreelancer.reviewCount, 20) }, (_, idx) => ({
                    name: filipinoNames[idx % filipinoNames.length],
                    rating: ratings[idx % ratings.length],
                    date: generateDate(idx),
                    comment: comments[idx % comments.length],
                    project: projects[idx % projects.length]
                  }));

                  return reviews.map((review, idx) => (
                    <div key={idx} className="border-b border-gray-200 last:border-b-0 pb-6 last:pb-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{review.name}</h4>
                          <p className="text-sm text-gray-500">{review.date}</p>
                        </div>
                        <div className="flex items-center">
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
                      <p className="text-sm text-indigo-600 font-medium mb-2">
                        Project: {review.project}
                      </p>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ));
                })()
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => {
                  if (!user) {
                    alert("Please log in to add a review");
                    return;
                  }
                  setShowAddReview(true);
                }}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
              >
                Add Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Review Modal */}
      {showAddReview && reviewFreelancer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full">
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h3 className="text-2xl font-bold text-gray-900">
                Add Review for {reviewFreelancer.name}
              </h3>
              <button
                onClick={() => {
                  setShowAddReview(false);
                  setReviewData({ rating: 5, projectName: "", comment: "" });
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  
                  if (!user) {
                    alert("Please log in to add a review");
                    return;
                  }
                  
                  // Handle review submission
                  setIsSubmittingReview(true);
                  
                  const freelancerEmail = reviewFreelancer.email || `${reviewFreelancer.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`;
                  
                  addReview({
                    freelancerEmail: freelancerEmail,
                    clientName: user.name,
                    clientEmail: user.email,
                    rating: reviewData.rating,
                    projectName: reviewData.projectName,
                    comment: reviewData.comment
                  }).then(() => {
                    alert(`Review submitted successfully!\\nThank you for sharing your feedback.`);
                    setShowAddReview(false);
                    setShowReviews(false);
                    setReviewFreelancer(null);
                    setReviewData({ rating: 5, projectName: "", comment: "" });
                    setIsSubmittingReview(false);
                  }).catch((error) => {
                    console.error("Error submitting review:", error);
                    alert("Failed to submit review. Please try again.");
                    setIsSubmittingReview(false);
                  });
                }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewData({ ...reviewData, rating: star })}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 cursor-pointer transition-colors ${
                            star <= reviewData.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300 hover:text-yellow-200"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-lg font-semibold text-gray-900 self-center">
                      {reviewData.rating} {reviewData.rating === 1 ? "star" : "stars"}
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="projectName" className="block text-sm font-semibold text-gray-700 mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    id="projectName"
                    value={reviewData.projectName}
                    onChange={(e) => setReviewData({ ...reviewData, projectName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="E.g., E-commerce Website Development"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="comment" className="block text-sm font-semibold text-gray-700 mb-2">
                    Your Review
                  </label>
                  <textarea
                    id="comment"
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    placeholder="Share your experience working with this freelancer..."
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddReview(false);
                      setReviewData({ rating: 5, projectName: "", comment: "" });
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                    disabled={isSubmittingReview}
                  >
                    {isSubmittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </form>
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

      {/* Chat Modal */}
      {showChatModal && chatFreelancer && (
        <InquiryChatModal
          isOpen={showChatModal}
          freelancer={chatFreelancer}
          onClose={() => {
            setShowChatModal(false);
            setChatFreelancer(null);
          }}
        />
      )}
    </div>
  );
}