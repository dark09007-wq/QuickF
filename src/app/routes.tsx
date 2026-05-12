import { Route } from "react-router";
import { Root } from "./components/Root";
import { Home } from "./components/Home";
import { Services } from "./components/Services";
import { ServiceDetail } from "./components/ServiceDetail";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { ClientAuth } from "./components/ClientAuth";
import { FreelancerAuth } from "./components/FreelancerAuth";
import { FreelancerDashboard } from "./components/FreelancerDashboard";
import { FreelancerProfile } from "./components/FreelancerProfile";
import { FreelancerPublicProfile } from "./components/FreelancerPublicProfile";
import { ClientProfile } from "./components/ClientProfile";
import { ClientDashboard } from "./components/ClientDashboard";
import { TermsOfService } from "./components/TermsOfService";
import { PrivacyPolicy } from "./components/PrivacyPolicy";
import { NotFound } from "./components/NotFound";

export const routes = (
  <Route path="/" element={<Root />}>
    <Route index element={<Home />} />
    <Route path="services" element={<Services />} />
    <Route path="services/:serviceId" element={<ServiceDetail />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="client-login" element={<ClientAuth />} />
    <Route path="freelancer-login" element={<FreelancerAuth />} />
    <Route path="freelancer-dashboard" element={<FreelancerDashboard />} />
    <Route path="freelancer-profile" element={<FreelancerProfile />} />
    <Route path="freelancer/:freelancerId" element={<FreelancerPublicProfile />} />
    <Route path="client-profile" element={<ClientProfile />} />
    <Route path="client-dashboard" element={<ClientDashboard />} />
    <Route path="terms-of-service" element={<TermsOfService />} />
    <Route path="privacy-policy" element={<PrivacyPolicy />} />
    <Route path="*" element={<NotFound />} />
  </Route>
);
