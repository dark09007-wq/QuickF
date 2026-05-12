import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { freelancerApi } from "../../utils/api";
import { mapCategoryToServiceId } from "../../utils/categoryMapper";

export interface Freelancer {
  id: string;
  name: string;
  title: string;
  location: string;
  hourlyRate: string;
  rating: number;
  reviewCount: number;
  experience: string;
  description: string;
  skills: string[];
  avatar: string;
  serviceCategory: string;
  email?: string;
  phone?: string;
  portfolio?: string;
}

interface FreelancerContextType {
  freelancers: Freelancer[];
  addFreelancer: (freelancer: any, accessToken?: string) => Promise<void>;
  getFreelancersByService: (serviceId: string) => Freelancer[];
  refreshFreelancers: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const FreelancerContext = createContext<FreelancerContextType | undefined>(undefined);

// Initial freelancer data
const initialFreelancers: Freelancer[] = [
  // Software Development
  {
    id: "1",
    name: "Carlo Santos",
    title: "Full Stack Developer",
    location: "Makati City, Metro Manila",
    hourlyRate: "₱3,500-5,000",
    rating: 4.9,
    reviewCount: 3,
    experience: "8+ years",
    description:
      "Experienced full-stack developer specializing in React, Node.js, and cloud-native applications. Expert in modern JavaScript frameworks and agile development.",
    skills: ["JavaScript", "React", "Node.js", "PHP", "MySQL", "Git"],
    avatar: "CS",
    serviceCategory: "software-development",
    email: "carlosantos@gmail.com",
  },
  {
    id: "2",
    name: "Maria Reyes",
    title: "Senior Software Engineer",
    location: "Quezon City, Metro Manila",
    hourlyRate: "₱4,000-6,000",
    rating: 5.0,
    reviewCount: 4,
    experience: "10+ years",
    description:
      "Senior software engineer with a focus on scalable backend systems and microservices architecture. Passionate about clean code and best practices.",
    skills: ["Python", "Java", "PostgreSQL", "Docker", "API Development"],
    avatar: "MR",
    serviceCategory: "software-development",
    email: "mariareyes@gmail.com",
  },
  // Cloud Services
  {
    id: "5",
    name: "Roberto Garcia",
    title: "AWS Solutions Architect",
    location: "Bonifacio Global City, Metro Manila",
    hourlyRate: "₱4,500-7,000",
    rating: 4.9,
    reviewCount: 3,
    experience: "9+ years",
    description:
      "AWS certified solutions architect with expertise in cloud infrastructure design and migration. Strong background in DevOps and automation.",
    skills: ["AWS", "Terraform", "Kubernetes", "CI/CD", "Linux"],
    avatar: "RG",
    serviceCategory: "cloud-services",
    email: "robertogarcia@gmail.com",
  },
  {
    id: "6",
    name: "Angela Cruz",
    title: "Cloud Infrastructure Engineer",
    location: "Pasig City, Metro Manila",
    hourlyRate: "₱3,800-5,500",
    rating: 4.8,
    reviewCount: 2,
    experience: "7+ years",
    description:
      "Cloud infrastructure specialist experienced in Azure and GCP platforms. Expert in containerization, microservices, and cloud security.",
    skills: ["Azure", "GCP", "Docker", "Jenkins", "Monitoring"],
    avatar: "AC",
    serviceCategory: "cloud-services",
    email: "angelacruz@gmail.com",
  },
  // Cybersecurity
  {
    id: "8",
    name: "Patricia Gomez",
    title: "Security Consultant",
    location: "Makati City, Metro Manila",
    hourlyRate: "₱5,000-8,000",
    rating: 5.0,
    reviewCount: 3,
    experience: "11+ years",
    description:
      "Certified ethical hacker and security consultant specializing in penetration testing and security audits. Expert in compliance and risk management.",
    skills: ["Penetration Testing", "CISSP", "Security Audits", "Compliance", "Risk Assessment"],
    avatar: "PG",
    serviceCategory: "cybersecurity",
    email: "patriciagomez@gmail.com",
  },
  {
    id: "9",
    name: "Rafael Torres",
    title: "Cybersecurity Analyst",
    location: "Quezon City, Metro Manila",
    hourlyRate: "₱4,000-6,000",
    rating: 4.8,
    reviewCount: 2,
    experience: "8+ years",
    description:
      "Cybersecurity analyst with expertise in threat detection and incident response. Strong knowledge of security frameworks and tools.",
    skills: ["SIEM", "Threat Intelligence", "Incident Response", "Firewalls", "IDS/IPS"],
    avatar: "RT",
    serviceCategory: "cybersecurity",
    email: "rafaeltorres@gmail.com",
  },
  // IT Support & Helpdesk
  {
    id: "11",
    name: "Daniel Ocampo",
    title: "IT Support Specialist",
    location: "Manila City, Metro Manila",
    hourlyRate: "₱1,500-2,500",
    rating: 4.7,
    reviewCount: 2,
    experience: "5+ years",
    description:
      "Experienced IT support specialist providing technical assistance for hardware, software, and network issues. Known for quick problem resolution and excellent customer service.",
    skills: ["Windows", "MacOS", "Hardware", "Network Troubleshooting", "Active Directory"],
    avatar: "DO",
    serviceCategory: "it-support",
    email: "danielocampo@gmail.com",
  },
  {
    id: "12",
    name: "Kristina Valdez",
    title: "Help Desk Manager",
    location: "Pasay City, Metro Manila",
    hourlyRate: "₱2,000-3,000",
    rating: 4.8,
    reviewCount: 2,
    experience: "7+ years",
    description:
      "Help desk manager with extensive experience in team leadership and customer support. Expert in ticketing systems and service desk best practices.",
    skills: ["ServiceNow", "ITIL", "Team Management", "Customer Support", "SLA Management"],
    avatar: "KV",
    serviceCategory: "it-support",
    email: "kristinavaldez@gmail.com",
  },
  // Database Management
  {
    id: "14",
    name: "Antonio Silva",
    title: "Database Administrator",
    location: "Ortigas, Metro Manila",
    hourlyRate: "₱4,000-6,500",
    rating: 4.9,
    reviewCount: 3,
    experience: "10+ years",
    description:
      "Senior database administrator with expertise in Oracle, SQL Server, and PostgreSQL. Specialized in performance tuning, backup/recovery, and high availability solutions.",
    skills: ["Oracle", "SQL Server", "PostgreSQL", "Performance Tuning", "Backup/Recovery"],
    avatar: "AS",
    serviceCategory: "database-management",
    email: "antoniosilva@gmail.com",
  },
  {
    id: "15",
    name: "Melissa Santos",
    title: "Data Engineer",
    location: "Makati City, Metro Manila",
    hourlyRate: "₱3,500-5,500",
    rating: 4.8,
    reviewCount: 2,
    experience: "8+ years",
    description:
      "Data engineer experienced in building data pipelines and ETL processes. Strong background in big data technologies and data warehousing.",
    skills: ["MySQL", "MongoDB", "ETL", "Data Warehousing", "Apache Spark"],
    avatar: "MS",
    serviceCategory: "database-management",
    email: "melissasantos@gmail.com",
  },
];

// Transform backend freelancer data to frontend format
function transformFreelancer(backendFreelancer: any): Freelancer {
  // Generate avatar from name if not provided
  const avatar = backendFreelancer.avatar ||
    backendFreelancer.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);

