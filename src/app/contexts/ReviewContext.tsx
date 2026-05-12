import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { reviewApi } from "../../utils/api";

export interface Review {
  id?: number;
  freelancerEmail: string;
  clientName: string;
  clientEmail: string;
  rating: number;
  projectName: string;
  comment: string;
  createdAt?: string;
}

interface ReviewContextType {
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "createdAt">) => Promise<void>;
  getReviewsByFreelancer: (freelancerEmail: string) => Review[];
  getAverageRating: (freelancerEmail: string) => number;
  getReviewCount: (freelancerEmail: string) => number;
  refreshReviews: () => Promise<void>;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load reviews from backend on mount
  useEffect(() => {
    const loadReviews = async () => {
      try {
        // Note: We'll need to add a getAll endpoint in the backend
        // For now, we'll just initialize with empty array
        setReviews([]);
      } catch (error) {
        console.error("Error loading reviews:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadReviews();
  }, []);

  const addReview = useCallback(async (review: Omit<Review, "id" | "createdAt">) => {
    try {
      const newReview = {
        ...review,
        createdAt: new Date().toISOString(),
      };

      // Save to backend
      const savedReview = await reviewApi.create(newReview);
      
      // Add to local state
      setReviews(prev => [...prev, savedReview]);
      
      console.log("Review added successfully:", savedReview);
    } catch (error) {
      console.error("Error adding review:", error);
      throw error;
    }
  }, []);

  const getReviewsByFreelancer = useCallback((freelancerEmail: string): Review[] => {
    return reviews.filter(r => r.freelancerEmail === freelancerEmail);
  }, [reviews]);

  const getAverageRating = useCallback((freelancerEmail: string): number => {
    const freelancerReviews = reviews.filter(r => r.freelancerEmail === freelancerEmail);
    if (freelancerReviews.length === 0) return 0;
    
    const sum = freelancerReviews.reduce((acc, review) => acc + review.rating, 0);
    return Math.round((sum / freelancerReviews.length) * 10) / 10; // Round to 1 decimal
  }, [reviews]);

  const getReviewCount = useCallback((freelancerEmail: string): number => {
    return reviews.filter(r => r.freelancerEmail === freelancerEmail).length;
  }, [reviews]);

  const refreshReviews = useCallback(async () => {
    try {
      // Note: We'll need to add a getAll endpoint in the backend
      // For now, we'll just initialize with empty array
      setReviews([]);
    } catch (error) {
      console.error("Error refreshing reviews:", error);
    }
  }, []);

  return (
    <ReviewContext.Provider
      value={{
        reviews,
        addReview,
        getReviewsByFreelancer,
        getAverageRating,
        getReviewCount,
        refreshReviews,
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewContext);
  if (context === undefined) {
    return {
      reviews: [],
      addReview: async () => {},
      getReviewsByFreelancer: () => [],
      getAverageRating: () => 0,
      getReviewCount: () => 0,
      refreshReviews: async () => {},
    };
  }
  return context;
}