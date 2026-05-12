// Service category mapping utility
// Maps user-friendly category names to URL-safe service IDs

export interface ServiceCategory {
  id: string;
  title: string;
  urlId: string;
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "software-development",
    title: "Software Development",
    urlId: "software-development"
  },
  {
    id: "cloud-services",
    title: "Cloud Services",
    urlId: "cloud-services"
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    urlId: "cybersecurity"
  },
  {
    id: "it-support",
    title: "IT Support & Helpdesk",
    urlId: "it-support"
  },
  {
    id: "database-management",
    title: "Database Management",
    urlId: "database-management"
  },
  {
    id: "network-administration",
    title: "Network Administration",
    urlId: "network-administration"
  },
  {
    id: "devops",
    title: "DevOps",
    urlId: "devops"
  },
  {
    id: "data-analytics",
    title: "Data Analytics",
    urlId: "data-analytics"
  },
];

/**
 * Converts user-friendly category name to URL-safe service category ID
 * @param categoryName - The display name of the category (e.g., "Software Development")
 * @returns URL-safe category ID (e.g., "software-development")
 */
export function mapCategoryToServiceId(categoryName: string): string {
  if (!categoryName) return "software-development";

  const normalized = categoryName.toLowerCase().trim();

  // Direct mapping for common variations
  const mappings: Record<string, string> = {
    "software development": "software-development",
    "cloud services": "cloud-services",
    "cybersecurity": "cybersecurity",
    "it support & helpdesk": "it-support",
    "it support": "it-support",
    "database management": "database-management",
    "network administration": "network-administration",
    "devops": "devops",
    "data analytics": "data-analytics",
  };

  // Check if direct mapping exists
  if (mappings[normalized]) {
    return mappings[normalized];
  }

  // Try fuzzy matching
  if (normalized.includes("software") || normalized.includes("development") || normalized.includes("developer")) {
    return "software-development";
  }
  if (normalized.includes("cloud") || normalized.includes("aws") || normalized.includes("azure")) {
    return "cloud-services";
  }
  if (normalized.includes("security") || normalized.includes("cyber")) {
    return "cybersecurity";
  }
  if (normalized.includes("support") || normalized.includes("helpdesk") || normalized.includes("help desk")) {
    return "it-support";
  }
  if (normalized.includes("database") || normalized.includes("db") || normalized.includes("sql")) {
    return "database-management";
  }
  if (normalized.includes("network") || normalized.includes("cisco")) {
    return "network-administration";
  }
  if (normalized.includes("devops") || normalized.includes("ci/cd") || normalized.includes("docker")) {
    return "devops";
  }
  if (normalized.includes("data") || normalized.includes("analytics") || normalized.includes("bi")) {
    return "data-analytics";
  }

  // Default fallback
  return "software-development";
}

/**
 * Gets the display title for a service category ID
 * @param serviceId - The URL-safe service ID
 * @returns Display-friendly title
 */
export function getServiceTitle(serviceId: string): string {
  const category = serviceCategories.find(c => c.id === serviceId || c.urlId === serviceId);
  return category?.title || "Software Development";
}

/**
 * Checks if a service category ID is valid
 * @param serviceId - The service category ID to validate
 * @returns true if valid, false otherwise
 */
export function isValidServiceCategory(serviceId: string): boolean {
  return serviceCategories.some(c => c.id === serviceId || c.urlId === serviceId);
}