  // Fix old malformed categories (e.g., "it-support--helpdesk" → "it-support")
  let rawCategory = backendFreelancer.serviceCategory || backendFreelancer.category;

  // Clean up double hyphens and normalize
  if (rawCategory) {
    rawCategory = rawCategory
      .replace(/--/g, '-')           // Fix double hyphens
      .replace(/-helpdesk$/, '')     // Remove -helpdesk suffix
      .replace(/-administration$/, '') // Remove -administration suffix
      .toLowerCase()
      .trim();
  }

  // Map to correct service category
  const serviceCategory = rawCategory ? mapCategoryToServiceId(rawCategory) : 'software-development';

  console.log('[FreelancerContext] Transform:', backendFreelancer.name,
              '| Original:', backendFreelancer.serviceCategory || backendFreelancer.category,
              '| Cleaned:', rawCategory,
              '| Final:', serviceCategory);

  return {
    id: String(backendFreelancer.id),
    name: backendFreelancer.name,
    title: backendFreelancer.title,
    location: backendFreelancer.location,
    hourlyRate: backendFreelancer.hourlyRate,
    rating: backendFreelancer.rating,
    reviewCount: backendFreelancer.reviewCount,
    experience: backendFreelancer.experience,
    description: backendFreelancer.description,
    skills: backendFreelancer.skills,
    avatar,
    serviceCategory,
    email: backendFreelancer.email,
    phone: backendFreelancer.phone,
    portfolio: backendFreelancer.portfolio,
  };
}

