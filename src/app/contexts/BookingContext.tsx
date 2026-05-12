import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useInvoice } from "./InvoiceContext";
import { useAuth } from "./AuthContext";
import { bookingApi } from "../../utils/api";

export interface Booking {
  id: number;
  freelancerEmail: string;
  freelancerName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  company?: string;
  projectTitle: string;
  description: string;
  startDate: string;
  duration: string;
  budget: string;
  status: "pending" | "accepted" | "completed" | "declined"; // ✅ Added "declined" status
  contactEmail: string;
  contactPhone: string;
  paymentAmount?: number;
  paymentStatus?: "not_requested" | "awaiting_payment" | "paid";
  paymentMethod?: "paymongo";
  acceptedDate?: string;
  completedDate?: string;
  declinedDate?: string; // ✅ Added declinedDate field
}

interface BookingContextType {
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, "id">) => Promise<void>;
  updateBookingStatus: (id: number, status: "pending" | "accepted" | "completed" | "declined") => Promise<void>; // ✅ Added "declined"
  updateBookingPayment: (id: number, paymentAmount: number) => Promise<void>;
  settlePayment: (id: number, paymentMethod: "paymongo") => Promise<void>;
  deleteBooking: (id: number) => void;
  getFreelancerBookings: (freelancerEmail: string) => Booking[];
  getClientBookings: (clientEmail: string) => Booking[];
  acceptBooking: (id: number) => Promise<void>;
  declineBooking: (id: number) => Promise<void>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

