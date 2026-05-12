import { Shield, Lock, Eye, Database, Bell, Globe } from "lucide-react";

interface PrivacyPolicyProps {
  isModal?: boolean;
}

export function PrivacyPolicy({ isModal = false }: PrivacyPolicyProps) {
  return (
    <div>
      {/* Hero Section */}
      {!isModal && (
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="w-10 h-10" />
              <h1 className="text-4xl md:text-5xl font-bold">Privacy Policy</h1>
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
              <p className="text-gray-600 leading-relaxed mb-4">
                At QuickFix IT, we take your privacy seriously. This Privacy Policy explains how we collect, 
                use, disclose, and safeguard your information when you use our platform and services.
              </p>
              <p className="text-gray-600 leading-relaxed">
                This policy complies with the Data Privacy Act of 2012 (Republic Act No. 10173) of the 
                Philippines and other applicable data protection regulations.
              </p>
            </div>

            {/* 1. Information We Collect */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Database className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">1. Information We Collect</h2>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">Personal Information</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                When you create an account or use our services, we collect:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Name and contact information (email address, phone number)</li>
                <li>Account credentials (username, password)</li>
                <li>Profile information (professional background, skills, experience)</li>
                <li>Company information (for client accounts)</li>
                <li>Payment information (processed through secure third-party providers)</li>
                <li>Government-issued ID for verification purposes (freelancers)</li>
              </ul>

              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">Usage Information</h3>
              <p className="text-gray-600 leading-relaxed mb-4">We automatically collect:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Device information (IP address, browser type, operating system)</li>
                <li>Usage data (pages visited, features used, time spent)</li>
                <li>Location data (city-level based on IP address)</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>

              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">Communication Data</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                We collect messages, reviews, and other communications made through our platform to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Facilitate project management</li>
                <li>Provide customer support</li>
                <li>Maintain platform quality and safety</li>
              </ul>
            </div>

            {/* 2. How We Use Your Information */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Eye className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">2. How We Use Your Information</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">We use your information to:</p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Create and manage your account</li>
                <li>Facilitate connections between clients and freelancers</li>
                <li>Process transactions and payments</li>
                <li>Provide customer support and respond to inquiries</li>
                <li>Send important updates about your account and services</li>
                <li>Improve and personalize your experience</li>
                <li>Detect and prevent fraud, abuse, and security issues</li>
                <li>Comply with legal obligations</li>
                <li>Send marketing communications (with your consent)</li>
                <li>Analyze platform usage and performance</li>
              </ul>
            </div>

            {/* 3. How We Share Your Information */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Globe className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">3. How We Share Your Information</h2>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">With Other Users</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                When you use our platform, certain information is shared to facilitate services:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Freelancer profiles are visible to clients browsing the platform</li>
                <li>Client information is shared with freelancers when booking projects</li>
                <li>Reviews and ratings are publicly displayed</li>
              </ul>

              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">With Service Providers</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                We share information with trusted third-party service providers who help us operate:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Payment processors (for secure transactions)</li>
                <li>Cloud hosting services (for data storage)</li>
                <li>Analytics providers (for platform improvement)</li>
                <li>Email service providers (for communications)</li>
                <li>Customer support tools</li>
              </ul>

              <h3 className="text-xl font-bold text-gray-900 mb-3 mt-6">For Legal Reasons</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                We may disclose information when required by law or to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2">
                <li>Comply with legal processes or government requests</li>
                <li>Enforce our Terms of Service</li>
                <li>Protect the rights, property, or safety of QuickFix IT, our users, or the public</li>
                <li>Detect and prevent fraud or security issues</li>
              </ul>
            </div>

            {/* 4. Data Security */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Lock className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">4. Data Security</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                We implement industry-standard security measures to protect your information:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Encryption of data in transit and at rest</li>
                <li>Secure server infrastructure</li>
                <li>Regular security audits and updates</li>
                <li>Access controls and authentication measures</li>
                <li>Employee training on data protection</li>
              </ul>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-900">
                  <strong>Note:</strong> While we strive to protect your information, no method of transmission 
                  over the internet or electronic storage is 100% secure. We cannot guarantee absolute security.
                </p>
              </div>
            </div>

            {/* 5. Your Rights and Choices */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">5. Your Rights and Choices</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                Under the Data Privacy Act of 2012, you have the right to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li><strong>Access:</strong> Request a copy of your personal information</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                <li><strong>Objection:</strong> Object to certain processing of your data</li>
                <li><strong>Data Portability:</strong> Receive your data in a portable format</li>
                <li><strong>Withdraw Consent:</strong> Opt out of marketing communications</li>
              </ul>
              <p className="text-gray-600 leading-relaxed">
                To exercise these rights, contact us at privacy@quickfixit.com
              </p>
            </div>

            {/* 6. Cookies and Tracking */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Database className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">6. Cookies and Tracking Technologies</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                We use cookies and similar technologies to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Remember your preferences and settings</li>
                <li>Keep you logged in to your account</li>
                <li>Analyze platform usage and performance</li>
                <li>Deliver personalized content and recommendations</li>
              </ul>
              <p className="text-gray-600 leading-relaxed">
                You can control cookies through your browser settings, but disabling them may affect 
                platform functionality.
              </p>
            </div>

            {/* 7. Data Retention */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Database className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">7. Data Retention</h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                We retain your information for as long as necessary to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
                <li>Provide our services to you</li>
                <li>Comply with legal obligations</li>
                <li>Resolve disputes and enforce agreements</li>
                <li>Maintain business records</li>
              </ul>
              <p className="text-gray-600 leading-relaxed">
                When you close your account, we will delete or anonymize your personal information within 
                90 days, except where we need to retain it for legal purposes.
              </p>
            </div>

            {/* 8. Children's Privacy */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">8. Children's Privacy</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Our services are not intended for individuals under 18 years of age. We do not knowingly 
                collect personal information from children. If we become aware that we have collected 
                information from a child, we will delete it promptly.
              </p>
            </div>

            {/* 9. Third-Party Links */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Globe className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">9. Third-Party Links</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Our platform may contain links to third-party websites. We are not responsible for the 
                privacy practices of these sites. We encourage you to read their privacy policies.
              </p>
            </div>

            {/* 10. International Data Transfers */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Globe className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">10. International Data Transfers</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Your information may be transferred to and processed in countries outside the Philippines. 
                We ensure appropriate safeguards are in place to protect your information in compliance 
                with applicable data protection laws.
              </p>
            </div>

            {/* 11. Changes to Privacy Policy */}
            <div className="mb-12">
              <div className="flex items-start gap-3 mb-4">
                <Bell className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-1" />
                <h2 className="text-2xl font-bold text-gray-900">11. Changes to This Privacy Policy</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of significant 
                changes by email or through a prominent notice on our platform. Your continued use of 
                QuickFix IT after changes become effective constitutes acceptance of the updated policy.
              </p>
            </div>

            {/* Contact Section */}
            <div className="bg-indigo-50 rounded-lg p-8 mt-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Our Data Protection Officer</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                If you have questions or concerns about this Privacy Policy or our data practices, 
                please contact our Data Protection Officer:
              </p>
              <div className="space-y-2 text-gray-700">
                <p><strong>Email:</strong> privacy@quickfixit.com</p>
                <p><strong>Phone:</strong> +63 (2) 8123-4567</p>
                <p><strong>Address:</strong> Data Protection Officer, QuickFix IT<br />
                6789 Ayala Avenue, Makati City, Metro Manila 1226, Philippines</p>
              </div>
              <div className="mt-6 pt-6 border-t border-indigo-200">
                <p className="text-sm text-gray-600">
                  You may also file a complaint with the National Privacy Commission of the Philippines 
                  if you believe your data protection rights have been violated.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
