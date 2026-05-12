import { useState } from "react";
import { useNavigate } from "react-router";
import { Briefcase, Mail, Lock, Phone, MapPin, Code, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useFreelancers } from "../contexts/FreelancerContext";
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import { supabase } from '../../utils/supabase/client';

export function FreelancerAuth() {
  const navigate = useNavigate();
  const { login, validateLogin, registerAccount } = useAuth();
  const { freelancers, addFreelancer } = useFreelancers();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [seedStatus, setSeedStatus] = useState("");
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    primarySkill: "",
    yearsOfExperience: "",
    hourlyRate: "",
    bio: "",
    password: "",
    confirmPassword: "",
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await validateLogin(loginData.email, loginData.password, "freelancer");

      if (!result.success) {
        setError(result.message || "Invalid email or password");
        return;
      }

      if (result.user) {
        login(result.user);
        navigate("/freelancer-dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage = error instanceof Error ? error.message : "An error occurred during login. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (signupData.password !== signupData.confirmPassword) {
      setError("Passwords don't match!");
      setIsLoading(false);
      return;
    }

    if (signupData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    try {
      console.log('[FreelancerAuth] 🚀 CLIENT-SIDE SIGNUP for:', signupData.email);

      // STEP 1: Create auth account using client-side Supabase (NO ADMIN API!)
      console.log('[FreelancerAuth] Step 1: Creating Supabase auth account...');
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: signupData.email,
        password: signupData.password,
        options: {
          data: {
            name: `${signupData.firstName} ${signupData.lastName}`,
            role: 'freelancer',
            userType: 'freelancer'
          }
        }
      });

      // Handle auth errors
      if (authError) {
        console.error('[FreelancerAuth] ❌ Supabase auth error:', authError);

        // Handle duplicate email
        if (authError.message.includes('already registered') ||
            authError.message.includes('already exists') ||
            authError.message.includes('duplicate')) {
          throw new Error('Email already registered');
        }

        // Handle weak password
        if (authError.message.includes('Password') ||
            authError.message.includes('password')) {
          throw new Error('Password too weak. Must be at least 8 characters.');
        }

        throw new Error(authError.message);
      }

      if (!authData.user) {
        throw new Error('Failed to create account - no user returned');
      }

      console.log('[FreelancerAuth] ✅ Supabase auth account created:', authData.user.email);

      // STEP 2: Create freelancer profile (NO PASSWORD FIELD - auth already done)
      const newFreelancer = {
        name: `${signupData.firstName} ${signupData.lastName}`,
        email: signupData.email,
        phone: signupData.phone,
        location: signupData.location || "Philippines",
        category: signupData.primarySkill || "Software Development",
        primarySkill: signupData.primarySkill || "Software Development",
        rating: 0,
        reviewCount: 0,
        completedProjects: 0,
        hourlyRate: signupData.hourlyRate || "500",
        skills: [signupData.primarySkill || "Software Development"],
        bio: signupData.bio || "Professional IT freelancer ready to help with your projects.",
        experience: signupData.yearsOfExperience || "1",
        yearsOfExperience: signupData.yearsOfExperience || "1",
        availability: "Available",
        verified: false,
        responseTime: "Within 24 hours",
        // NO PASSWORD - auth already created via Supabase client
      };

      console.log('[FreelancerAuth] Step 2: Creating freelancer profile...');
      console.log('[FreelancerAuth] Profile data:', {
        name: newFreelancer.name,
        email: newFreelancer.email,
        category: newFreelancer.category,
        primarySkill: newFreelancer.primarySkill
      });

      try {
        await addFreelancer(newFreelancer);
        console.log('[FreelancerAuth] ✅ Freelancer profile created successfully!');
      } catch (profileError) {
        console.error('[FreelancerAuth] ❌ Failed to create profile:', profileError);
        throw new Error(`Profile creation failed: ${profileError instanceof Error ? profileError.message : 'Unknown error'}`);
      }

      // STEP 2.5: Refresh freelancers to ensure profile appears in Services immediately
      console.log('[FreelancerAuth] Step 2.5: Refreshing freelancer list...');
      try {
        await refreshFreelancers();
        console.log('[FreelancerAuth] ✅ Freelancer list refreshed - profile should be visible!');
      } catch (refreshError) {
        console.warn('[FreelancerAuth] ⚠️ Refresh failed (non-critical):', refreshError);
        // Continue anyway - auto-refresh will pick it up
      }

      // STEP 3: Login with the new credentials
      console.log('[FreelancerAuth] Step 3: Logging in...');
      const loginResult = await validateLogin(signupData.email, signupData.password, "freelancer");

      if (loginResult.success && loginResult.user) {
        console.log('[FreelancerAuth] ✅ Login successful!');
        login(loginResult.user);

        // Show success message with instructions
        const category = signupData.primarySkill || "Software Development";
        alert(`✅ SUCCESS! Welcome to QuickFix IT!

📋 Profile Created:
• Name: ${signupData.firstName} ${signupData.lastName}
• Category: ${category}
• Email: ${signupData.email}

🔍 TO SEE YOUR PROFILE:
1. Go to Services page
2. Click the blue "REFRESH" button at the top
3. Find your profile in "${category}"

✅ You're ready to receive bookings!`);

        navigate("/freelancer-dashboard");
      } else {
        // Account created but auto-login failed
        setError("✅ Account created successfully! Please log in.");
        setIsLogin(true);
      }
    } catch (error) {
      console.error('[FreelancerAuth] ❌ Signup error:', error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";

      // User-friendly error messages
      if (errorMessage.includes("already registered") ||
          errorMessage.includes("already exists") ||
          errorMessage.includes("duplicate")) {
        setError("⚠️ Email Already Registered\n\nThis email is already in use. Please login or use a different email.");
      } else if (errorMessage.includes("Password too weak") ||
                 errorMessage.includes("password") && errorMessage.includes("characters")) {
        setError("⚠️ Password Too Weak\n\nYour password must be at least 8 characters long.");
      } else if (errorMessage.includes("network") ||
                 errorMessage.includes("fetch") ||
                 errorMessage.includes("connection")) {
        setError("⚠️ Connection Error\n\nPlease check your internet and try again.");
      } else {
        setError(`⚠️ Signup Failed\n\n${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setSignupData({
      ...signupData,
      [e.target.name]: e.target.value,
    });
  };

  const handleInitializeAccounts = async () => {
    setSeedStatus("Initializing...");
    setError("");

    try {
      // Clear localStorage to remove any cached old data
      localStorage.removeItem('quickfix_freelancers');

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-cb58affd/seed`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to initialize accounts');
      }

      const result = await response.json();
      setSeedStatus(`✅ Refreshed ${result.count} accounts! All freelancer profiles have been updated.`);
      setError("");
    } catch (err) {
      setSeedStatus("");
      setError("Failed to initialize accounts. Please refresh the page and try again.");
      console.error("Seed error:", err);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Briefcase className="w-10 h-10" />
              <h1 className="text-4xl md:text-5xl font-bold">
                {isLogin ? "Freelancer Login" : "Join as Freelancer"}
              </h1>
            </div>
            <p className="text-xl text-purple-100">
              {isLogin
                ? "Sign in to access your dashboard and manage your services"
                : "Create your freelancer account and start offering your IT services"}
            </p>
          </div>
        </div>
      </section>

      {/* Auth Form Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-8 rounded-xl shadow-md">
            {/* Toggle Tabs */}
            <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                  isLogin
                    ? "bg-white text-purple-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                  !isLogin
                    ? "bg-white text-purple-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className={`mb-6 border px-4 py-3 rounded-lg ${
                error.includes('Auth account missing') || error.includes('Auth Debug Panel')
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}>
                <p className="text-sm whitespace-pre-line mb-3">{error}</p>
                {error.includes("No account found") && (
                  <button
                    type="button"
                    onClick={handleInitializeAccounts}
                    className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Initialize Demo Accounts
                  </button>
                )}
              </div>
            )}

            {/* Success Message */}
            {seedStatus && (
              <div className="mb-6 border px-4 py-3 rounded-lg bg-green-50 border-green-200">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-800">{seedStatus}</p>
                </div>
              </div>
            )}

            {/* Login Form */}
            {isLogin ? (
              <form onSubmit={handleLoginSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  required
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="juan@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  <Lock className="w-4 h-4 inline mr-1" />
                  Password
                </label>
                <input
                  type="password"
                  id="login-password"
                  name="password"
                  required
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="••••••••"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>
            ) : (
              /* Sign Up Form */
              <form onSubmit={handleSignupSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      required
                      value={signupData.firstName}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="Juan"
                    />
                  </div>

                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      required
                      value={signupData.lastName}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="Dela Cruz"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="signup-email"
                    name="email"
                    required
                    value={signupData.email}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="juan@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={signupData.phone}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="+63 917 123-4567"
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    required
                    value={signupData.location}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Manila, Philippines"
                  />
                </div>

                <div>
                  <label htmlFor="primarySkill" className="block text-sm font-semibold text-gray-700 mb-2">
                    <Code className="w-4 h-4 inline mr-1" />
                    Primary Skill
                  </label>
                  <select
                    id="primarySkill"
                    name="primarySkill"
                    required
                    value={signupData.primarySkill}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select a skill</option>
                    <option value="Software Development">Software Development</option>
                    <option value="Cloud Services">Cloud Services</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="IT Support & Helpdesk">IT Support & Helpdesk</option>
                    <option value="Database Management">Database Management</option>
                    <option value="Network Administration">Network Administration</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Data Analytics">Data Analytics</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="yearsOfExperience" className="block text-sm font-semibold text-gray-700 mb-2">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      required
                      min="0"
                      value={signupData.yearsOfExperience}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="5"
                    />
                  </div>

                  <div>
                    <label htmlFor="hourlyRate" className="block text-sm font-semibold text-gray-700 mb-2">
                      Hourly Rate (₱)
                    </label>
                    <input
                      type="number"
                      id="hourlyRate"
                      name="hourlyRate"
                      required
                      min="0"
                      value={signupData.hourlyRate}
                      onChange={handleSignupChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bio" className="block text-sm font-semibold text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    rows={3}
                    value={signupData.bio}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="Tell clients about your expertise..."
                  />
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-sm font-semibold text-gray-700 mb-2">
                    <Lock className="w-4 h-4 inline mr-1" />
                    Password
                  </label>
                  <input
                    type="password"
                    id="signup-password"
                    name="password"
                    required
                    value={signupData.password}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                    <Lock className="w-4 h-4 inline mr-1" />
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    value={signupData.confirmPassword}
                    onChange={handleSignupChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Account..." : "Create Freelancer Account"}
                </button>
              </form>
            )}

            {/* Refresh Database Button */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleInitializeAccounts}
                className="w-full bg-gray-100 text-gray-700 px-4 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Demo Accounts
              </button>
              <p className="text-xs text-gray-500 text-center mt-2">
                Click to update freelancer profiles with latest data
              </p>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Looking to hire IT professionals?{" "}
                <a href="/client-login" className="text-purple-600 hover:underline font-semibold">
                  Client Login
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
