import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import {
  Briefcase,
  Calendar,
  DollarSign,
  Star,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  MapPin,
  LogOut,
  TrendingUp,
  Wallet,
  CreditCard,
  MessageCircle,
  Lock,
  Eye,
  EyeOff,
  ArrowDownCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useFreelancers } from "../contexts/FreelancerContext";
import { useBookings } from "../contexts/BookingContext";
import { useTransactions } from "../contexts/TransactionContext";
import { useChat } from "../contexts/ChatContext";
import { ChatModal } from "./ChatModal";
import { PasswordChangeModal } from "./PasswordChangeModal";

export function FreelancerDashboard() {
  const navigate = useNavigate();
  const { user, logout, changePassword } = useAuth();
  const { freelancers, addFreelancer, refreshFreelancers } = useFreelancers();
  const { getFreelancerBookings, updateBookingStatus, updateBookingPayment } = useBookings();
  const {
    addTransaction,
    addWithdrawal,
    getFreelancerTransactions,
    getFreelancerWithdrawals,
    getTotalEarnings,
    getMonthlyEarnings,
    getPendingPayments,
    getTotalWithdrawn,
    getAvailableBalance,
    refreshTransactions
  } = useTransactions();
  const { getUnreadCount } = useChat();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedDetailsBooking, setSelectedDetailsBooking] = useState<number | null>(null);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [selectedChatBooking, setSelectedChatBooking] = useState<number | null>(null);
  const [chatHistory, setChatHistory] = useState<string[]>([]);
  const [passwordChangeModalOpen, setPasswordChangeModalOpen] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("PayMongo - Bank Transfer");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [isAddingToServices, setIsAddingToServices] = useState(false);
  const [showAddToServicesSuccess, setShowAddToServicesSuccess] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Handle manual data refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      console.log('[FreelancerDashboard] 🔄 Manual refresh triggered');
      console.log('[FreelancerDashboard] Refreshing freelancer profiles...');
      await refreshFreelancers(); // Refresh freelancer data (including totalEarnings)
      console.log('[FreelancerDashboard] Refreshing transactions...');
      await refreshTransactions(); // Refresh transactions
      console.log('[FreelancerDashboard] ✅ All data refreshed successfully');
    } catch (error) {
      console.error('[FreelancerDashboard] ❌ Refresh failed:', error);
      alert('Failed to refresh data. Please try again.');
    } finally {
      setTimeout(() => setIsRefreshing(false), 500); // Small delay to show animation
    }
  };

  // Handle adding freelancer profile to services page
  const handleAddToServices = async () => {
    if (!user?.email || !user?.name) {
      alert("⚠️ User information not found. Please log out and log in again.");
      return;
    }

    setIsAddingToServices(true);

    try {
      console.log('[FreelancerDashboard] 🆕 Adding freelancer to services page...');
      console.log('[FreelancerDashboard] User:', user.email, user.name);

      // Create freelancer profile data
      const freelancerData = {
        name: user.name,
        email: user.email,
        phone: user.phone || "+63 917 000 0000",
        location: "Metro Manila",
        title: "IT Professional",
        primarySkill: "Software Development",
        category: "Software Development",
        serviceCategory: "software-development",
        description: "Professional IT freelancer with extensive experience in delivering high-quality solutions. Committed to excellence and client satisfaction.",
        bio: "Professional IT freelancer with extensive experience in delivering high-quality solutions. Committed to excellence and client satisfaction.",
        yearsOfExperience: "5",
        hourlyRate: "2500",
        portfolio: "",
        linkedin: "",
        github: "",
        skills: ["Software Development", "IT Support"],
      };

      console.log('[FreelancerDashboard] 📤 Sending freelancer data:', freelancerData);

      // Add to backend
      await addFreelancer(freelancerData);

      console.log('[FreelancerDashboard] ✅ Freelancer added successfully');

      // Refresh the freelancers list
      console.log('[FreelancerDashboard] 🔄 Refreshing freelancers list...');
      await refreshFreelancers();

      setShowAddToServicesSuccess(true);

      alert(
        `✅ Profile Added to Services Page!\n\n` +
        `Your profile has been successfully added to the Services page.\n\n` +
        `📍 You can now be found in: Software Development\n` +
        `📧 Email: ${user.email}\n\n` +
        `Clients can now discover and book your services!`
      );

      // Hide success message after 10 seconds
      setTimeout(() => setShowAddToServicesSuccess(false), 10000);

    } catch (error) {
      console.error('[FreelancerDashboard] ❌ Failed to add to services:', error);

      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('already exists') || errorMessage.includes('already been registered')) {
        alert(
          `ℹ️ Profile Already Exists\n\n` +
          `Your profile is already in the system.\n\n` +
          `Try refreshing the Services page to see it appear.`
        );
      } else {
        alert(
          `❌ Failed to Add Profile\n\n` +
          `Error: ${errorMessage}\n\n` +
          `Please try again or contact support if the issue persists.`
        );
      }
    } finally {
      setIsAddingToServices(false);
    }
  };

  // Find the logged-in freelancer from the freelancers list
  // First try to match by email, then by name
  const loggedInFreelancer = freelancers.find((f) => {
    // If freelancer has an email, match by email
    if (f.email && user?.email) {
      return f.email.toLowerCase() === user.email.toLowerCase();
    }
    
    // Otherwise try to match by name
    if (user?.name) {
      return f.name.toLowerCase() === user.name.toLowerCase();
    }
    
    // If no email, try matching the email prefix to the freelancer's name
    if (user?.email && !f.email) {
      const emailName = user.email.split("@")[0].toLowerCase();
      const freelancerName = f.name.toLowerCase().replace(/\s+/g, "");
      return freelancerName === emailName;
    }
    
    return false;
  });

  // Use the freelancer data if found, otherwise use user data with defaults
  const freelancer = {
    name: loggedInFreelancer?.name || user?.name || "Freelancer",
    email: loggedInFreelancer?.email || user?.email || "freelancer@gmail.com",
    phone: loggedInFreelancer?.phone || user?.phone || "+63 917 123-4567",
    location: loggedInFreelancer?.location || "Metro Manila",
    skill: loggedInFreelancer?.title || "IT Professional",
    rating: loggedInFreelancer?.rating ?? 0, // Use 0 for new freelancers with no rating
    totalProjects: loggedInFreelancer?.reviewCount || 0,
    hourlyRate: loggedInFreelancer?.hourlyRate || "₱2,500",
    experience: loggedInFreelancer?.experience || "5+ years",
    description: loggedInFreelancer?.description || "",
    skills: loggedInFreelancer?.skills || [],
  };

  console.log("Freelancer Dashboard Debug:", {
    userEmail: user?.email,
    userName: user?.name,
    loggedInFreelancerEmail: loggedInFreelancer?.email,
    freelancerEmail: freelancer.email,
  });

  const [activeTab, setActiveTab] = useState<"all" | "pending" | "accepted" | "completed" | "declined">("all");

  // Get bookings for this specific freelancer
  const allBookings = getFreelancerBookings(freelancer.email);
  
  console.log("Bookings found:", allBookings.length, "for email:", freelancer.email);
  
  const filteredBookings =
    activeTab === "all" ? allBookings : allBookings.filter((b) => b.status === activeTab);

  const pendingCount = allBookings.filter((b) => b.status === "pending").length;
  const acceptedCount = allBookings.filter((b) => b.status === "accepted").length;
  const completedCount = allBookings.filter((b) => b.status === "completed").length;

  // Get transactions for this freelancer
  const earningsHistory = getFreelancerTransactions(freelancer.email);
  const withdrawalHistory = getFreelancerWithdrawals(freelancer.email);

  // Calculate actual total completed projects from transactions
  const totalCompletedProjects = earningsHistory.filter(
    (t) => t.status === "completed" || t.status === "paid"
  ).length;

  // Update freelancer totalProjects to match actual completed transactions
  freelancer.totalProjects = totalCompletedProjects;

  console.log('[FreelancerDashboard] 📊 Projects & Transactions Sync:');
  console.log('  Total Projects (Display):', totalCompletedProjects);
  console.log('  Completed Transactions:', earningsHistory.filter(t => t.status === "completed" || t.status === "paid").length);
  console.log('  All Transactions:', earningsHistory.length);
  console.log('  ✅ Projects match transactions:', totalCompletedProjects === earningsHistory.filter(t => t.status === "completed" || t.status === "paid").length);

  // Calculate earnings
  const totalEarnings = getTotalEarnings(freelancer.email);
  const thisMonthEarnings = getMonthlyEarnings(freelancer.email);
  const pendingPayments = getPendingPayments(freelancer.email);
  const totalWithdrawn = getTotalWithdrawn(freelancer.email);
  const availableBalance = getAvailableBalance(freelancer.email);

  // Handle accepting a booking
  const handleAcceptBooking = async (bookingId: number) => {
    const booking = allBookings.find((b) => b.id === bookingId);
    if (!booking) return;

    try {
      console.log('[FreelancerDashboard] Accepting booking:', bookingId);
      await updateBookingStatus(bookingId, "accepted");
      console.log('[FreelancerDashboard] ✅ Booking accepted successfully');
      alert(`✅ You accepted the project "${booking.projectTitle}"! The client has been notified.`);
    } catch (error) {
      console.error('[FreelancerDashboard] ❌ Failed to accept booking:', error);
      alert(`❌ Failed to accept booking. Please try again.`);
    }
  };

  // Handle declining a booking
  const handleDeclineBooking = async (bookingId: number) => {
    const booking = allBookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const confirmed = window.confirm(
      `Are you sure you want to decline "${booking.projectTitle}"?\n\nThis will notify ${booking.clientName} that you're not available for this project.`
    );

    if (confirmed) {
      try {
        console.log('[FreelancerDashboard] Declining booking:', bookingId);
        // Mark booking as declined (NOT completed)
        await updateBookingStatus(bookingId, "declined"); // ✅ Changed from "completed" to "declined"
        console.log('[FreelancerDashboard] ✅ Booking declined successfully');
        alert(`❌ You declined the project "${booking.projectTitle}".\n\nThe client "${booking.clientName}" has been notified that you are not available for this project.`);
      } catch (error) {
        console.error('[FreelancerDashboard] ❌ Failed to decline booking:', error);
        alert(`❌ Failed to decline booking. Please try again.`);
      }
    }
  };

  // Handle marking task as done
  const handleTaskDone = (bookingId: number) => {
    const booking = allBookings.find((b) => b.id === bookingId);
    if (booking) {
      // Parse the budget amount for default value (remove ₱ and commas)
      const budgetString = booking.budget.replace(/[₱,\s]/g, "");
      const defaultAmount = parseInt(budgetString, 10);
      
      setSelectedBooking(bookingId);
      setPaymentAmount(defaultAmount.toString());
      setPaymentModalOpen(true);
    }
  };

  const handleSubmitPayment = async () => {
    if (!selectedBooking) return;

    const booking = allBookings.find((b) => b.id === selectedBooking);
    if (!booking) return;

    // Parse and validate the entered amount
    const paidAmount = parseInt(paymentAmount.replace(/[₱,\\s]/g, ""), 10);

    if (isNaN(paidAmount) || paidAmount <= 0) {
      alert(`⚠️ Error: Invalid amount entered. Please enter a valid number.`);
      return;
    }

    // Calculate 5% platform fee ONLY (no client commission)
    const platformFee = Math.round(paidAmount * 0.05);
    const freelancerAmount = paidAmount - platformFee; // Freelancer gets 95%
    const totalClientPays = paidAmount; // Client pays exactly the project amount

    try {
      console.log('[FreelancerDashboard] Marking booking as completed:', selectedBooking);

      // Update booking status to completed and add payment amount
      await updateBookingStatus(selectedBooking, "completed");
      await updateBookingPayment(selectedBooking, totalClientPays);

      console.log('[FreelancerDashboard] ✅ Booking status and payment updated');
      console.log('[FreelancerDashboard] ⚠️ NO transaction created yet - transaction will be created when client pays');
      console.log('[FreelancerDashboard] Payment Status: awaiting_payment (NOT paid yet)');

      alert(`✅ Payment Request Sent!\n\n"${booking.projectTitle}" has been marked as completed.\n\n💰 Payment Details:\nProject Amount: ₱${paidAmount.toLocaleString()}\nClient Pays: ₱${totalClientPays.toLocaleString()}\n\nPlatform Fee (5%): ₱${platformFee.toLocaleString()}\nYou Will Receive: ₱${freelancerAmount.toLocaleString()}\n\n⏳ Status: Awaiting Payment\nThe client "${booking.clientName}" must pay ₱${totalClientPays.toLocaleString()} via PayMongo to complete this transaction.\n\nYou will be notified when payment is received.`);

      // Close modal
      setPaymentModalOpen(false);
      setSelectedBooking(null);
      setPaymentAmount("");
    } catch (error) {
      console.error('[FreelancerDashboard] ❌ Failed to complete booking:', error);
      alert(`❌ Failed to mark booking as completed. Please try again.`);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      accepted: "bg-green-100 text-green-800 border-green-300",
      completed: "bg-gray-100 text-gray-800 border-gray-300",
      declined: "bg-red-100 text-red-800 border-red-300", // ✅ Added declined status
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  const getStatusIcon = (status: string) => {
    if (status === "accepted") return <CheckCircle className="w-4 h-4" />;
    if (status === "completed") return <CheckCircle className="w-4 h-4" />;
    if (status === "declined") return <XCircle className="w-4 h-4" />; // ✅ Added declined icon
    return <Clock className="w-4 h-4" />;
  };

  // Helper function to calculate project duration in days
  const calculateProjectDuration = (startDate: string, completedDate?: string) => {
    if (!completedDate) return "In Progress";
    
    const start = new Date(startDate);
    const end = new Date(completedDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day";
    return `${diffDays} days`;
  };

  // Handle opening chat modal
  const handleOpenChat = (bookingId: number) => {
    setSelectedChatBooking(bookingId);
    setChatModalOpen(true);
  };

  // Handle withdraw request
  const handleWithdrawRequest = async () => {
    const amount = parseInt(withdrawAmount.replace(/[₱,\s]/g, ""), 10);

    if (isNaN(amount) || amount <= 0) {
      alert("⚠️ Please enter a valid amount.");
      return;
    }

    if (amount > availableBalance) {
      alert(`⚠️ Insufficient balance. Available balance: ₱${availableBalance.toLocaleString()}`);
      return;
    }

    // Validate based on withdrawal method
    if (withdrawMethod === "PayMongo - Bank Transfer") {
      if (!accountName.trim()) {
        alert("⚠️ Please provide account name.");
        return;
      }
      if (!accountNumber.trim()) {
        alert("⚠️ Please provide account number.");
        return;
      }
    } else {
      // For GCash/PayMaya, only mobile number is needed
      if (!accountNumber.trim()) {
        alert("⚠️ Please provide mobile number.");
        return;
      }
    }

    // Combine account details
    const accountDetails = withdrawMethod === "PayMongo - Bank Transfer"
      ? `${accountName.trim()}\n${accountNumber.trim()}`
      : accountNumber.trim();

    await addWithdrawal({
      amount,
      method: withdrawMethod,
      accountDetails,
      date: new Date().toISOString().split('T')[0],
      status: "pending",
      freelancerEmail: freelancer.email
    });

    alert(`✅ Withdrawal request submitted!\n\nAmount: ₱${amount.toLocaleString()}\nMethod: ${withdrawMethod}\n\nYour request will be processed within 3-5 business days.`);

    setWithdrawModalOpen(false);
    setWithdrawAmount("");
    setWithdrawMethod("PayMongo - Bank Transfer");
    setAccountName("");
    setAccountNumber("");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-2 rounded-lg">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">QuickFix IT</span>
            </Link>
            <button className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition-colors" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
              <span className="font-semibold">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Summary */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-8 mb-8 text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-full">
                <User className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">Welcome back, {freelancer.name}!</h1>
                <div className="flex flex-wrap items-center gap-4 text-indigo-100">
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">{freelancer.email}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">{freelancer.phone}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{freelancer.location}</span>
                  </div>
                </div>
              </div>
            </div>
            <Link
              to="/freelancer-profile"
              className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
            >
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Add to Services Banner - Shows if freelancer not found in services page */}
        {!loggedInFreelancer && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-6 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <h3 className="text-lg font-bold text-amber-900">Profile Not Found on Services Page</h3>
                </div>
                <p className="text-sm text-amber-800 mb-3">
                  Your account exists, but your profile isn't visible to clients on the Services page yet.
                  Click the button below to add yourself to the marketplace!
                </p>
                <div className="flex items-center gap-2 text-xs text-amber-700">
                  <CheckCircle className="w-4 h-4" />
                  <span>Quick setup - takes less than 5 seconds</span>
                </div>
              </div>
              <button
                onClick={handleAddToServices}
                disabled={isAddingToServices}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                  isAddingToServices
                    ? "bg-gray-400 text-white cursor-not-allowed"
                    : "bg-amber-600 text-white hover:bg-amber-700"
                }`}
              >
                {isAddingToServices ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ArrowDownCircle className="w-5 h-5" />
                    Add to Services Page
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Success Banner */}
        {showAddToServicesSuccess && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-green-900 mb-1">✅ Success!</h3>
                <p className="text-sm text-green-800">
                  Your profile has been added to the Services page. Clients can now discover and book your services!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Account Security Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Account Security</h3>
              <p className="text-sm text-gray-600">Manage your password and account settings</p>
            </div>
            <button
              onClick={() => setPasswordChangeModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
            >
              <Lock className="w-5 h-5" />
              Change Password
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{pendingCount}</h3>
            <p className="text-sm text-gray-600">Pending Bookings</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{acceptedCount}</h3>
            <p className="text-sm text-gray-600">Active Projects</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gray-100 p-3 rounded-lg">
                <Briefcase className="w-6 h-6 text-gray-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{freelancer.totalProjects}</h3>
            <p className="text-sm text-gray-600">Total Projects</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Star className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {(freelancer.rating && freelancer.rating > 0) ? freelancer.rating.toFixed(1) : "N/A"}
            </h3>
            <p className="text-sm text-gray-600">Average Rating</p>
          </div>
        </div>

        {/* Earnings Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Earnings Overview</h2>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                  isRefreshing
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                }`}
                title="Refresh earnings data"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {/* Earnings Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-xl border border-green-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-green-500 p-3 rounded-xl">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-green-900">Total</p>
                    <p className="text-sm font-semibold text-green-900">Earnings</p>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">
                  ₱{totalEarnings.toLocaleString()}
                </h3>
                <p className="text-xs text-gray-600">All time</p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-xl border border-blue-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-indigo-600 p-3 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-indigo-900">This</p>
                    <p className="text-sm font-semibold text-indigo-900">Month</p>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">
                  ₱{thisMonthEarnings.toLocaleString()}
                </h3>
                <p className="text-xs text-gray-600">March 2026</p>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-amber-100 p-6 rounded-xl border border-yellow-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-orange-500 p-3 rounded-xl">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-orange-900">Pending</p>
                    <p className="text-sm font-semibold text-orange-900">Payments</p>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">
                  ₱{pendingPayments.toLocaleString()}
                </h3>
                <p className="text-xs text-gray-600">Awaiting payment</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-violet-100 p-6 rounded-xl border border-purple-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-600 p-3 rounded-xl">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-purple-900">Available</p>
                    <p className="text-sm font-semibold text-purple-900">Balance</p>
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-3">
                  ₱{availableBalance.toLocaleString()}
                </h3>
                <button
                  onClick={() => setWithdrawModalOpen(true)}
                  disabled={availableBalance <= 0}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                    availableBalance > 0
                      ? "bg-purple-600 text-white hover:bg-purple-700"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <ArrowDownCircle className="w-4 h-4" />
                  Withdraw
                </button>
              </div>
            </div>
          </div>

          {/* Earnings History */}
          <div className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Project</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Client</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {earningsHistory.slice(0, 10).map((earning) => (
                    <tr key={earning.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 text-sm text-gray-600">
                        {new Date(earning.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-gray-900">{earning.projectName}</span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600">{earning.clientName}</td>
                      <td className="py-4 px-4">
                        <span className="text-sm font-bold text-gray-900">
                          ₱{earning.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            earning.status === "paid"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {earning.status === "paid" ? "✓ Paid" : "⏳ Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Withdrawals Section */}
        {withdrawalHistory.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Withdrawal History</h2>
              <p className="text-sm text-gray-600">Track your withdrawal requests and payments</p>
            </div>
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Amount</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Method</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Account Details</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withdrawalHistory.map((withdrawal) => (
                      <tr key={withdrawal.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4 text-sm text-gray-600">
                          {new Date(withdrawal.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-sm font-bold text-gray-900">
                            ₱{withdrawal.amount.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600">{withdrawal.method}</td>
                        <td className="py-4 px-4 text-sm text-gray-600">{withdrawal.accountDetails}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                              withdrawal.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : withdrawal.status === "processing"
                                ? "bg-blue-100 text-blue-800"
                                : withdrawal.status === "cancelled"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {withdrawal.status === "completed" && "✓ Completed"}
                            {withdrawal.status === "processing" && "⏳ Processing"}
                            {withdrawal.status === "pending" && "⏳ Pending"}
                            {withdrawal.status === "cancelled" && "✗ Cancelled"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Bookings Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Bookings</h2>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All ({allBookings.length})
              </button>
              <button
                onClick={() => setActiveTab("pending")}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "pending"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setActiveTab("accepted")}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "accepted"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Active ({acceptedCount})
              </button>
              <button
                onClick={() => setActiveTab("completed")}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeTab === "completed"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Completed ({completedCount})
              </button>
            </div>
          </div>

          {/* Bookings List */}
          <div className="divide-y divide-gray-200">
            {filteredBookings.length === 0 ? (
              <div className="p-12 text-center">
                <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No bookings found</p>
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <div key={booking.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {booking.projectTitle}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
                            booking.status
                          )}`}
                        >
                          {getStatusIcon(booking.status)}
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{booking.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{booking.clientName}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Start: {new Date(booking.startDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{booking.duration}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-semibold text-indigo-600">{booking.budget}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 lg:items-end">
                      <div className="flex flex-wrap gap-2">
                        {booking.status === "pending" && (
                          <>
                            <button
                              className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-1"
                              onClick={() => handleAcceptBooking(booking.id)}
                            >
                              <CheckCircle className="w-4 h-4" />
                              Accept
                            </button>
                            <button
                              className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center gap-1"
                              onClick={() => handleDeclineBooking(booking.id)}
                            >
                              <XCircle className="w-4 h-4" />
                              Decline
                            </button>
                          </>
                        )}
                        {booking.status === "accepted" && (
                          <button
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                            onClick={() => handleTaskDone(booking.id)}
                          >
                            Mark as Done
                          </button>
                        )}
                        {booking.status === "completed" && (
                          <button
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                            onClick={() => {
                              setSelectedDetailsBooking(booking.id);
                              setDetailsModalOpen(true);
                            }}
                          >
                            View Details
                          </button>
                        )}
                        <button
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                          onClick={() => handleOpenChat(booking.id)}
                        >
                          <MessageCircle className="w-4 h-4" />
                          Chat
                        </button>
                      </div>
                      <div className="text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          <span>{booking.contactEmail}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{booking.contactPhone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModalOpen && selectedBooking && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Mark Project as Done</h2>
            {allBookings.find(b => b.id === selectedBooking) && (
              <p className="text-sm text-gray-600 mb-4">
                Project: <span className="font-semibold text-gray-900">{allBookings.find(b => b.id === selectedBooking)?.projectTitle}</span>
              </p>
            )}
            <label className="block text-sm font-semibold text-gray-700 mb-2">Total Amount to be Paid:</label>
            <div className="relative mb-6">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₱</span>
              <input
                type="text"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none text-lg font-semibold"
                placeholder="Enter amount"
              />
            </div>
            <div className="flex gap-3">
              <button
                className="flex-1 px-4 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                onClick={() => {
                  setPaymentModalOpen(false);
                  setSelectedBooking(null);
                  setPaymentAmount("");
                }}
              >
                Cancel
              </button>
              <button
                className="flex-1 px-4 py-3 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                onClick={handleSubmitPayment}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {detailsModalOpen && selectedDetailsBooking && allBookings.find(b => b.id === selectedDetailsBooking) && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Project Details</h2>
            {(() => {
              const booking = allBookings.find(b => b.id === selectedDetailsBooking)!;
              const projectDuration = calculateProjectDuration(booking.startDate, booking.completedDate);
              const totalAmount = booking.paymentAmount || 0;
              const platformFee = Math.round(totalAmount * 0.20);
              const freelancerAmount = totalAmount - platformFee;
              
              return (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Project Name</p>
                    <p className="font-semibold text-gray-900">{booking.projectTitle}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Client</p>
                    <p className="font-semibold text-gray-900">{booking.clientName}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Start Date</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(booking.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Completed Date</p>
                      <p className="font-semibold text-gray-900">
                        {booking.completedDate ? new Date(booking.completedDate).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Exact Duration</p>
                    <p className="font-semibold text-indigo-600 text-lg">{projectDuration}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Description</p>
                    <p className="text-gray-900">{booking.description}</p>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Payment Breakdown</p>
                    <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Project Amount:</span>
                        <span className="font-semibold text-gray-900">₱{Math.round((totalAmount / 1.02)).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Client Commission (2%):</span>
                        <span className="font-semibold text-gray-600">₱{Math.round(totalAmount - (totalAmount / 1.02)).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-gray-300">
                        <span className="text-sm text-gray-600">Total Client Pays:</span>
                        <span className="font-semibold text-indigo-600">₱{totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Platform Fee (20%):</span>
                        <span className="font-semibold text-red-600">-₱{platformFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-gray-300">
                        <span className="text-sm font-semibold text-gray-900">You Receive:</span>
                        <span className="font-bold text-green-600 text-lg">₱{freelancerAmount.toLocaleString()}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Payment Status: {booking.paymentStatus === "paid" ? "✓ Paid" : "Pending"}
                    </p>
                  </div>
                  
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Contact Information</p>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-600">
                        Email: <span className="font-medium text-gray-900">{booking.contactEmail}</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Phone: <span className="font-medium text-gray-900">{booking.contactPhone}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
            <div className="mt-6">
              <button
                className="w-full px-4 py-3 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                onClick={() => {
                  setDetailsModalOpen(false);
                  setSelectedDetailsBooking(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Modal */}
      {chatModalOpen && selectedChatBooking && allBookings.find(b => b.id === selectedChatBooking) && (
        <ChatModal
          isOpen={chatModalOpen}
          onClose={() => {
            setChatModalOpen(false);
            setSelectedChatBooking(null);
          }}
          booking={allBookings.find(b => b.id === selectedChatBooking)!}
          currentUserEmail={freelancer.email}
          currentUserName={freelancer.name}
          currentUserType="freelancer"
        />
      )}
      
      {/* Password Change Modal */}
      <PasswordChangeModal
        isOpen={passwordChangeModalOpen}
        onClose={() => setPasswordChangeModalOpen(false)}
        userEmail={freelancer.email}
      />

      {/* Withdraw Modal */}
      {withdrawModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Withdrawal</h2>
            <p className="text-sm text-gray-600 mb-6">
              Available Balance: <span className="font-bold text-green-600">₱{availableBalance.toLocaleString()}</span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Withdraw Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₱</span>
                  <input
                    type="text"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none text-lg font-semibold"
                    placeholder="Enter amount"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Withdrawal Method</label>
                <select
                  value={withdrawMethod}
                  onChange={(e) => setWithdrawMethod(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="PayMongo - Bank Transfer">PayMongo - Bank Transfer</option>
                  <option value="PayMongo - GCash">PayMongo - GCash</option>
                  <option value="PayMongo - PayMaya">PayMongo - PayMaya</option>
                </select>
              </div>

              {withdrawMethod === "PayMongo - Bank Transfer" ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Account Name
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                      placeholder="e.g., Juan Dela Cruz"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                      placeholder="e.g., BPI - 1234567890"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                    placeholder="e.g., 09171234567"
                  />
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-blue-900">
                  <strong>Note:</strong> Withdrawal requests are processed within 3-5 business days. You will receive a confirmation email once your request is completed.
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 px-4 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                onClick={() => {
                  setWithdrawModalOpen(false);
                  setWithdrawAmount("");
                  setWithdrawMethod("PayMongo - Bank Transfer");
                  setAccountName("");
                  setAccountNumber("");
                }}
              >
                Cancel
              </button>
              <button
                className="flex-1 px-4 py-3 rounded-lg font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                onClick={handleWithdrawRequest}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}