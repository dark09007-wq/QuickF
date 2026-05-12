import { FileText, Shield, AlertCircle, CheckCircle } from "lucide-react";

interface TermsOfServiceProps {
  isModal?: boolean;
}

export function TermsOfService({ isModal = false }: TermsOfServiceProps) {
  return (
    <div>
      {/* Hero Section */}
      {!isModal && (
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <FileText className="w-10 h-10" />
              <h1 className="text-4xl md:text-5xl font-bold">Terms of Service</h1>
            </div>
            <p className="text-xl text-indigo-100">
              Last Updated: March 5, 2026
            </p>
          </div>
        </div>
      </section>
      )}

      {/* Content Section */}
      <section className={isModal ? "" : "py-16 bg-white"}>
        <div className={isModal ? "" : "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"}>
          <div className="prose prose-lg max-w-none">
            {/* Introduction */}
            <div className="mb-12">
              <p className="text-gray-600 leading-relaxed">
                Welcome to QuickFix IT. These Terms of Service ("Terms") govern your access to and use of 
                QuickFix IT's platform, services, and website (collectively, the "Services"). By accessing or 
                using our Services, you agree to be bound by these Terms.
              </p>
            </div>

            {/* 1. Acceptance of Terms */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">1. Acceptance of Terms</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                By creating an account or using QuickFix IT, you confirm that you:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Are at least 18 years of age</li>
                <li>Have the legal capacity to enter into binding contracts</li>
                <li>Are not prohibited from using the Services under Philippine law or any other applicable law</li>
                <li>Will comply with all applicable local, state, national, and international laws and regulations</li>
              </ul>
            </div>

            {/* 2. User Accounts */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">2. User Accounts</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                <strong>Account Registration:</strong> You must create an account to access certain features. 
                You agree to provide accurate, current, and complete information during registration.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                <strong>Account Security:</strong> You are responsible for maintaining the confidentiality of 
                your account credentials and for all activities under your account. Notify us immediately of 
                any unauthorized use.
              </p>
              <p className="text-gray-600 leading-relaxed">
                <strong>Account Types:</strong> QuickFix IT offers two types of accounts - Client accounts 
                for those seeking IT services and Freelancer accounts for IT professionals offering services.
              </p>
            </div>

            {/* 3. Services */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">3. Platform Services</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                QuickFix IT provides a platform that connects clients with IT freelancers. We facilitate:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Freelancer discovery and selection</li>
                <li>Project booking and management</li>
                <li>Communication between clients and freelancers</li>
                <li>Reviews and ratings</li>
              </ul>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-900">
                    <strong>Important:</strong> QuickFix IT acts as a platform facilitator only. We do not 
                    employ freelancers, and we are not party to the contractual relationship between clients 
                    and freelancers.
                  </p>
                </div>
              </div>
            </div>

            {/* 4. Client Obligations */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">4. Client Obligations</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">As a client, you agree to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Provide accurate project descriptions and requirements</li>
                <li>Communicate clearly and professionally with freelancers</li>
                <li>Pay agreed-upon fees in a timely manner</li>
                <li>Provide honest and fair reviews</li>
                <li>Respect intellectual property rights</li>
              </ul>
            </div>

            {/* 5. Freelancer Obligations */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">5. Freelancer Obligations</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">As a freelancer, you agree to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Accurately represent your skills, qualifications, and experience</li>
                <li>Deliver work according to agreed timelines and specifications</li>
                <li>Maintain professional standards of conduct</li>
                <li>Comply with all applicable tax obligations in the Philippines</li>
                <li>Provide quality service to clients</li>
                <li>Not engage in fraudulent or deceptive practices</li>
              </ul>
            </div>

            {/* 6. Payment Terms */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">6. Payment Terms</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                <strong>Fees:</strong> QuickFix IT may charge platform fees for facilitating transactions. 
                All fees will be clearly disclosed before booking.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                <strong>Currency:</strong> All transactions are processed in Philippine Peso (PHP).
              </p>
              <p className="text-gray-600 leading-relaxed">
                <strong>Refunds:</strong> Refund policies are determined on a case-by-case basis and depend 
                on the specific circumstances of each project.
              </p>
            </div>

            {/* 7. Intellectual Property */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">7. Intellectual Property</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                <strong>Platform Content:</strong> All content, features, and functionality on QuickFix IT 
                are owned by us and protected by copyright, trademark, and other intellectual property laws.
              </p>
              <p className="text-gray-600 leading-relaxed">
                <strong>Work Product:</strong> Intellectual property rights to work created by freelancers 
                shall be governed by the agreement between the client and freelancer.
              </p>
            </div>

            {/* 8. Prohibited Activities */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">8. Prohibited Activities</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">You may not:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Use the platform for any illegal purpose</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Post false, misleading, or fraudulent content</li>
                <li>Attempt to circumvent platform fees</li>
                <li>Scrape or collect user data without permission</li>
                <li>Interfere with platform security features</li>
                <li>Violate any applicable laws or regulations</li>
              </ul>
            </div>

            {/* 9. Limitation of Liability */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">9. Limitation of Liability</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                QuickFix IT provides the platform "as is" without warranties of any kind. We are not liable for:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Quality, timeliness, or legality of services provided by freelancers</li>
                <li>Accuracy of information provided by users</li>
                <li>Disputes between clients and freelancers</li>
                <li>Any indirect, incidental, or consequential damages</li>
              </ul>
            </div>

            {/* 10. Termination */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">10. Termination</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                We reserve the right to suspend or terminate your account if you:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Violate these Terms of Service</li>
                <li>Engage in fraudulent or illegal activities</li>
                <li>Harm the platform or other users</li>
                <li>Fail to pay applicable fees</li>
              </ul>
            </div>

            {/* 11. Governing Law */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">11. Governing Law</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                These Terms shall be governed by and construed in accordance with the laws of the Republic 
                of the Philippines. Any disputes shall be resolved in the appropriate courts of Metro Manila, 
                Philippines.
              </p>
            </div>

            {/* 12. Changes to Terms */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">12. Changes to Terms</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                We reserve the right to modify these Terms at any time. We will notify users of significant 
                changes via email or platform notification. Continued use of the Services after changes 
                constitutes acceptance of the modified Terms.
              </p>
            </div>

            {/* Contact Section */}
            <div className="bg-indigo-50 rounded-lg p-8 mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <div className="space-y-2 text-gray-700">
                <p><strong>Email:</strong> legal@quickfixit.com</p>
                <p><strong>Phone:</strong> +63 (2) 8123-4567</p>
                <p><strong>Address:</strong> 6789 Ayala Avenue, Makati City, Metro Manila 1226, Philippines</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
