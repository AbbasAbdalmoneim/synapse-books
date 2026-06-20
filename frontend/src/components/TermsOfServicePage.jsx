import React from 'react';

const TermsOfServicePage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <button
          onClick={() => onNavigate && onNavigate('Home')}
          className="text-accent hover:opacity-80 text-sm font-bold mb-8 flex items-center gap-2 transition-all"
        >
          &larr; Back to Home
        </button>

        <h1 className="text-4xl font-display font-bold text-text mb-2">Terms of Service</h1>
        <p className="text-text3 text-sm mb-10">Last Updated: June 20, 2026</p>

        <div className="space-y-8 text-text2 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Synapse Books (the "Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to all of these Terms, you must not access or use the Platform.
            </p>
            <p className="mt-3">
              These Terms constitute a legally binding agreement between you ("User" or "You") and Synapse Books ("Company," "we," "us," or "our"). Please read them carefully.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">2. Definitions</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>"Platform"</strong> refers to the Synapse Books website, mobile application, and all associated services, content, and features.</li>
              <li><strong>"Content"</strong> includes all text, images, videos, quizzes, learning paths, books, and other materials available on the Platform.</li>
              <li><strong>"User"</strong> means any individual who accesses or uses the Platform.</li>
              <li><strong>"Account"</strong> refers to the registered user profile created to access certain features of the Platform.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">3. Account Registration and Security</h2>
            <p>To access certain features, you must create an account. You agree to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Provide accurate, current, and complete registration information</li>
              <li>Maintain and update your account information as needed</li>
              <li>Keep your password confidential and not share your account</li>
              <li>Notify us immediately of any unauthorized access or security breach</li>
              <li>Accept responsibility for all activity under your account</li>
            </ul>
            <p className="mt-3">
              We reserve the right to suspend or terminate accounts that violate these Terms or provide false information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">4. Acceptable Use</h2>
            <p>You agree to use the Platform only for lawful purposes and in accordance with these Terms. Prohibited behavior includes:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Violating any applicable law or regulation</li>
              <li>Impersonating any person or entity</li>
              <li>Attempting to gain unauthorized access to any part of the Platform</li>
              <li>Uploading harmful code, viruses, or malicious content</li>
              <li>Harassing, abusing, or harming other users</li>
              <li>Using the Platform for any commercial purpose without our written consent</li>
              <li>Scraping, mining, or copying Content without authorization</li>
              <li>Interfering with the proper functioning of the Platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">5. Intellectual Property Rights</h2>
            <p>
              All Content available on the Platform, including but not limited to course materials, books, quizzes, graphics, design, code, and software, is owned by or licensed to Synapse Books and is protected by copyright, trademark, and other intellectual property laws.
            </p>
            <p className="mt-3">
              You are granted a limited, non-exclusive, non-transferable license to access and use the Content for personal, educational purposes only. You may not:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Reproduce, distribute, or publicly display any Content without written permission</li>
              <li>Modify, adapt, or create derivative works from the Content</li>
              <li>Sell, rent, or sublicense access to the Content</li>
              <li>Remove any copyright or proprietary notices</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">6. User-Generated Content</h2>
            <p>
              By posting, uploading, or sharing content on the Platform (such as comments, notes, or discussion posts), you grant us a non-exclusive, royalty-free, worldwide license to use, display, and distribute that content within the Platform.
            </p>
            <p className="mt-3">
              You represent that you own or have the necessary rights to any content you post, and that it does not violate any third-party rights or applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">7. Disclaimer of Warranties</h2>
            <p>
              The Platform and all Content are provided "as is" and "as available" without warranties of any kind, either express or implied. We do not guarantee that:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>The Platform will be uninterrupted, secure, or error-free</li>
              <li>Learning outcomes or results will be achieved</li>
              <li>Content is accurate, complete, or current</li>
              <li>Defects will be corrected in a timely manner</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">8. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, Synapse Books shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or relating to your use of the Platform. Our total liability for any claim shall not exceed the amount paid by you, if any, for accessing the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">9. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your access to the Platform at any time, without notice, for conduct that we believe violates these Terms or is harmful to other users, the Platform, or third parties.
            </p>
            <p className="mt-3">
              Upon termination, your right to use the Platform will immediately cease. Sections 5 (Intellectual Property), 7 (Disclaimer), 8 (Limitation of Liability), and 11 (Governing Law) shall survive termination.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">10. Modifications to Terms</h2>
            <p>
              We may modify these Terms at any time. Material changes will be notified via email or through a notice on the Platform. Your continued use after changes take effect constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">11. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the State of California, without regard to its conflict of law provisions. Any disputes arising from these Terms shall be resolved in the courts of San Francisco County, California.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-display font-bold text-text mb-3">12. Contact Information</h2>
            <p>For questions, complaints, or legal inquiries regarding these Terms, please contact:</p>
            <div className="mt-3 p-4 bg-bg2 rounded-2xl border border-border">
              <p className="font-bold text-text">Synapse Books Learning</p>
              <p className="mt-1">Email: legal@synapsebooks.com</p>
              <p>Address: 123 Learning Lane, San Francisco, CA 94105</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
