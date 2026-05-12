import { Outlet, useLocation } from "react-router";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function Root() {
  const location = useLocation();
  
  // Hide navigation and footer ONLY on freelancer dashboard and their private profile pages
  // Public freelancer profiles (/freelancer/:id) should show navigation and footer
  const isFreelancerPage = location.pathname === "/freelancer-dashboard" || 
                          location.pathname === "/freelancer-profile";

  return (
    <div className="min-h-screen flex flex-col">
      {!isFreelancerPage && <Navigation />}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isFreelancerPage && <Footer />}
    </div>
  );
}