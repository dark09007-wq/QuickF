import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Briefcase, Mail, Phone, MapPin, Code, Shield, Lock } from "lucide-react";
import { useFreelancers } from "../contexts/FreelancerContext";
import { useAuth } from "../contexts/AuthContext";
import { freelancerApi } from "../../utils/api";

export function ProfessionalSignup() {
  const navigate = useNavigate();
  const { addFreelancer } = useFreelancers();
  const { login, registerAccount, validateLogin } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    primarySkill: "",
    yearsOfExperience: "",
    hourlyRate: "",
    bio: "",
    portfolio: "",
    linkedin: "",
    github: "",
    password: "",
    confirmPassword: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords don't match!");
      return;
    }

    try {
      console.log("Professional signup:", formData);

      // Map skill to service category ID (must match Services.tsx IDs exactly)
      const skillToCategory: Record<string, string> = {
        "Software Development": "software-development",
        "Cloud Services": "cloud-services",
        "Cybersecurity": "cybersecurity",
        "IT Support & Helpdesk": "it-support",
        "Database Management": "database-management",
        "Network Administration": "it-support",
        "DevOps": "cloud-services",
        "Mobile Development": "software-development",
        "UI/UX Design": "software-development",
        "Data Analytics": "database-management",
      };

      // Step 1: Register the auth account
      const accountData = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        password: formData.password,
        type: "freelancer" as const,
        phone: formData.phone,
      };

      const registrationResult = await registerAccount(accountData);
      
      if (!registrationResult.success) {
        alert(registrationResult.message || "Registration failed. Please try again.");
        return;
      }

      // Step 2: Create freelancer professional account in backend
      const newFreelancer = {
        id: Date.now().toString(),
        name: `${formData.firstName} ${formData.lastName}`,
        title: formData.primarySkill,
        location: formData.location,
        hourlyRate: formData.hourlyRate, // Just the number, addFreelancer will format it
        rating: 0,
        reviewCount: 0,
        experience: formData.yearsOfExperience,
        yearsOfExperience: formData.yearsOfExperience,
        description: formData.bio,
        bio: formData.bio,
        skills: [formData.primarySkill],
        primarySkill: formData.primarySkill,
        category: formData.primarySkill,
        avatar: `${formData.firstName.charAt(0)}${formData.lastName.charAt(0)}`,
        serviceCategory: skillToCategory[formData.primarySkill] || "software-development",
        email: formData.email,
        phone: formData.phone,
        portfolio: formData.portfolio,
        linkedin: formData.linkedin,
        github: formData.github,
        password: formData.password, // Include password for backend signup
      };

      console.log('[ProfessionalSignup] Creating freelancer with category:', newFreelancer.serviceCategory);
      console.log('[ProfessionalSignup] Primary skill:', newFreelancer.primarySkill);

      // Add to context - this will save to backend AND refresh the list
      await addFreelancer(newFreelancer);

      console.log('[ProfessionalSignup] ✅ Freelancer created successfully!');
      console.log('[ProfessionalSignup] Waiting for backend sync...');

      // Wait a bit for backend to fully save
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 3: Login the new freelancer
      const loginResult = await validateLogin(formData.email, formData.password);

      if (loginResult.success && loginResult.user) {
        login(loginResult.user);
      }

      setSubmitted(true);

      console.log('[ProfessionalSignup] ✅ Account created! Redirecting to dashboard...');

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate("/freelancer-dashboard");
      }, 2000);
    } catch (error) {
      console.error("Professional signup error:", error);
      alert("An error occurred during registration. Please try again.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const primarySkills = [
    "Software Development",
    "Cloud Services",
    "Cybersecurity",
    "IT Support & Helpdesk",
    "Database Management",
    "Network Administration",
    "DevOps",
    "Mobile Development",
    "UI/UX Design",
    "Data Analytics",
  ];

  const philippineCities = [
    "Metro Manila",
    "Quezon City",
    "Makati",
    "Taguig",
    "Pasig",
    "Cebu City",
    "Davao City",
    "Cagayan de Oro",
    "Iloilo City",
    "Bacolod",
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Briefcase className="w-10 h-10" />
              <h1 className="text-4xl md:text-5xl font-bold">Join Our Team</h1>
            </div>
            <p className="text-xl text-indigo-100">
              Share your IT expertise with clients across the Philippines. 
              Create your professional profile and start landing projects today.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-indigo-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Code className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="font-bold text-lg mb-2">Flexible Projects</h3>
              <p className="text-gray-600 text-sm">
                Choose projects that match your skills and schedule
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="font-bold text-lg mb-2">Secure Payments</h3>
              <p className="text-gray-600 text-sm">
                Get paid on time with our secure payment system
              </p>
            </div>
            <div className="text-center">
              <div className="bg-indigo-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Briefcase className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="font-bold text-lg mb-2">Grow Your Career</h3>
              <p className="text-gray-600 text-sm">
                Build your portfolio and expand your professional network
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sign Up Form */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-8 md:p-12 rounded-xl shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Create Your Professional Account
            </h2>
            <p className="text-gray-600 mb-8">
              Fill out the form below to get started. We'll review your application and contact you within 2-3 business days.
            </p>

            {submitted ? (
              <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg mb-6">
                <p className="font-semibold">Application submitted successfully!</p>
                <p className="text-sm">
                  We'll review your application and get back to you within 2-3 business days.
                </p>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      required
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="Juan"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="Dela Cruz"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      <Mail className="w-4 h-4 inline mr-1" />
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="juan@example.com"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      <Phone className="w-4 h-4 inline mr-1" />
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="+63 917 123-4567"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="location"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      <MapPin className="w-4 h-4 inline mr-1" />
                      Location *
                    </label>
                    <select
                      id="location"
                      name="location"
                      required
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select your city</option>
                      {philippineCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Professional Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="primarySkill"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Primary IT Skill *
                    </label>
                    <select
                      id="primarySkill"
                      name="primarySkill"
                      required
                      value={formData.primarySkill}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select your primary skill</option>
                      {primarySkills.map((skill) => (
                        <option key={skill} value={skill}>
                          {skill}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="yearsOfExperience"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      required
                      min="0"
                      max="50"
                      value={formData.yearsOfExperience}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="5"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="hourlyRate"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Expected Hourly Rate (PHP) *
                    </label>
                    <input
                      type="number"
                      id="hourlyRate"
                      name="hourlyRate"
                      required
                      min="0"
                      value={formData.hourlyRate}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="800"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Standard rates in Philippines: Entry level (₱400-800/hr), Mid-level (₱800-1,500/hr), Senior (₱1,500+/hr)
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="bio"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Professional Bio *
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      required
                      value={formData.bio}
                      onChange={handleChange}
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                      placeholder="Tell us about your IT experience, skills, and what makes you unique..."
                    />
                  </div>
                </div>
              </div>

              {/* Portfolio & Links */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Portfolio & Professional Links (Optional)
                </h3>
                <div className="space-y-6">
                  <div>
                    <label
                      htmlFor="portfolio"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Portfolio Website
                    </label>
                    <input
                      type="url"
                      id="portfolio"
                      name="portfolio"
                      value={formData.portfolio}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="linkedin"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      LinkedIn Profile
                    </label>
                    <input
                      type="url"
                      id="linkedin"
                      name="linkedin"
                      value={formData.linkedin}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="github"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      GitHub Profile
                    </label>
                    <input
                      type="url"
                      id="github"
                      name="github"
                      value={formData.github}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="https://github.com/yourusername"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Account Security
                </h3>
                <div className="space-y-6">
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Password *
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="Enter your password"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                      placeholder="Confirm your password"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-6 border-t">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Briefcase className="w-5 h-5" />
                  Create Account
                </button>
                <p className="text-sm text-gray-500 text-center mt-4">
                  Already have an account?{" "}
                  <Link to="/login" className="text-indigo-600 hover:underline">
                    Sign In
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}