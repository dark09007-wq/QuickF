import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useBookings } from "../contexts/BookingContext";
import { useTransactions } from "../contexts/TransactionContext";
import { useChat } from "../contexts/ChatContext";
import { freelancerApi } from "../../utils/api";
import { Link } from "react-router";
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  CreditCard,
  MessageCircle,
  Lock,
  XCircle,
} from "lucide-react";
import { ChatModal } from "./ChatModal";
import { PasswordChangeModal } from "./PasswordChangeModal";
import { Avatar } from "./Avatar";
import { DashboardSkeleton, TableSkeleton } from "./LoadingSkeleton";

export function ClientDashboard() {
  const { user, isSessionLoading } = useAuth();
  const { getClientBookings, settlePayment, updateBookingPayment } = useBookings();
  const { addTransaction } = useTransactions();
  const { getUnreadCount } = useChat();
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "accepted" | "completed" | "declined">("all");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<number | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [selectedChatBooking, setSelectedChatBooking] = useState<number | null>(null);
  const [passwordChangeModalOpen, setPasswordChangeModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentFormAmount, setPaymentFormAmount] = useState("");
  const [paymentFormContact, setPaymentFormContact] = useState("");

  // Simulate initial data loading
  useEffect(() => {
    if (!isSessionLoading) {
      // Small delay to show loading state
      const timer = setTimeout(() => setIsLoading(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isSessionLoading]);

  // Get bookings for this client
  const allBookings = getClientBookings(user?.email || "");
  
  const filteredBookings = activeTab === "all" 
    ? allBookings 
    : allBookings.filter((b) => b.status === activeTab);

  const pendingCount = allBookings.filter((b) => b.status === "pending").length;
  const acceptedCount = allBookings.filter((b) => b.status === "accepted").length;
  const completedCount = allBookings.filter((b) => b.status === "completed").length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "declined":
        return "bg-red-100 text-red-800"; // ✅ Added declined status
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "accepted":
        return <AlertCircle className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "declined":
        return <XCircle className="w-4 h-4" />; // ✅ Added declined icon
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const handlePayment = async (bookingId: number) => {
    if (!bookingId) {
      alert("Invalid booking");
      return;
    }

    const booking = allBookings.find(b => b.id === bookingId);
    if (!booking) {
      alert("Error: Booking not found");
      return;
    }

    // Validate form inputs
    const amount = parseInt(paymentFormAmount);
    if (!paymentFormAmount || isNaN(amount) || amount <= 0) {
      alert("⚠️ Please enter a valid payment amount");
      return;
    }

    if (!paymentFormContact || paymentFormContact.trim().length < 10) {
      alert("⚠️ Please enter a valid contact number");
      return;
    }

    setPaymentLoading(true);

    try {
      console.log('[ClientDashboard] 💳 Starting PayMongo payment process');
      console.log('[ClientDashboard] Booking ID:', bookingId);
      console.log('[ClientDashboard] Payment Amount:', amount);
      console.log('[ClientDashboard] Contact Number:', paymentFormContact);
      console.log('[ClientDashboard] ⚠️ Payment Status BEFORE: awaiting_payment');

      // Simulate creating PayMongo checkout session
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('[ClientDashboard] ✓ PayMongo payment session created');

      // Simulate PayMongo payment processing
      console.log('[ClientDashboard] 🔄 Processing PayMongo payment...');
      console.log('[ClientDashboard] Contact:', paymentFormContact);
      await new Promise(resolve => setTimeout(resolve, 2000));

      console.log('[ClientDashboard] ✅ PayMongo payment successful!');
      console.log('[ClientDashboard] NOW settling payment in backend...');

      // Update booking with actual payment amount if different from requested
      if (amount !== booking.paymentAmount) {
        await updateBookingPayment(bookingId, amount);
        console.log('[ClientDashboard] ✓ Updated booking with actual payment amount:', amount);
      }

      // Settle the payment in backend - THIS IS WHERE PAYMENT ACTUALLY HAPPENS
      await settlePayment(bookingId, "paymongo");
      console.log('[ClientDashboard] ✅ Payment settled in backend');
      console.log('[ClientDashboard] ⚠️ Payment Status AFTER: paid');

      // Calculate freelancer's earnings with 5% platform fee ONLY
      const clientPayment = amount; // Total client pays (from form input)
      const platformFee = Math.round(clientPayment * 0.05); // 5% platform fee
      const freelancerEarnings = clientPayment - platformFee; // Freelancer gets 95%

      console.log('[ClientDashboard] Payment breakdown:', {
        clientPayment,
        platformFee,
        freelancerEarnings,
        freelancerPercentage: '95%'
      });

      // Create transaction for freelancer's actual earnings
      await addTransaction({
        projectName: booking.projectTitle,
        clientName: booking.clientName,
        clientEmail: user?.email || "",
        bookingId: booking.id,
        amount: freelancerEarnings, // ✅ Freelancer's amount after platform fee
        date: new Date().toISOString().split("T")[0],
        status: "completed", // ✅ Changed from "paid" to "completed" (valid Transaction status)
        type: "payment",
        paymentMethod: "paymongo",
        freelancerEmail: booking.freelancerEmail,
      });
      console.log('[ClientDashboard] ✅ Freelancer transaction created with status "completed" and earnings: ₱' + freelancerEarnings.toLocaleString());

      // Update freelancer's total earnings
      try {
        const freelancerProfile = await freelancerApi.getByEmail(booking.freelancerEmail);
        const currentEarnings = freelancerProfile.totalEarnings || 0;
        const newTotalEarnings = currentEarnings + freelancerEarnings;

        await freelancerApi.update(booking.freelancerEmail, {
          totalEarnings: newTotalEarnings
        });

        console.log('[ClientDashboard] ✅ Freelancer total earnings updated:');
        console.log(`  Previous: ₱${currentEarnings.toLocaleString()}`);
        console.log(`  Added: ₱${freelancerEarnings.toLocaleString()}`);
        console.log(`  New Total: ₱${newTotalEarnings.toLocaleString()}`);
      } catch (error) {
        console.error('[ClientDashboard] ⚠️ Failed to update freelancer earnings:', error);
        // Don't fail the whole payment if earnings update fails
      }

      alert(
        `✅ Payment Successful!\n\n` +
        `Project: ${booking.projectTitle}\n` +
        `Freelancer: ${booking.freelancerName}\n\n` +
        `💳 Payment Details:\n` +
        `Amount Paid: ₱${clientPayment.toLocaleString()}\n` +
        `Payment Method: PayMongo\n` +
        `Contact: ${paymentFormContact}\n\n` +
        `💰 Freelancer Receives: ₱${freelancerEarnings.toLocaleString()}\n` +
        `Platform Fee (5%): ₱${platformFee.toLocaleString()}\n\n` +
        `✅ Payment completed! Receipt will be sent to your contact number.\n` +
        `The freelancer has been notified.`
      );

      // Reset modal state and clear form
      setPaymentModalOpen(false);
      setSelectedBooking(null);
      setPaymentFormAmount("");
      setPaymentFormContact("");
    } catch (error) {
      console.error('[ClientDashboard] ❌ Payment error:', error);
      alert(
        `❌ Payment Failed\n\n` +
        `The payment could not be processed. Please try again.\n\n` +
        `If the issue persists, contact support.`
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // Show loading skeleton while session is loading or data is being fetched
  if (isSessionLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
            <Avatar
              src={undefined}
              alt={user?.name || "Client"}
              fallback={user?.name || "Client"}
              size="xl"
              className="w-16 h-16 sm:w-20 sm:h-20"
            />
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.name || "Client"}!
              </h1>
              <p className="text-gray-600">Manage your projects and bookings</p>
            </div>
          </div>

          {/* Client Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t">
            <div className="flex items-center gap-3 min-w-0">
              <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <span className="text-sm sm:text-base text-gray-700 truncate">{user?.email || "N/A"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <span className="text-sm sm:text-base text-gray-700">{user?.phone || "N/A"}</span>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <span className="text-sm sm:text-base text-gray-700">Client Account</span>
            </div>
          </div>
        </div>

        {/* Account Security Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Account Security</h3>
              <p className="text-sm text-gray-600">Manage your password and account settings</p>
            </div>
            <button
              onClick={() => setPasswordChangeModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors text-sm sm:text-base"
            >
              <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Change Password</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6">
          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="bg-yellow-100 p-2 sm:p-3 rounded-lg">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{pendingCount}</h3>
            <p className="text-xs sm:text-sm text-gray-600">Pending Requests</p>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="bg-blue-100 p-2 sm:p-3 rounded-lg">
                <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{acceptedCount}</h3>
            <p className="text-xs sm:text-sm text-gray-600">Active Projects</p>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="bg-green-100 p-2 sm:p-3 rounded-lg">
                <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{completedCount}</h3>
            <p className="text-xs sm:text-sm text-gray-600">Completed Projects</p>
          </div>
        </div>

        {/* Bookings Section */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 sm:p-6 border-b">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Your Bookings</h2>

            {/* Tabs */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All ({allBookings.length})
              </button>
              <button
                onClick={() => setActiveTab("pending")}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === "pending"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setActiveTab("accepted")}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === "accepted"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Active ({acceptedCount})
              </button>
              <button
                onClick={() => setActiveTab("completed")}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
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
          <div className="p-4 sm:p-6">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                  No bookings found
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 px-4">
                  {activeTab === "all"
                    ? "You haven't booked any freelancers yet."
                    : `You don't have any ${activeTab} bookings.`}
                </p>
                <Link
                  to="/services"
                  className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors text-sm sm:text-base"
                >
                  Browse Freelancers
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="border border-gray-200 rounded-lg p-4 sm:p-6 hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col sm:flex-row items-start justify-between mb-4 gap-3">
                      <div className="flex-1 w-full min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-900 break-words">
                            {booking.projectTitle}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium self-start ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            {getStatusIcon(booking.status)}
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base text-gray-600 mb-3">{booking.description}</p>

                        <div className="flex items-center gap-2 text-xs sm:text-sm text-indigo-600 mb-3">
                          <User className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                          <span className="font-medium truncate">
                            Freelancer:
                            <Link
                              to={`/freelancer/${booking.freelancerEmail.split('@')[0]}`}
                              className="ml-1 hover:underline"
                            >
                              {booking.freelancerName}
                            </Link>
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedChatBooking(booking.id);
                          setChatModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium text-gray-700"
                      >
                        <MessageCircle className="w-4 h-4 text-gray-400" />
                        <span>{getUnreadCount(booking.id) > 0 ? `Chat (${getUnreadCount(booking.id)})` : "Chat"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t">
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                        <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                        <span className="truncate">Start: {new Date(booking.startDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                        <span className="truncate">Duration: {booking.duration}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                        <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                        <span className="font-semibold truncate">{booking.budget}</span>
                      </div>
                    </div>

                    {booking.status === "pending" && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          ⏳ Waiting for freelancer to accept your request
                        </p>
                      </div>
                    )}
                    
                    {booking.status === "accepted" && (
                      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                          🚀 Project is active! The freelancer is working on it.
                        </p>
                      </div>
                    )}
                    
                    {booking.status === "declined" && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-800">
                          ❌ Booking Declined
                        </p>
                        <p className="text-xs text-red-700 mt-1">
                          The freelancer is not available for this project. Please try booking another freelancer.
                        </p>
                      </div>
                    )}

                    {booking.status === "completed" && (
                      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800">
                          ✅ Project completed successfully!
                        </p>

                        {/* 🔍 DEBUG INFO - Shows actual database values */}
                        <div className="mt-3 p-3 bg-blue-50 border-2 border-blue-400 rounded-lg text-xs font-mono">
                          <div className="font-bold text-blue-900 mb-2">🔍 DEBUG INFO (Database Values):</div>
                          <div className="space-y-1 text-gray-800">
                            <div>Payment Status: <span className="font-bold text-red-600 bg-red-100 px-2 py-1 rounded">{booking.paymentStatus || 'undefined'}</span></div>
                            <div>Payment Amount: <span className="font-bold bg-gray-100 px-2 py-1 rounded">{booking.paymentAmount || 'undefined'}</span></div>
                            <div>Payment Method: <span className="font-bold bg-gray-100 px-2 py-1 rounded">{booking.paymentMethod || 'undefined'}</span></div>
                            <div>Booking Status: <span className="font-bold bg-gray-100 px-2 py-1 rounded">{booking.status}</span></div>
                          </div>
                        </div>

                        {booking.paymentAmount && booking.paymentStatus === "awaiting_payment" && (
                          <div className="mt-3 pt-3 border-t border-green-300">
                            <div className="mb-2 p-3 bg-yellow-50 border-2 border-yellow-400 rounded-lg">
                              <p className="text-sm font-bold text-yellow-900">⚠️ PAYMENT REQUESTED</p>
                              <p className="text-xs text-yellow-800 mt-1">
                                The freelancer has completed the project and requested payment.
                              </p>
                              <p className="text-xs font-semibold text-red-700 mt-2">
                                ⚠️ Payment NOT settled yet. You must manually click the button below to pay.
                              </p>
                            </div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-gray-900">Payment Due:</span>
                              <span className="text-lg font-bold text-indigo-600">₱{booking.paymentAmount.toLocaleString()}</span>
                            </div>
                            <button
                              onClick={() => {
                                console.log('[ClientDashboard] Opening payment modal for booking:', booking.id);
                                console.log('[ClientDashboard] Payment status:', booking.paymentStatus);
                                console.log('[ClientDashboard] Payment amount:', booking.paymentAmount);
                                setSelectedBooking(booking.id);
                                setPaymentModalOpen(true);
                              }}
                              className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                            >
                              <CreditCard className="w-4 h-4" />
                              Settle Payment via PayMongo
                            </button>
                          </div>
                        )}
                        {booking.paymentStatus === "paid" && (
                          <div className="mt-3 pt-3 border-t border-green-300">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold text-gray-900">Payment Status:</span>
                              <span className="text-sm font-semibold text-green-700">✓ Paid - {booking.paymentAmount ? `₱${booking.paymentAmount.toLocaleString()}` : "N/A"}</span>
                            </div>
                            {booking.paymentMethod && (
                              <div className="mt-2 text-xs text-gray-600">
                                Payment Method: PayMongo
                              </div>
                            )}
                          </div>
                        )}
                        {!booking.paymentAmount && (!booking.paymentStatus || booking.paymentStatus === "not_requested") && (
                          <div className="mt-3 pt-3 border-t border-green-300">
                            <p className="text-xs text-gray-600">
                              ℹ️ No payment request yet from the freelancer
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Modal */}
        {paymentModalOpen && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Settle Payment</h3>
              {selectedBooking && allBookings.find(b => b.id === selectedBooking) && (() => {
                const booking = allBookings.find(b => b.id === selectedBooking)!;
                const totalAmount = booking.paymentAmount || 0;
                const platformFee = Math.round(totalAmount * 0.05); // 5% platform fee
                const freelancerReceives = totalAmount - platformFee;

                // Initialize form with booking amount if not set
                if (!paymentFormAmount) {
                  setPaymentFormAmount(totalAmount.toString());
                }

                return (
                  <div className="mb-6">
                    <p className="text-sm text-gray-600 mb-3">
                      Project: <span className="font-semibold text-gray-900">{booking.projectTitle}</span>
                    </p>
                    <p className="text-xs text-gray-500 mb-4">
                      Freelancer: <span className="font-semibold">{booking.freelancerName}</span>
                    </p>

                    {/* Payment Form Fields */}
                    <div className="space-y-4 mb-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Payment Amount <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₱</span>
                          <input
                            type="text"
                            value={paymentFormAmount}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9]/g, '');
                              setPaymentFormAmount(value);
                            }}
                            className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none text-lg font-semibold"
                            placeholder="0"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Suggested: ₱{totalAmount.toLocaleString()} (Freelancer gets ₱{freelancerReceives.toLocaleString()} after 5% platform fee)
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Contact Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          value={paymentFormContact}
                          onChange={(e) => setPaymentFormContact(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none"
                          placeholder="+63 912 345 6789"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          For payment confirmation and receipts
                        </p>
                      </div>
                    </div>

                    {/* Payment Summary */}
                    {paymentFormAmount && parseInt(paymentFormAmount) > 0 && (
                      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">Payment Amount:</span>
                          <span className="font-semibold text-gray-900">₱{parseInt(paymentFormAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">Platform Fee (5%):</span>
                          <span className="font-semibold text-gray-900">₱{Math.round(parseInt(paymentFormAmount) * 0.05).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-indigo-300">
                          <span className="text-sm font-bold text-gray-700">Freelancer Receives:</span>
                          <span className="text-lg font-bold text-indigo-600">₱{(parseInt(paymentFormAmount) - Math.round(parseInt(paymentFormAmount) * 0.05)).toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="mb-6 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg border-2 border-indigo-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg">PayMongo Payment Gateway</h4>
                    <p className="text-sm text-gray-600">Secure payment processing</p>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-gray-700 mb-4">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Supports Credit/Debit Cards, GCash, Maya, and more</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Bank-level security and encryption</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Instant payment confirmation</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setPaymentModalOpen(false);
                    setSelectedBooking(null);
                  }}
                  className="flex-1 px-4 py-3 rounded-lg font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                  disabled={paymentLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handlePayment(selectedBooking!)}
                  disabled={paymentLoading || !paymentFormAmount || !paymentFormContact || parseInt(paymentFormAmount) <= 0}
                  className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                    paymentLoading || !paymentFormAmount || !paymentFormContact || parseInt(paymentFormAmount) <= 0
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {paymentLoading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Pay with PayMongo
                    </>
                  )}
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
            currentUserEmail={user?.email || ""}
            currentUserName={user?.name || "Client"}
            currentUserType="client"
          />
        )}

        {/* Password Change Modal */}
        <PasswordChangeModal
          isOpen={passwordChangeModalOpen}
          onClose={() => setPasswordChangeModalOpen(false)}
          userEmail={user?.email || ""}
        />
      </div>
    </div>
  );
}