// Initial demo bookings data - minimal for startup
const initialBookings: Booking[] = [
  // Just a few recent bookings to show platform activity
  {
    id: 1,
    freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Patricia Lim",
      clientEmail: "patricia@retailcorp.ph",
      clientPhone: "+63 917 123-4567",
      projectTitle: "Inventory Management System",
      description: "Build a web-based inventory management system for retail operations",
      startDate: "2026-03-10",
      duration: "3 months",
      budget: "₱200,000",
      status: "pending",
      contactEmail: "patricia@retailcorp.ph",
      contactPhone: "+63 917 123-4567",
    },
    {
      id: 2,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Ramon Cruz",
      clientEmail: "ramon@logistics.com",
      clientPhone: "+63 917 234-5678",
      projectTitle: "Fleet Management Dashboard",
      description: "Create a real-time dashboard for tracking delivery fleet",
      startDate: "2026-03-08",
      duration: "2 months",
      budget: "₱150,000",
      status: "pending",
      contactEmail: "ramon@logistics.com",
      contactPhone: "+63 917 234-5678",
    },
    {
      id: 3,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Angela Reyes",
      clientEmail: "angela@fintech.ph",
      clientPhone: "+63 917 345-6789",
      projectTitle: "Payment Gateway Integration",
      description: "Integrate multiple payment gateways into existing platform",
      startDate: "2026-02-25",
      duration: "1 month",
      budget: "₱100,000",
      status: "accepted",
      contactEmail: "angela@fintech.ph",
      contactPhone: "+63 917 345-6789",
      acceptedDate: "2026-02-26",
    },
    {
      id: 4,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Miguel Santos",
      clientEmail: "miguel@ecommerce.ph",
      clientPhone: "+63 917 456-7890",
      projectTitle: "E-commerce Platform Upgrade",
      description: "Upgrade React version and modernize frontend architecture",
      startDate: "2026-02-20",
      duration: "6 weeks",
      budget: "₱120,000",
      status: "accepted",
      contactEmail: "miguel@ecommerce.ph",
      contactPhone: "+63 917 456-7890",
      acceptedDate: "2026-02-21",
    },
    {
      id: 5,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Sofia Garcia",
      clientEmail: "sofia@startup.ph",
      clientPhone: "+63 917 567-8901",
      projectTitle: "Social Media Platform",
      description: "Built a social networking platform for professionals",
      startDate: "2025-12-01",
      duration: "4 months",
      budget: "₱300,000",
      status: "completed",
      contactEmail: "sofia@startup.ph",
      contactPhone: "+63 917 567-8901",
      completedDate: "2026-04-01",
    },
    {
      id: 6,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Roberto Tan",
      clientEmail: "roberto@consulting.ph",
      clientPhone: "+63 917 678-9012",
      projectTitle: "Client Portal Development",
      description: "Create secure client portal with document management",
      startDate: "2025-11-15",
      duration: "2 months",
      budget: "₱180,000",
      status: "completed",
      contactEmail: "roberto@consulting.ph",
      contactPhone: "+63 917 678-9012",
      completedDate: "2026-01-15",
    },
    {
      id: 7,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Carmen Dela Cruz",
      clientEmail: "carmen@healthcare.ph",
      clientPhone: "+63 917 789-0123",
      projectTitle: "Appointment Booking System",
      description: "Built online appointment scheduling for medical clinic",
      startDate: "2025-10-20",
      duration: "6 weeks",
      budget: "₱95,000",
      status: "completed",
      contactEmail: "carmen@healthcare.ph",
      contactPhone: "+63 917 789-0123",
      completedDate: "2025-12-01",
    },
    {
      id: 8,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Francis Aquino",
      clientEmail: "francis@restaurant.ph",
      clientPhone: "+63 917 890-1234",
      projectTitle: "Restaurant Management System",
      description: "Developed POS and kitchen management system",
      startDate: "2025-09-10",
      duration: "3 months",
      budget: "₱220,000",
      status: "completed",
      contactEmail: "francis@restaurant.ph",
      contactPhone: "+63 917 890-1234",
      completedDate: "2026-01-10",
    },
    {
      id: 9,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Beatriz Lopez",
      clientEmail: "beatriz@education.ph",
      clientPhone: "+63 917 901-2345",
      projectTitle: "Learning Management Platform",
      description: "Built LMS for online courses and assessments",
      startDate: "2025-08-05",
      duration: "4 months",
      budget: "₱280,000",
      status: "completed",
      contactEmail: "beatriz@education.ph",
      contactPhone: "+63 917 901-2345",
      completedDate: "2026-01-05",
    },
    {
      id: 10,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Daniel Ramos",
      clientEmail: "daniel@realestate.ph",
      clientPhone: "+63 917 012-3456",
      projectTitle: "Property Listing Website",
      description: "Created property search and listing platform",
      startDate: "2025-07-15",
      duration: "2 months",
      budget: "₱160,000",
      status: "completed",
      contactEmail: "daniel@realestate.ph",
      contactPhone: "+63 917 012-3456",
      completedDate: "2025-09-15",
    },
    {
      id: 11,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Elena Santos",
      clientEmail: "elena@travel.ph",
      clientPhone: "+63 917 123-4560",
      projectTitle: "Travel Booking Platform",
      description: "Built flight and hotel booking system",
      startDate: "2025-06-20",
      duration: "5 months",
      budget: "₱350,000",
      status: "completed",
      contactEmail: "elena@travel.ph",
      contactPhone: "+63 917 123-4560",
      completedDate: "2026-01-20",
    },
    {
      id: 12,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Gabriel Torres",
      clientEmail: "gabriel@fitness.ph",
      clientPhone: "+63 917 234-5601",
      projectTitle: "Gym Membership Portal",
      description: "Created member portal with class scheduling",
      startDate: "2025-05-10",
      duration: "6 weeks",
      budget: "₱85,000",
      status: "completed",
      contactEmail: "gabriel@fitness.ph",
      contactPhone: "+63 917 234-5601",
      completedDate: "2025-06-10",
    },
    {
      id: 13,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Isabel Martinez",
      clientEmail: "isabel@fashion.ph",
      clientPhone: "+63 917 345-6012",
      projectTitle: "Fashion E-commerce Site",
      description: "Built online fashion store with AR try-on feature",
      startDate: "2025-04-01",
      duration: "3 months",
      budget: "₱240,000",
      status: "completed",
      contactEmail: "isabel@fashion.ph",
      contactPhone: "+63 917 345-6012",
      completedDate: "2025-07-01",
    },
    {
      id: 14,
      freelancerEmail: "carlosantos@gmail.com",
      freelancerName: "Carlo Santos",
      clientName: "Jose Morales",
      clientEmail: "jose@automotive.ph",
      clientPhone: "+63 917 456-0123",
      projectTitle: "Auto Parts Inventory System",
      description: "Developed inventory tracking for auto parts warehouse",
      startDate: "2025-03-15",
      duration: "2 months",
      budget: "₱170,000",
      status: "completed",
      contactEmail: "jose@automotive.ph",
      contactPhone: "+63 917 456-0123",
      completedDate: "2025-05-15",
    },

    // Maria Reyes - Software Development
    {
      id: 15,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Victor Gonzales",
      clientEmail: "victor@banking.ph",
      clientPhone: "+63 918 111-2222",
      projectTitle: "Banking API Migration",
      description: "Migrate legacy banking APIs to microservices architecture",
      startDate: "2026-03-12",
      duration: "4 months",
      budget: "₱400,000",
      status: "pending",
      contactEmail: "victor@banking.ph",
      contactPhone: "+63 918 111-2222",
    },
    {
      id: 16,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Lorna Pascual",
      clientEmail: "lorna@insurance.ph",
      clientPhone: "+63 918 222-3333",
      projectTitle: "Insurance Claims Processing System",
      description: "Build automated claims processing workflow system",
      startDate: "2026-03-15",
      duration: "3 months",
      budget: "₱320,000",
      status: "pending",
      contactEmail: "lorna@insurance.ph",
      contactPhone: "+63 918 222-3333",
    },
    {
      id: 17,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Ricardo Bautista",
      clientEmail: "ricardo@telecom.ph",
      clientPhone: "+63 918 333-4444",
      projectTitle: "Billing System Optimization",
      description: "Optimize telecom billing system for better performance",
      startDate: "2026-02-28",
      duration: "2 months",
      budget: "₱280,000",
      status: "accepted",
      contactEmail: "ricardo@telecom.ph",
      contactPhone: "+63 918 333-4444",
      acceptedDate: "2026-02-29",
    },
    {
      id: 18,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Theresa Diaz",
      clientEmail: "theresa@energy.ph",
      clientPhone: "+63 918 444-5555",
      projectTitle: "Smart Grid Management Platform",
      description: "Develop IoT-based energy management system",
      startDate: "2026-02-15",
      duration: "5 months",
      budget: "₱450,000",
      status: "accepted",
      contactEmail: "theresa@energy.ph",
      contactPhone: "+63 918 444-5555",
      acceptedDate: "2026-02-16",
    },
    {
      id: 19,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Antonio Rivera",
      clientEmail: "antonio@manufacturing.ph",
      clientPhone: "+63 918 555-6666",
      projectTitle: "Production Planning System",
      description: "Built ERP system for manufacturing operations",
      startDate: "2025-11-01",
      duration: "6 months",
      budget: "₱600,000",
      status: "completed",
      contactEmail: "antonio@manufacturing.ph",
      contactPhone: "+63 918 555-6666",
      completedDate: "2026-05-01",
    },
    {
      id: 20,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Nora Santiago",
      clientEmail: "nora@pharma.ph",
      clientPhone: "+63 918 666-7777",
      projectTitle: "Drug Inventory Tracking",
      description: "Created pharmaceutical inventory management system",
      startDate: "2025-09-15",
      duration: "3 months",
      budget: "₱290,000",
      status: "completed",
      contactEmail: "nora@pharma.ph",
      contactPhone: "+63 918 666-7777",
      completedDate: "2026-01-15",
    },
    {
      id: 21,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Oscar Fernandez",
      clientEmail: "oscar@shipping.ph",
      clientPhone: "+63 918 777-8888",
      projectTitle: "Cargo Tracking System",
      description: "Developed real-time cargo tracking platform",
      startDate: "2025-08-01",
      duration: "4 months",
      budget: "₱380,000",
      status: "completed",
      contactEmail: "oscar@shipping.ph",
      contactPhone: "+63 918 777-8888",
      completedDate: "2026-01-01",
    },
    {
      id: 22,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Paula Mendoza",
      clientEmail: "paula@agriculture.ph",
      clientPhone: "+63 918 888-9999",
      projectTitle: "Farm Management Software",
      description: "Built crop monitoring and yield prediction system",
      startDate: "2025-06-20",
      duration: "3 months",
      budget: "₱250,000",
      status: "completed",
      contactEmail: "paula@agriculture.ph",
      contactPhone: "+63 918 888-9999",
      completedDate: "2025-09-20",
    },
    {
      id: 23,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Quintin Velasco",
      clientEmail: "quintin@mining.ph",
      clientPhone: "+63 918 999-0000",
      projectTitle: "Mining Operations Dashboard",
      description: "Created safety and operations monitoring dashboard",
      startDate: "2025-05-10",
      duration: "4 months",
      budget: "₱420,000",
      status: "completed",
      contactEmail: "quintin@mining.ph",
      contactPhone: "+63 918 999-0000",
      completedDate: "2025-09-10",
    },
    {
      id: 24,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Rosa Castillo",
      clientEmail: "rosa@water.ph",
      clientPhone: "+63 918 000-1111",
      projectTitle: "Water Distribution System",
      description: "Built water management and billing system",
      startDate: "2025-03-25",
      duration: "5 months",
      budget: "₱480,000",
      status: "completed",
      contactEmail: "rosa@water.ph",
      contactPhone: "+63 918 000-1111",
      completedDate: "2025-08-25",
    },
    {
      id: 25,
      freelancerEmail: "maria.reyes@gmail.com",
      freelancerName: "Maria Reyes",
      clientName: "Samuel Cruz",
      clientEmail: "samuel@construction.ph",
      clientPhone: "+63 918 111-0000",
      projectTitle: "Project Management Platform",
      description: "Developed construction project tracking system",
      startDate: "2025-02-10",
      duration: "3 months",
      budget: "₱310,000",
      status: "completed",
      contactEmail: "samuel@construction.ph",
      contactPhone: "+63 918 111-0000",
      completedDate: "2025-05-10",
    },

    // Jose Dela Cruz - Mobile Development
    {
      id: 26,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Maria Torres",
      clientEmail: "maria@tech.ph",
      clientPhone: "+63 917 888-1234",
      projectTitle: "iOS Shopping App",
      description: "Develop native iOS app for online shopping platform",
      startDate: "2026-03-18",
      duration: "2 months",
      budget: "₱120,000",
      status: "pending",
      contactEmail: "maria@tech.ph",
      contactPhone: "+63 917 888-1234",
    },
    {
      id: 27,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Pedro Alvarez",
      clientEmail: "pedro@delivery.ph",
      clientPhone: "+63 919 222-3333",
      projectTitle: "Food Delivery Driver App",
      description: "Create mobile app for delivery drivers with GPS tracking",
      startDate: "2026-03-20",
      duration: "3 months",
      budget: "₱180,000",
      status: "pending",
      contactEmail: "pedro@delivery.ph",
      contactPhone: "+63 919 222-3333",
    },
    {
      id: 28,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Linda Gomez",
      clientEmail: "linda@wellness.ph",
      clientPhone: "+63 919 333-4444",
      projectTitle: "Fitness Tracking App",
      description: "Build fitness and nutrition tracking mobile application",
      startDate: "2026-03-05",
      duration: "6 weeks",
      budget: "₱90,000",
      status: "pending",
      contactEmail: "linda@wellness.ph",
      contactPhone: "+63 919 333-4444",
    },
    {
      id: 29,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Carlos Mendez",
      clientEmail: "carlos@startup.com",
      clientPhone: "+63 917 888-5678",
      projectTitle: "React Native Food Delivery App",
      description: "Build cross-platform food delivery mobile application",
      startDate: "2026-02-12",
      duration: "3 months",
      budget: "₱180,000",
      status: "accepted",
      contactEmail: "carlos@startup.com",
      contactPhone: "+63 917 888-5678",
      acceptedDate: "2026-02-13",
    },
    {
      id: 30,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Nina Reyes",
      clientEmail: "nina@events.ph",
      clientPhone: "+63 919 444-5555",
      projectTitle: "Event Management App",
      description: "Create event planning and ticketing mobile app",
      startDate: "2026-02-20",
      duration: "2 months",
      budget: "₱140,000",
      status: "accepted",
      contactEmail: "nina@events.ph",
      contactPhone: "+63 919 444-5555",
      acceptedDate: "2026-02-21",
    },
    {
      id: 31,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Marco Villanueva",
      clientEmail: "marco@parking.ph",
      clientPhone: "+63 919 555-6666",
      projectTitle: "Smart Parking App",
      description: "Built parking spot finder and payment app",
      startDate: "2025-12-10",
      duration: "2 months",
      budget: "₱130,000",
      status: "completed",
      contactEmail: "marco@parking.ph",
      contactPhone: "+63 919 555-6666",
      completedDate: "2026-02-10",
    },
    {
      id: 32,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Diana Santos",
      clientEmail: "diana@pet.ph",
      clientPhone: "+63 919 666-7777",
      projectTitle: "Pet Care Mobile App",
      description: "Created pet health tracking and vet appointment app",
      startDate: "2025-10-15",
      duration: "6 weeks",
      budget: "₱85,000",
      status: "completed",
      contactEmail: "diana@pet.ph",
      contactPhone: "+63 919 666-7777",
      completedDate: "2025-12-15",
    },
    {
      id: 33,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Ernesto Garcia",
      clientEmail: "ernesto@rideshare.ph",
      clientPhone: "+63 919 777-8888",
      projectTitle: "Ride Sharing Application",
      description: "Developed ride-hailing mobile platform",
      startDate: "2025-08-20",
      duration: "4 months",
      budget: "₱250,000",
      status: "completed",
      contactEmail: "ernesto@rideshare.ph",
      contactPhone: "+63 919 777-8888",
      completedDate: "2026-01-20",
    },
    {
      id: 34,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Felicia Martinez",
      clientEmail: "felicia@language.ph",
      clientPhone: "+63 919 888-9999",
      projectTitle: "Language Learning App",
      description: "Built interactive language learning mobile app",
      startDate: "2025-07-05",
      duration: "3 months",
      budget: "₱170,000",
      status: "completed",
      contactEmail: "felicia@language.ph",
      contactPhone: "+63 919 888-9999",
      completedDate: "2025-10-05",
    },
    {
      id: 35,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "George Ramos",
      clientEmail: "george@news.ph",
      clientPhone: "+63 919 999-0000",
      projectTitle: "News Reader App",
      description: "Created personalized news aggregator app",
      startDate: "2025-05-20",
      duration: "2 months",
      budget: "₱110,000",
      status: "completed",
      contactEmail: "george@news.ph",
      contactPhone: "+63 919 999-0000",
      completedDate: "2025-07-20",
    },
    {
      id: 36,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Hannah Cruz",
      clientEmail: "hannah@grocery.ph",
      clientPhone: "+63 919 000-1111",
      projectTitle: "Grocery Shopping App",
      description: "Built online grocery ordering and delivery app",
      startDate: "2025-04-10",
      duration: "3 months",
      budget: "₱190,000",
      status: "completed",
      contactEmail: "hannah@grocery.ph",
      contactPhone: "+63 919 000-1111",
      completedDate: "2025-07-10",
    },
    {
      id: 37,
      freelancerEmail: "jose.delacruz@gmail.com",
      freelancerName: "Jose Dela Cruz",
      clientName: "Ivan Dela Rosa",
      clientEmail: "ivan@music.ph",
      clientPhone: "+63 919 111-2222",
      projectTitle: "Music Streaming App",
      description: "Developed music streaming mobile application",
      startDate: "2025-02-25",
      duration: "4 months",
      budget: "₱280,000",
      status: "completed",
      contactEmail: "ivan@music.ph",
      contactPhone: "+63 919 111-2222",
      completedDate: "2025-06-25",
    },

    // Roberto Garcia - Cloud Services (AWS Solutions Architect)
    {
      id: 38,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Veronica Santos",
      clientEmail: "veronica@fintech.com",
      clientPhone: "+63 920 111-2222",
      projectTitle: "AWS Infrastructure Migration",
      description: "Migrate on-premise infrastructure to AWS cloud",
      startDate: "2026-03-15",
      duration: "4 months",
      budget: "₱500,000",
      status: "pending",
      contactEmail: "veronica@fintech.com",
      contactPhone: "+63 920 111-2222",
    },
    {
      id: 39,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "William Tan",
      clientEmail: "william@ecommerce.com",
      clientPhone: "+63 920 222-3333",
      projectTitle: "Kubernetes Cluster Setup",
      description: "Design and implement production-ready Kubernetes cluster",
      startDate: "2026-03-10",
      duration: "2 months",
      budget: "₱280,000",
      status: "pending",
      contactEmail: "william@ecommerce.com",
      contactPhone: "+63 920 222-3333",
    },
    {
      id: 40,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Xavier Reyes",
      clientEmail: "xavier@saas.ph",
      clientPhone: "+63 920 333-4444",
      projectTitle: "Multi-Region Cloud Architecture",
      description: "Design high-availability multi-region cloud setup",
      startDate: "2026-02-28",
      duration: "3 months",
      budget: "₱350,000",
      status: "accepted",
      contactEmail: "xavier@saas.ph",
      contactPhone: "+63 920 333-4444",
      acceptedDate: "2026-02-29",
    },
    {
      id: 41,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Yasmin Cruz",
      clientEmail: "yasmin@startup.com",
      clientPhone: "+63 920 444-5555",
      projectTitle: "CI/CD Pipeline Implementation",
      description: "Setup automated CI/CD pipeline with AWS CodePipeline",
      startDate: "2026-02-15",
      duration: "6 weeks",
      budget: "₱180,000",
      status: "accepted",
      contactEmail: "yasmin@startup.com",
      contactPhone: "+63 920 444-5555",
      acceptedDate: "2026-02-16",
    },
    {
      id: 42,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Zachary Lopez",
      clientEmail: "zachary@media.ph",
      clientPhone: "+63 920 555-6666",
      projectTitle: "CDN and Video Streaming Setup",
      description: "Implemented CloudFront CDN for video streaming",
      startDate: "2025-11-20",
      duration: "2 months",
      budget: "₱220,000",
      status: "completed",
      contactEmail: "zachary@media.ph",
      contactPhone: "+63 920 555-6666",
      completedDate: "2026-01-20",
    },
    {
      id: 43,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Amanda Garcia",
      clientEmail: "amanda@retail.ph",
      clientPhone: "+63 920 666-7777",
      projectTitle: "Serverless Architecture Design",
      description: "Built serverless application using AWS Lambda",
      startDate: "2025-10-05",
      duration: "3 months",
      budget: "₱300,000",
      status: "completed",
      contactEmail: "amanda@retail.ph",
      contactPhone: "+63 920 666-7777",
      completedDate: "2026-01-05",
    },
    {
      id: 44,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Brian Mendoza",
      clientEmail: "brian@logistics.com",
      clientPhone: "+63 920 777-8888",
      projectTitle: "Auto-Scaling Infrastructure",
      description: "Configured auto-scaling for traffic spikes",
      startDate: "2025-08-15",
      duration: "6 weeks",
      budget: "₱150,000",
      status: "completed",
      contactEmail: "brian@logistics.com",
      contactPhone: "+63 920 777-8888",
      completedDate: "2025-09-15",
    },
    {
      id: 45,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Catherine Ramos",
      clientEmail: "catherine@healthcare.ph",
      clientPhone: "+63 920 888-9999",
      projectTitle: "HIPAA Compliant Cloud Setup",
      description: "Designed secure healthcare data storage on AWS",
      startDate: "2025-07-01",
      duration: "4 months",
      budget: "₱420,000",
      status: "completed",
      contactEmail: "catherine@healthcare.ph",
      contactPhone: "+63 920 888-9999",
      completedDate: "2025-11-01",
    },
    {
      id: 46,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Dennis Torres",
      clientEmail: "dennis@gaming.ph",
      clientPhone: "+63 920 999-0000",
      projectTitle: "Game Server Infrastructure",
      description: "Built scalable game server infrastructure",
      startDate: "2025-05-20",
      duration: "3 months",
      budget: "₱380,000",
      status: "completed",
      contactEmail: "dennis@gaming.ph",
      contactPhone: "+63 920 999-0000",
      completedDate: "2025-08-20",
    },
    {
      id: 47,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Elaine Bautista",
      clientEmail: "elaine@education.com",
      clientPhone: "+63 920 000-1111",
      projectTitle: "LMS Cloud Migration",
      description: "Migrated learning management system to cloud",
      startDate: "2025-04-10",
      duration: "2 months",
      budget: "₱240,000",
      status: "completed",
      contactEmail: "elaine@education.com",
      contactPhone: "+63 920 000-1111",
      completedDate: "2025-06-10",
    },
    {
      id: 48,
      freelancerEmail: "roberto.garcia@gmail.com",
      freelancerName: "Roberto Garcia",
      clientName: "Frederick Santos",
      clientEmail: "frederick@travel.ph",
      clientPhone: "+63 920 111-0000",
      projectTitle: "Disaster Recovery Plan",
      description: "Implemented backup and disaster recovery solution",
      startDate: "2025-03-05",
      duration: "6 weeks",
      budget: "₱190,000",
      status: "completed",
      contactEmail: "frederick@travel.ph",
      contactPhone: "+63 920 111-0000",
      completedDate: "2025-04-05",
    },

    // Patricia Gomez - Cybersecurity (Security Consultant)
    {
      id: 49,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Gregory Lim",
      clientEmail: "gregory@bank.ph",
      clientPhone: "+63 921 111-2222",
      projectTitle: "Security Audit & Penetration Testing",
      description: "Comprehensive security audit and pen testing for banking app",
      startDate: "2026-03-12",
      duration: "3 months",
      budget: "₱450,000",
      status: "pending",
      contactEmail: "gregory@bank.ph",
      contactPhone: "+63 921 111-2222",
    },
    {
      id: 50,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Helen Pascual",
      clientEmail: "helen@government.ph",
      clientPhone: "+63 921 222-3333",
      projectTitle: "Compliance Framework Implementation",
      description: "Implement ISO 27001 security compliance framework",
      startDate: "2026-03-18",
      duration: "4 months",
      budget: "₱600,000",
      status: "pending",
      contactEmail: "helen@government.ph",
      contactPhone: "+63 921 222-3333",
    },
    {
      id: 51,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Ivan Castro",
      clientEmail: "ivan@telecom.com",
      clientPhone: "+63 921 333-4444",
      projectTitle: "Network Security Enhancement",
      description: "Upgrade network security infrastructure and monitoring",
      startDate: "2026-02-25",
      duration: "2 months",
      budget: "₱320,000",
      status: "accepted",
      contactEmail: "ivan@telecom.com",
      contactPhone: "+63 921 333-4444",
      acceptedDate: "2026-02-26",
    },
    {
      id: 52,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Jessica Flores",
      clientEmail: "jessica@insurance.ph",
      clientPhone: "+63 921 444-5555",
      projectTitle: "Vulnerability Assessment",
      description: "Conduct comprehensive vulnerability assessment",
      startDate: "2026-02-10",
      duration: "6 weeks",
      budget: "₱250,000",
      status: "accepted",
      contactEmail: "jessica@insurance.ph",
      contactPhone: "+63 921 444-5555",
      acceptedDate: "2026-02-11",
    },
    {
      id: 53,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Kevin Diaz",
      clientEmail: "kevin@energy.ph",
      clientPhone: "+63 921 555-6666",
      projectTitle: "SCADA System Security Audit",
      description: "Performed security audit for industrial control systems",
      startDate: "2025-12-01",
      duration: "3 months",
      budget: "₱480,000",
      status: "completed",
      contactEmail: "kevin@energy.ph",
      contactPhone: "+63 921 555-6666",
      completedDate: "2026-03-01",
    },
    {
      id:54,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Laura Morales",
      clientEmail: "laura@hospital.ph",
      clientPhone: "+63 921 666-7777",
      projectTitle: "Healthcare Data Security",
      description: "Implemented HIPAA security measures",
      startDate: "2025-10-15",
      duration: "4 months",
      budget: "₱520,000",
      status: "completed",
      contactEmail: "laura@hospital.ph",
      contactPhone: "+63 921 666-7777",
      completedDate: "2026-02-15",
    },
    {
      id: 55,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Martin Reyes",
      clientEmail: "martin@manufacturing.ph",
      clientPhone: "+63 921 777-8888",
      projectTitle: "Industrial Cybersecurity",
      description: "Secured manufacturing plant OT network",
      startDate: "2025-08-20",
      duration: "3 months",
      budget: "₱400,000",
      status: "completed",
      contactEmail: "martin@manufacturing.ph",
      contactPhone: "+63 921 777-8888",
      completedDate: "2025-11-20",
    },
    {
      id: 56,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Nina Villanueva",
      clientEmail: "nina@ecommerce.com",
      clientPhone: "+63 921 888-9999",
      projectTitle: "PCI DSS Compliance",
      description: "Achieved PCI DSS compliance for payment processing",
      startDate: "2025-07-05",
      duration: "2 months",
      budget: "₱350,000",
      status: "completed",
      contactEmail: "nina@ecommerce.com",
      contactPhone: "+63 921 888-9999",
      completedDate: "2025-09-05",
    },
    {
      id: 57,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Oliver Santos",
      clientEmail: "oliver@logistics.com",
      clientPhone: "+63 921 999-0000",
      projectTitle: "Ransomware Protection",
      description: "Implemented ransomware prevention and recovery",
      startDate: "2025-05-15",
      duration: "6 weeks",
      budget: "₱280,000",
      status: "completed",
      contactEmail: "oliver@logistics.com",
      contactPhone: "+63 921 999-0000",
      completedDate: "2025-06-15",
    },
    {
      id: 58,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Pamela Cruz",
      clientEmail: "pamela@university.ph",
      clientPhone: "+63 921 000-1111",
      projectTitle: "Campus Network Security",
      description: "Secured university network infrastructure",
      startDate: "2025-04-01",
      duration: "3 months",
      budget: "₱380,000",
      status: "completed",
      contactEmail: "pamela@university.ph",
      contactPhone: "+63 921 000-1111",
      completedDate: "2025-07-01",
    },
    {
      id: 59,
      freelancerEmail: "patricia.gomez@gmail.com",
      freelancerName: "Patricia Gomez",
      clientName: "Quincy Garcia",
      clientEmail: "quincy@airline.ph",
      clientPhone: "+63 921 111-0000",
      projectTitle: "Aviation Security Systems",
      description: "Implemented security for aviation booking system",
      startDate: "2025-02-20",
      duration: "4 months",
      budget: "₱550,000",
      status: "completed",
      contactEmail: "quincy@airline.ph",
      contactPhone: "+63 921 111-0000",
      completedDate: "2025-06-20",
    },
  ];

