'use client';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/card';

export default function PrivacyTermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-4xl px-6 py-16">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">Privacy & Terms</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Your privacy is important to us. This page outlines our privacy policy and terms of service.
            </p>
          </div>

          <div className="space-y-8">
            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Privacy Policy</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  This is a placeholder for the Privacy Policy. The full privacy policy will be available here.
                </p>
                <p>
                  We are committed to protecting your personal information and ensuring your privacy. Our privacy
                  practices are designed to give you control over your data.
                </p>
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">Information We Collect</h3>
                  <p>We collect information that you provide directly to us, including:</p>
                  <ul className="ml-6 list-disc space-y-2">
                    <li>Account information (email, name)</li>
                    <li>Usage data and analytics</li>
                    <li>Communication preferences</li>
                  </ul>
                </div>
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">How We Use Your Information</h3>
                  <p>We use the information we collect to:</p>
                  <ul className="ml-6 list-disc space-y-2">
                    <li>Provide and improve our services</li>
                    <li>Communicate with you about your account</li>
                    <li>Send you updates and marketing communications (with your consent)</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-8">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Terms of Service</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  This is a placeholder for the Terms of Service. The full terms will be available here.
                </p>
                <p>
                  By using our service, you agree to these terms. Please read them carefully.
                </p>
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">Acceptance of Terms</h3>
                  <p>
                    By accessing and using Visorboard, you accept and agree to be bound by the terms and
                    provision of this agreement.
                  </p>
                </div>
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">Use License</h3>
                  <p>
                    Permission is granted to temporarily use Visorboard for personal, non-commercial transitory
                    viewing only.
                  </p>
                </div>
                <div className="mt-6 space-y-3">
                  <h3 className="text-lg font-semibold text-foreground">Limitations</h3>
                  <p>
                    In no event shall Visorboard or its suppliers be liable for any damages arising out of the
                    use or inability to use the materials on Visorboard.
                  </p>
                </div>
              </div>
            </Card>

            <div className="pt-8 text-center text-sm text-muted-foreground">
              <p>Last updated: {new Date().toLocaleDateString()}</p>
              <p className="mt-2">
                If you have questions about our Privacy Policy or Terms of Service, please{' '}
                <a href="/contact" className="underline hover:text-foreground">
                  contact us
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

