import React from 'react';

const PrivacyPolicyPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <button
          onClick={() => onNavigate && onNavigate('Home')}
          className="text-accent hover:opacity-80 text-sm font-bold mb-8 flex items-center gap-2 transition-all"
        >
          &larr; Back to Home
        </button>

        <h1 className="text-4xl font-display font-bold text-text mb-2">Privacy Policy</h1>
        <p className="text-text3 text-sm mb-10">Last Updated: June 20, 2026</p>

        <div className="space-y-8 text-text2 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">1. Introduction</h2>
            <p>
              Synapse Books ("we," "us," or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our e-learning platform, website, and related services (collectively, the "Platform").
            </p>
            <p className="mt-3">
              By accessing or using the Platform, you agree to the terms of this Privacy Policy. If you do not agree, please discontinue use immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">2. Information We Collect</h2>
            <h3 className="font-bold text-text mt-4 mb-2">2.1 Personal Information</h3>
            <p>We may collect the following personal information when you register or interact with the Platform:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Full name and username</li>
              <li>Email address</li>
              <li>Profile photo and biography</li>
              <li>Learning interests and reading level</li>
              <li>Phone number (if provided)</li>
            </ul>
            <h3 className="font-bold text-text mt-4 mb-2">2.2 Learning Data</h3>
            <p>To provide personalized learning experiences, we collect:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Courses viewed, started, and completed</li>
              <li>Quiz and assessment results</li>
              <li>Reading progress and time spent learning</li>
              <li>Bookmarks, notes, and annotations</li>
              <li>Achievements and badges earned</li>
            </ul>
            <h3 className="font-bold text-text mt-4 mb-2">2.3 Technical Data</h3>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>IP address and device type</li>
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>Usage patterns and page interactions</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">3. How We Use Your Information</h2>
            <p>We use your information for the following purposes:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>To create and manage your account</li>
              <li>To deliver personalized learning paths and recommendations</li>
              <li>To track your learning progress and provide analytics</li>
              <li>To send notifications about course updates, community activity, and progress reports</li>
              <li>To improve and optimize the Platform</li>
              <li>To respond to your inquiries and support requests</li>
              <li>To detect and prevent fraudulent or unauthorized activity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">4. Data Sharing and Disclosure</h2>
            <p>We do not sell your personal information. We may share your information only in the following circumstances:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li><strong>Service Providers:</strong> With third-party vendors who help us operate the Platform (e.g., cloud hosting, analytics, email delivery) under strict confidentiality agreements.</li>
              <li><strong>Legal Compliance:</strong> When required by law, court order, or governmental regulation.</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets, with notice to users.</li>
              <li><strong>With Your Consent:</strong> When you explicitly authorize us to share your information.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">5. Data Security</h2>
            <p>
              We implement industry-standard security measures to protect your data, including:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>End-to-end encryption for sensitive data in transit (TLS/SSL)</li>
              <li>Encrypted storage of passwords and personal information</li>
              <li>Regular security audits and vulnerability assessments</li>
              <li>Strict access controls and authentication requirements</li>
            </ul>
            <p className="mt-3">
              While we strive to protect your data, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">6. Children's Privacy</h2>
            <p>
              The Platform is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If we learn that a child under 13 has provided us with personal information, we will take steps to delete it promptly. If you believe a child has provided us with personal data, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">7. Your Rights and Choices</h2>
            <p>Depending on your jurisdiction, you may have the following rights:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
              <li><strong>Correction:</strong> Request correction of inaccurate or incomplete data.</li>
              <li><strong>Deletion:</strong> Request deletion of your personal data, subject to legal obligations.</li>
              <li><strong>Portability:</strong> Request a copy of your data in a portable format.</li>
              <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications at any time via your account settings.</li>
            </ul>
            <p className="mt-3">
              To exercise these rights, please contact us at the email below or use the settings available in your account.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">8. Cookies and Tracking</h2>
            <p>
              We use cookies and similar tracking technologies to enhance your experience, analyze usage, and support platform functionality. You can control cookie preferences through your browser settings. Disabling cookies may affect certain features of the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">9. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Material changes will be notified via email or through a prominent notice on the Platform. Your continued use after changes take effect constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">10. Contact Us</h2>
            <p>
              If you have questions, concerns, or requests regarding this Privacy Policy, please contact us:
            </p>
            <div className="mt-3 p-4 bg-bg2 rounded-2xl border border-border">
              <p className="font-bold text-text">Synapse Books Learning</p>
              <p className="mt-1">Email: privacy@synapsebooks.com</p>
              <p>Address: 123 Learning Lane, San Francisco, CA 94105</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