export function BookingProvider({ children }: { children: ReactNode }) {
  const { createInvoice } = useInvoice();
  const { accessToken } = useAuth();

  // Start with empty bookings, will load from backend
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Load bookings from backend on mount
  useEffect(() => {
    const loadBookingsFromBackend = async () => {
      try {
        console.log('[BookingContext] Loading bookings from backend...');
        const response = await bookingApi.getAll();
        console.log('[BookingContext] Backend response:', response);

        // Handle both direct array and {bookings: []} response formats
        const backendBookings = Array.isArray(response) ? response : (response?.bookings || []);

        console.log('[BookingContext] Backend bookings count:', backendBookings.length);

        // Always set bookings from backend (even if empty)
        setBookings(backendBookings);
        console.log('[BookingContext] ✅ Loaded bookings from backend');
      } catch (error) {
        console.error("[BookingContext] Error loading bookings from backend:", error);
        // On error, leave bookings as empty array
      }
    };

    loadBookingsFromBackend();
  }, []);

  // Add real-time polling to keep bookings up-to-date (every 5 seconds)
  useEffect(() => {
    const refreshInterval = setInterval(async () => {
      try {
        const response = await bookingApi.getAll();
        const allBookings = Array.isArray(response) ? response : (response?.bookings || []);

        // Only update if data changed to avoid unnecessary re-renders
        if (JSON.stringify(allBookings) !== JSON.stringify(bookings)) {
          console.log('[BookingContext] 🔄 Bookings auto-refreshed - changes detected');
          setBookings(allBookings);
        }
      } catch (error) {
        // Silently fail - don't show error for background polling
        console.error('[BookingContext] Auto-refresh error:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(refreshInterval);
  }, [bookings]);

  const addBooking = async (booking: Omit<Booking, "id">) => {
    try {
      console.log('[BookingContext] Creating booking in backend...', booking);

      // Save to backend database first
      const response = await bookingApi.create(booking);
      console.log('[BookingContext] Booking created in backend:', response);

      // Refresh bookings from backend to get the updated list
      const allBookingsResponse = await bookingApi.getAll();
      const allBookings = Array.isArray(allBookingsResponse)
        ? allBookingsResponse
        : (allBookingsResponse?.bookings || []);

      console.log('[BookingContext] ✅ Refreshed bookings, total:', allBookings.length);
      setBookings(allBookings);
    } catch (error) {
      console.error('[BookingContext] ❌ Error creating booking:', error);

      // NO localStorage fallback - show error to user
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Failed to create booking: ${errorMessage}\n\nPlease check your internet connection and try again.`);
      throw error;
    }
  };

  const updateBookingStatus = async (id: number, status: "pending" | "accepted" | "completed" | "declined") => {
    try {
      console.log('[BookingContext] 🔄 Updating booking status in Supabase:', { id, status });
      console.log('[BookingContext] Using access token:', accessToken ? 'Yes' : 'No');

      // Update in backend first
      await bookingApi.updateStatus(id, status, accessToken || undefined);
      console.log('[BookingContext] ✅ Status updated in Supabase');

      // Then update local state
      setBookings((prev) =>
        prev.map((booking) => {
          if (booking.id === id) {
            const updates: Partial<Booking> = { status };

            // Add acceptedDate when status changes to accepted
            if (status === "accepted") {
              updates.acceptedDate = new Date().toISOString().split("T")[0];

              // Create invoice automatically when booking is accepted
              const dueDate = new Date();
              dueDate.setDate(dueDate.getDate() + 7); // 7 days payment term

              const budgetAmount = parseFloat(booking.budget.replace(/[^0-9.]/g, '')) || 0;
              const platformFee = budgetAmount * 0.05; // 5% platform fee
              const totalAmount = budgetAmount + platformFee;

              createInvoice({
                bookingId: id,
                clientEmail: booking.clientEmail,
                clientName: booking.clientName,
                freelancerEmail: booking.freelancerEmail,
                freelancerName: booking.freelancerName,
                projectTitle: booking.projectTitle,
                description: booking.description,
                amount: budgetAmount,
                platformFee: platformFee,
                totalAmount: totalAmount,
                status: "pending",
                dueDate: dueDate.toISOString(),
              });

              console.log(`[BookingContext] Invoice created for booking ${id}`);
            // Add declinedDate when status changes to declined
            } else if (status === "declined") {
              updates.declinedDate = new Date().toISOString().split("T")[0];
              console.log('[BookingContext] 📅 Booking declined on:', updates.declinedDate);
            }

            // Add completedDate when status changes to completed
            if (status === "completed") {
              updates.completedDate = new Date().toISOString().split("T")[0];
            }

            return { ...booking, ...updates };
          }
          return booking;
        })
      );

      // Refresh from backend to ensure consistency
      const allBookingsResponse = await bookingApi.getAll();
      const allBookings = Array.isArray(allBookingsResponse)
        ? allBookingsResponse
        : (allBookingsResponse?.bookings || []);
      setBookings(allBookings);
      console.log('[BookingContext] ✅ Bookings refreshed after status update');
    } catch (error) {
      console.error('[BookingContext] ❌ Error updating status:', error);
      // Rethrow the error so the caller can handle it
      throw error;
    }
  };

  const updateBookingPayment = async (id: number, paymentAmount: number) => {
    try {
      console.log('[BookingContext] 💰 Freelancer requesting payment');
      console.log('[BookingContext] Booking ID:', id);
      console.log('[BookingContext] Payment Amount:', paymentAmount);
      console.log('[BookingContext] ⚠️ IMPORTANT: Setting paymentStatus to "awaiting_payment" - NOT "paid"');
      console.log('[BookingContext] Client must manually click "Pay via PayMongo" button to settle');

      // Update in backend first - ONLY set to awaiting_payment, NOT paid
      await bookingApi.updatePayment(id, { paymentAmount, paymentStatus: "awaiting_payment" }, accessToken || undefined);
      console.log('[BookingContext] ✅ Payment request sent to backend with status: awaiting_payment');
      console.log('[BookingContext] ✅ Payment is NOT settled - client action required');

      // Then update local state
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === id ? { ...booking, paymentAmount, paymentStatus: "awaiting_payment" } : booking
        )
      );

      // Refresh from backend
      const allBookingsResponse = await bookingApi.getAll();
      const allBookings = Array.isArray(allBookingsResponse)
        ? allBookingsResponse
        : (allBookingsResponse?.bookings || []);

      // Verify the booking was updated correctly
      const updatedBooking = allBookings.find((b: any) => b.id === id);
      console.log('[BookingContext] ✅ Bookings refreshed after payment update');
      console.log('[BookingContext] Updated booking payment status:', updatedBooking?.paymentStatus);
      console.log('[BookingContext] Updated booking payment amount:', updatedBooking?.paymentAmount);

      setBookings(allBookings);
    } catch (error) {
      console.error('[BookingContext] ❌ Error updating payment:', error);
      throw error;
    }
  };

  const settlePayment = async (id: number, paymentMethod: "paymongo") => {
    try {
      console.log('[BookingContext] 💳 Settling payment in Supabase:', { id, paymentMethod });

      // Update in backend first
      await bookingApi.updatePayment(id, { paymentMethod, paymentStatus: "paid" }, accessToken || undefined);
      console.log('[BookingContext] ✅ Payment settled in Supabase');

      // Then update local state
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === id ? { ...booking, paymentMethod, paymentStatus: "paid" } : booking
        )
      );

      // Refresh from backend
      const allBookingsResponse = await bookingApi.getAll();
      const allBookings = Array.isArray(allBookingsResponse)
        ? allBookingsResponse
        : (allBookingsResponse?.bookings || []);
      setBookings(allBookings);
      console.log('[BookingContext] ✅ Bookings refreshed after payment settlement');
    } catch (error) {
      console.error('[BookingContext] ❌ Error settling payment:', error);
      throw error;
    }
  };

  const deleteBooking = async (id: number) => {
    // TODO: Implement backend DELETE endpoint for bookings
    // For now, only update local state
    console.warn('[BookingContext] ⚠️ deleteBooking: Backend endpoint not implemented, local-only operation');
    setBookings((prev) => prev.filter((booking) => booking.id !== id));
  };

  const getFreelancerBookings = (freelancerEmail: string) => {
    if (!freelancerEmail) return [];
    console.log("getFreelancerBookings called with email:", freelancerEmail);
    console.log("All bookings:", bookings.length);
    console.log("Sample booking emails:", bookings.slice(0, 5).map(b => b.freelancerEmail));
    
    const filtered = bookings.filter((b) => b.freelancerEmail && b.freelancerEmail.toLowerCase() === freelancerEmail.toLowerCase());
    console.log("Filtered bookings found:", filtered.length);
    
    return filtered;
  };

  const getClientBookings = (clientEmail: string) => {
    if (!clientEmail) return [];
    console.log("getClientBookings called with email:", clientEmail);
    
    const filtered = bookings.filter((b) => b.clientEmail && b.clientEmail.toLowerCase() === clientEmail.toLowerCase());
    console.log("Client bookings found:", filtered.length);
    
    return filtered;
  };

  const acceptBooking = async (id: number) => {
    await updateBookingStatus(id, "accepted");
  };

  const declineBooking = async (id: number) => {
    await updateBookingStatus(id, "completed");
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
        updateBookingStatus,
        updateBookingPayment,
        settlePayment,
        deleteBooking,
        getFreelancerBookings,
        getClientBookings,
        acceptBooking,
        declineBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (context === undefined) {
    // Return safe default values without warning
    return {
      bookings: [],
      addBooking: async () => {},
      updateBooking: () => {},
      getBookingById: () => null,
      getBookingsByClient: () => [],
      getBookingsByFreelancer: () => []
    };
  }
  return context;
}