export function FreelancerProvider({ children }: { children: ReactNode }) {
  // Start with empty array - ALWAYS load from backend (no cache)
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [lastFetchTime, setLastFetchTime] = useState<number>(Date.now());
  const [realtimeEnabled, setRealtimeEnabled] = useState(false);

  // Realtime subscription for instant updates (no polling needed!)
  useEffect(() => {
    console.log('[FreelancerContext] 🔴 Setting up realtime subscription...');

    // Simulate realtime by refreshing on window focus and visibility
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('[FreelancerContext] 👁️ Tab visible - refreshing data');
        setRefreshTrigger(prev => prev + 1);
      }
    };

    const handleFocus = () => {
      console.log('[FreelancerContext] 🎯 Window focused - refreshing data');
      setRefreshTrigger(prev => prev + 1);
    };

    // Listen for visibility and focus changes
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // Also refresh every 5 seconds for demo purposes (realtime simulation)
    const realtimeInterval = setInterval(() => {
      console.log('[FreelancerContext] 🔄 Realtime check - refreshing');
      setRefreshTrigger(prev => prev + 1);
    }, 5000); // 5 seconds for near-realtime updates

    setRealtimeEnabled(true);

    return () => {
      console.log('[FreelancerContext] 🔌 Cleaning up realtime subscription');
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(realtimeInterval);
    };
  }, []);


  // Load freelancers from Supabase backend - ALWAYS FRESH, NO CACHE
  useEffect(() => {
    const loadFreelancersFromBackend = async (retryCount = 0) => {
      console.log('[FreelancerContext] 🔄 LOADING FRESH DATA FROM SUPABASE (no cache)');
      console.log('[FreelancerContext] Refresh trigger:', refreshTrigger);
      console.log('[FreelancerContext] Realtime enabled:', realtimeEnabled);
      setIsLoading(true);
      setError(null);

      try {
        // ALWAYS fetch from backend - NO local cache or fallback
        const response = await freelancerApi.getAll();

        console.log('[FreelancerContext] 📦 Backend response received');
        console.log('[FreelancerContext] Response type:', Array.isArray(response) ? 'Array' : 'Object');

        // Handle both {freelancers: [...]} and direct array responses
        const backendFreelancersRaw = Array.isArray(response) ? response : response.freelancers;

        if (backendFreelancersRaw && Array.isArray(backendFreelancersRaw)) {
          console.log('[FreelancerContext] ✅ Processing', backendFreelancersRaw.length, 'freelancers from Supabase');

          // Filter and transform backend data
          const backendFreelancers = backendFreelancersRaw
            .filter((f: any) => {
              // Only include active and visible freelancers
              const isActive = !f.status || f.status === 'active';
              const isVisible = f.visible !== false;
              const hasRole = !f.role || f.role === 'freelancer';

              if (!isActive || !isVisible || !hasRole) {
                console.log('[FreelancerContext] ⏭️ Filtering out:', f.email, '- status:', f.status, 'visible:', f.visible, 'role:', f.role);
              }

              return isActive && isVisible && hasRole;
            })
            .map(transformFreelancer);

          // NO MERGE with initial data - use ONLY backend data for true sync
          console.log('[FreelancerContext] ✅ Total active freelancers from Supabase:', backendFreelancers.length);

          // Log category breakdown
          const categoryBreakdown = backendFreelancers.reduce((acc: any, f: Freelancer) => {
            acc[f.serviceCategory] = (acc[f.serviceCategory] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          console.log('[FreelancerContext] 📂 By category:', categoryBreakdown);

          // Set ONLY backend data (true realtime sync)
          setFreelancers(backendFreelancers);
          setLastFetchTime(Date.now());
        } else {
          console.warn('[FreelancerContext] ⚠️ Invalid backend response format:', response);
          // Even on error, keep current state (don't fall back to seed data)
          setError('Invalid response format from backend');
        }
      } catch (error) {
        console.error('[FreelancerContext] ❌ ERROR loading from Supabase:', error);

        // Retry logic for network errors
        if (retryCount < 2) {
          console.log(`[FreelancerContext] 🔄 Retrying... (${retryCount + 1}/2)`);
          setTimeout(() => loadFreelancersFromBackend(retryCount + 1), 2000);
          return;
        }

        setError(error instanceof Error ? error.message : 'Failed to load freelancers');
        console.error('[FreelancerContext] ❌ Max retries reached - keeping current state');
        // Keep current freelancers array (don't overwrite with seed data)
      } finally {
        setIsLoading(false);
      }
    };

    loadFreelancersFromBackend();
  }, [refreshTrigger, realtimeEnabled]); // Refresh when trigger changes

  // Add real-time polling to keep freelancer data up-to-date (every 5 seconds)
  // This ensures totalEarnings and other profile fields stay current
  useEffect(() => {
    if (!realtimeEnabled) return; // Skip if realtime is disabled

    const refreshInterval = setInterval(async () => {
      try {
        console.log('[FreelancerContext] 🔄 Auto-refreshing freelancer data...');
        const response = await freelancerApi.getAll();

        if (Array.isArray(response)) {
          // Only update if data changed to avoid unnecessary re-renders
          if (JSON.stringify(response) !== JSON.stringify(freelancers)) {
            console.log('[FreelancerContext] ✓ Freelancer data updated - changes detected');
            setFreelancers(response);
          }
        }
      } catch (error) {
        // Silently fail - don't show error for background polling
        console.error('[FreelancerContext] Auto-refresh error:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(refreshInterval);
  }, [freelancers, realtimeEnabled]);

  // NO localStorage saving - everything goes to Supabase backend only

  const addFreelancer = async (freelancer: any, accessToken?: string) => {
    console.log('[FreelancerContext] 🆕 Creating new freelancer:', freelancer.email);
    console.log('[FreelancerContext] Using auth token:', !!accessToken);

    try {
      // Save to Supabase backend ONLY - NO localStorage
      const primarySkill = freelancer.category || freelancer.primarySkill || "Software Development";
      const defaultDescription = "Professional IT freelancer with extensive experience in delivering high-quality solutions. Committed to excellence and client satisfaction.";
      const description = freelancer.description || freelancer.bio || defaultDescription;

      // Format hourly rate - backend expects "₱XXXX" format
      let hourlyRate = freelancer.hourlyRate || "500";
      if (typeof hourlyRate === 'number') {
        hourlyRate = `₱${hourlyRate}`;
      } else if (typeof hourlyRate === 'string') {
        const numericRate = hourlyRate.replace(/[^0-9]/g, '');
        hourlyRate = numericRate ? `₱${numericRate}` : "₱500";
      }

      console.log('[FreelancerContext] 📤 Sending to backend:', {
        name: freelancer.name,
        email: freelancer.email,
        category: primarySkill,
        hourlyRate: hourlyRate,
        hasPassword: !!freelancer.password
      });

      // Ensure description is at least 50 characters
      let finalDescription = description.length >= 50 ? description : defaultDescription;
      if (finalDescription.length < 50) {
        finalDescription = defaultDescription;
      }

      // Ensure title is at least 5 characters
      let finalTitle = freelancer.title || primarySkill;
      if (!finalTitle || finalTitle.length < 5) {
        finalTitle = primarySkill || "IT Professional";
      }

      // Ensure skills is a proper array with at least one item
      let finalSkills = Array.isArray(freelancer.skills) && freelancer.skills.length > 0
        ? freelancer.skills
        : [primarySkill || "General IT"];

      const dataToSend: any = {
        name: freelancer.name,
        email: freelancer.email,
        phone: freelancer.phone || "+63 917 000 0000",
        location: freelancer.location || "Philippines",
        title: finalTitle,
        category: primarySkill,
        primarySkill: primarySkill,
        description: finalDescription,
        yearsOfExperience: parseInt(freelancer.experience || freelancer.yearsOfExperience) || 1,
        hourlyRate: hourlyRate,
        bio: freelancer.bio || finalDescription,
        portfolio: freelancer.portfolio || "",
        skills: finalSkills,
      };

      // Include password if provided (for new signups)
      if (freelancer.password) {
        dataToSend.password = freelancer.password;
        console.log('[FreelancerContext] ✅ Password included - backend will handle signup');
      }

      console.log('[FreelancerContext] 📋 Pre-send validation:');
      console.log('  ✓ Title:', dataToSend.title, `(${dataToSend.title?.length} chars)`);
      console.log('  ✓ Category:', dataToSend.category);
      console.log('  ✓ Description:', `${dataToSend.description?.length} chars`);
      console.log('  ✓ Skills:', dataToSend.skills);
      console.log('  ✓ HourlyRate:', dataToSend.hourlyRate);

      const response = await freelancerApi.create(dataToSend, accessToken);

      console.log('[FreelancerContext] ✅ Freelancer created in Supabase:', response);
      console.log('[FreelancerContext] 🔄 Triggering refresh to update Services page...');

      // Trigger refresh to load all freelancers including the new one
      setRefreshTrigger(prev => prev + 1);

    } catch (error) {
      console.error('[FreelancerContext] ❌ ERROR creating freelancer in Supabase:', error);

      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      let userMessage = `Failed to create account:\n\n`;

      // Parse specific validation errors
      if (errorMessage.includes('title') || errorMessage.includes('Title')) {
        userMessage += '⚠️ Professional title is required (at least 5 characters).\n\nExample: "Software Developer", "Web Designer"';
      } else if (errorMessage.includes('description') || errorMessage.includes('Description')) {
        userMessage += '⚠️ Bio/Description must be at least 50 characters.\n\nPlease write more about your skills and experience.';
      } else if (errorMessage.includes('skills') || errorMessage.includes('Skills')) {
        userMessage += '⚠️ At least one skill is required.\n\nPlease select your primary skill.';
      } else if (errorMessage.includes('category') || errorMessage.includes('Category')) {
        userMessage += '⚠️ Service category is required.\n\nPlease select a category.';
      } else if (errorMessage.includes('already exists') || errorMessage.includes('already been registered')) {
        userMessage = '⚠️ Email already registered.\n\nPlease login or use a different email.';
      } else if (errorMessage.includes('Unauthorized') || errorMessage.includes('401')) {
        userMessage += '⚠️ Authentication error.\n\nPlease try signing up again.';
      } else if (errorMessage.includes('network') || errorMessage.includes('fetch') || errorMessage.includes('Failed to fetch')) {
        userMessage = '⚠️ Connection error.\n\nPlease check your internet and try again.';
      } else {
        userMessage += errorMessage;
      }

      alert(userMessage);
      throw error;
    }
  };

  const getFreelancersByService = (serviceId: string): Freelancer[] => {
    console.log('[FreelancerContext] 🔍 Filtering freelancers for service:', serviceId);
    const filtered = freelancers.filter((f) => f.serviceCategory === serviceId);
    console.log('[FreelancerContext] Found', filtered.length, 'freelancers in', serviceId);
    return filtered;
  };

  const refreshFreelancers = async () => {
    console.log('[FreelancerContext] 🔄 Manual refresh requested - loading data...');
    setIsLoading(true);
    setError(null);

    try {
      const response = await freelancerApi.getAll();
      const backendFreelancersRaw = Array.isArray(response) ? response : response.freelancers;

      if (backendFreelancersRaw && Array.isArray(backendFreelancersRaw)) {
        const backendFreelancers = backendFreelancersRaw.map(transformFreelancer);
        const backendEmails = new Set(backendFreelancers.map((f: Freelancer) => f.email));
        const initialNotInBackend = initialFreelancers.filter(f => !backendEmails.has(f.email));
        const allFreelancers = [...backendFreelancers, ...initialNotInBackend];

        console.log('[FreelancerContext] ✅ Refresh complete:', allFreelancers.length, 'freelancers loaded');
        setFreelancers(allFreelancers);
        setLastFetchTime(Date.now());
      }
    } catch (error) {
      console.error('[FreelancerContext] ❌ ERROR during manual refresh:', error);
      setError(error instanceof Error ? error.message : 'Failed to load freelancers');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FreelancerContext.Provider value={{
      freelancers,
      addFreelancer,
      getFreelancersByService,
      refreshFreelancers,
      isLoading,
      error
    }}>
      {children}
    </FreelancerContext.Provider>
  );
}

export function useFreelancers() {
  const context = useContext(FreelancerContext);
  if (context === undefined) {
    // Return safe default values without warning
    return {
      freelancers: [],
      addFreelancer: async (_freelancer: any, _accessToken?: string) => {},
      getFreelancersByService: () => [],
      refreshFreelancers: () => {},
      isLoading: false,
      error: null
    };
  }
  return context;
}