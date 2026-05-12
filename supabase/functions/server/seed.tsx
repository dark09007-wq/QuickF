// Seed script to populate initial freelancer data
// This can be called from the frontend to initialize the database

import * as kv from "./kv_store.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";

const getSupabaseClient = () => createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

export const seedFreelancers = async () => {
  const freelancers = [
    // Software Development
    {
      id: 1,
      name: "Carlo Santos",
      title: "Full Stack Developer",
      category: "Software Development",
      rating: 4.9,
      reviewCount: 3,
      hourlyRate: "₱3,500-5,000",
      location: "Makati City, Metro Manila",
      email: "carlosantos@gmail.com",
      phone: "+63 917 123-4567",
      experience: "8+ years",
      description: "Experienced full-stack developer specializing in React, Node.js, and cloud-native applications. Expert in modern JavaScript frameworks and agile development.",
      skills: ["JavaScript", "React", "Node.js", "PHP", "MySQL", "Git"],
    },
    {
      id: 2,
      name: "Maria Reyes",
      title: "Senior Software Engineer",
      category: "Software Development",
      rating: 5.0,
      reviewCount: 4,
      hourlyRate: "₱4,000-6,000",
      location: "Quezon City, Metro Manila",
      email: "mariareyes@gmail.com",
      phone: "+63 918 234-5678",
      experience: "10+ years",
      description: "Senior software engineer with a focus on scalable backend systems and microservices architecture. Passionate about clean code and best practices.",
      skills: ["Python", "Java", "PostgreSQL", "Docker", "API Development"],
    },

    // Cloud Services
    {
      id: 5,
      name: "Roberto Garcia",
      title: "AWS Solutions Architect",
      category: "Cloud Services",
      rating: 4.9,
      reviewCount: 3,
      hourlyRate: "₱4,500-7,000",
      location: "Bonifacio Global City, Metro Manila",
      email: "robertogarcia@gmail.com",
      phone: "+63 921 567-8901",
      experience: "9+ years",
      description: "AWS certified solutions architect with expertise in cloud infrastructure design and migration. Strong background in DevOps and automation.",
      skills: ["AWS", "Terraform", "Kubernetes", "CI/CD", "Linux"],
    },
    {
      id: 6,
      name: "Angela Cruz",
      title: "Cloud Infrastructure Engineer",
      category: "Cloud Services",
      rating: 4.8,
      reviewCount: 2,
      hourlyRate: "₱3,800-5,500",
      location: "Pasig City, Metro Manila",
      email: "angelacruz@gmail.com",
      phone: "+63 922 678-9012",
      experience: "7+ years",
      description: "Cloud infrastructure specialist experienced in Azure and GCP platforms. Expert in containerization, microservices, and cloud security.",
      skills: ["Azure", "GCP", "Docker", "Jenkins", "Monitoring"],
    },

    // Cybersecurity
    {
      id: 8,
      name: "Patricia Gomez",
      title: "Security Consultant",
      category: "Cybersecurity",
      rating: 5.0,
      reviewCount: 3,
      hourlyRate: "₱5,000-8,000",
      location: "Makati City, Metro Manila",
      email: "patriciagomez@gmail.com",
      phone: "+63 924 890-1234",
      experience: "11+ years",
      description: "Certified ethical hacker and security consultant specializing in penetration testing and security audits. Expert in compliance and risk management.",
      skills: ["Penetration Testing", "CISSP", "Security Audits", "Compliance", "Risk Assessment"],
    },
    {
      id: 9,
      name: "Rafael Torres",
      title: "Cybersecurity Analyst",
      category: "Cybersecurity",
      rating: 4.8,
      reviewCount: 2,
      hourlyRate: "₱4,000-6,000",
      location: "Quezon City, Metro Manila",
      email: "rafaeltorres@gmail.com",
      phone: "+63 925 901-2345",
      experience: "8+ years",
      description: "Cybersecurity analyst with expertise in threat detection and incident response. Strong knowledge of security frameworks and tools.",
      skills: ["SIEM", "Threat Intelligence", "Incident Response", "Firewalls", "IDS/IPS"],
    },

    // IT Support & Helpdesk
    {
      id: 11,
      name: "Daniel Ocampo",
      title: "IT Support Specialist",
      category: "IT Support & Helpdesk",
      rating: 4.7,
      reviewCount: 2,
      hourlyRate: "₱1,500-2,500",
      location: "Manila City, Metro Manila",
      email: "danielocampo@gmail.com",
      phone: "+63 927 123-4567",
      experience: "5+ years",
      description: "Experienced IT support specialist providing technical assistance for hardware, software, and network issues. Known for quick problem resolution and excellent customer service.",
      skills: ["Windows", "MacOS", "Hardware", "Network Troubleshooting", "Active Directory"],
    },
    {
      id: 12,
      name: "Kristina Valdez",
      title: "Help Desk Manager",
      category: "IT Support & Helpdesk",
      rating: 4.8,
      reviewCount: 2,
      hourlyRate: "₱2,000-3,000",
      location: "Pasay City, Metro Manila",
      email: "kristinavaldez@gmail.com",
      phone: "+63 928 234-5678",
      experience: "7+ years",
      description: "Help desk manager with extensive experience in team leadership and customer support. Expert in ticketing systems and service desk best practices.",
      skills: ["ServiceNow", "ITIL", "Team Management", "Customer Support", "SLA Management"],
    },

    // Database Management
    {
      id: 14,
      name: "Antonio Silva",
      title: "Database Administrator",
      category: "Database Management",
      rating: 4.9,
      reviewCount: 3,
      hourlyRate: "₱4,000-6,500",
      location: "Ortigas, Metro Manila",
      email: "antoniosilva@gmail.com",
      phone: "+63 930 456-7890",
      experience: "10+ years",
      description: "Senior database administrator with expertise in Oracle, SQL Server, and PostgreSQL. Specialized in performance tuning, backup/recovery, and high availability solutions.",
      skills: ["Oracle", "SQL Server", "PostgreSQL", "Performance Tuning", "Backup/Recovery"],
    },
    {
      id: 15,
      name: "Melissa Santos",
      title: "Data Engineer",
      category: "Database Management",
      rating: 4.8,
      reviewCount: 2,
      hourlyRate: "₱3,500-5,500",
      location: "Makati City, Metro Manila",
      email: "melissasantos@gmail.com",
      phone: "+63 931 567-8901",
      experience: "8+ years",
      description: "Data engineer experienced in building data pipelines and ETL processes. Strong background in big data technologies and data warehousing.",
      skills: ["MySQL", "MongoDB", "ETL", "Data Warehousing", "Apache Spark"],
    },
  ];

  const supabase = getSupabaseClient();
  let authAccountsCreated = 0;
  const authErrors: string[] = [];
  const authSuccesses: string[] = [];

  // Save each freelancer to the KV store and create auth accounts
  for (const freelancer of freelancers) {
    // Save freelancer profile
    await kv.set(`freelancer:${freelancer.email}`, freelancer);

    // Save user data for login
    await kv.set(`user:${freelancer.email}`, {
      email: freelancer.email,
      name: freelancer.name,
      userType: 'freelancer',
      phone: freelancer.phone,
      createdAt: new Date().toISOString()
    });

    // Create auth account if it doesn't exist
    try {
      console.log(`[SEED] Creating auth account for ${freelancer.email}...`);
      
      const { data, error } = await supabase.auth.admin.createUser({
        email: freelancer.email,
        password: 'password123', // Default password for seeded accounts
        email_confirm: true,
        user_metadata: { 
          name: freelancer.name, 
          userType: 'freelancer' 
        }
      });

      if (!error) {
        authAccountsCreated++;
        authSuccesses.push(freelancer.email);
        console.log(`[SEED] ✅ Created auth for ${freelancer.email}`);
      } else if (error.message.includes('already been registered')) {
        console.log(`[SEED] ⚠️ Auth account already exists for ${freelancer.email}`);
        authSuccesses.push(`${freelancer.email} (already exists)`);
      } else if (error.message.includes('Database error')) {
        // Supabase auth database error - log but don't fail the entire seed
        console.error(`[SEED] ⚠️ Supabase Auth DB error for ${freelancer.email}:`, error.message);
        console.log(`[SEED] Note: Auth account creation skipped, but user can still be created on first login`);
        authSuccesses.push(`${freelancer.email} (will auto-create on login)`);
      } else {
        console.error(`[SEED] ❌ Error creating auth for ${freelancer.email}:`, error.message);
        authErrors.push(`${freelancer.email}: ${error.message}`);
      }
    } catch (error) {
      console.error(`[SEED] ❌ Exception creating auth for ${freelancer.email}:`, error);
      authErrors.push(`${freelancer.email}: ${String(error)}`);
    }
  }

  console.log(`\n[SEED] ========== SEED RESULTS ==========`);
  console.log(`[SEED] Freelancers saved: ${freelancers.length}`);
  console.log(`[SEED] New auth accounts created: ${authAccountsCreated}`);
  console.log(`[SEED] Total successful auth: ${authSuccesses.length}`);
  console.log(`[SEED] Auth errors: ${authErrors.length}`);
  if (authErrors.length > 0) {
    console.log(`[SEED] Error details:`, authErrors);
  }
  console.log(`[SEED] =====================================\n`);
  
  return { 
    success: true, 
    count: freelancers.length,
    authAccountsCreated,
    authSuccesses,
    authErrors,
    message: `Seeded ${freelancers.length} freelancers with ${authAccountsCreated} new auth accounts`
  };
};