import PageHero from '@/components/ui/PageHero';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Privacy Policy | V Grand Infra',
  description: 'Privacy policy describing how V Grand Infra collects, uses, and protects your personal information.',
  alternates: { canonical: 'https://vgrandgroup.com/privacy-policy' },
}

const email = 'sales@vgrandgroup.com';

const sections: { title: string; content: ReactNode }[] = [
  {
    title: '1. Information We Collect',
    content: (
      <>
        <p>We may collect the following types of information:</p>
        <p className="font-semibold">a) Personal Information</p>
        <ul>
          <li>Name</li>
          <li>Phone number</li>
          <li>Email address</li>
          <li>City/location</li>
          <li>Any details you submit via forms, ads, or inquiries</li>
        </ul>
        <p className="font-semibold">b) Automatically Collected Data</p>
        <ul>
          <li>IP address</li>
          <li>Device type and browser</li>
          <li>Pages visited and time spent</li>
          <li>Cookies and tracking data</li>
        </ul>
        <p className="font-semibold">c) Lead Data from Advertisements</p>
        <ul>
          <li>Information submitted through platforms such as Google Ads, Meta (Facebook/Instagram), landing pages, and third-party campaigns.</li>
        </ul>
      </>
    ),
  },
  {
    title: '2. How We Use Your Information',
    content: (
      <>
        <p>We use your information for:</p>
        <ul>
          <li>Contacting you regarding properties, services, or inquiries</li>
          <li>Providing real estate project details and offers</li>
          <li>Lead management and sales follow-ups</li>
          <li>Running marketing campaigns and advertisements</li>
          <li>Improving our Website and user experience</li>
          <li>Compliance with legal obligations</li>
        </ul>
      </>
    ),
  },
  {
    title: '3. Consent for Communication',
    content: (
      <>
        <p>
          By submitting your contact details through our Website, advertisements, landing pages, or other forms, you consent to receive communications from us through calls, SMS, WhatsApp, and email regarding your inquiries, properties, services, and relevant promotional information, subject to applicable laws and telecommunications regulations.
        </p>
        <p>
          You may withdraw your consent or opt out of marketing communications at any time by contacting us at <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </>
    ),
  },
  {
    title: '4. Sharing of Information',
    content: (
      <>
        <p>We may share your information with:</p>
        <ul>
          <li>Internal sales and marketing teams</li>
          <li>Authorized channel partners and real estate developers</li>
          <li>Third-party service providers (CRM tools, ad platforms, analytics tools)</li>
        </ul>
        <p>We do not sell your personal data to unauthorized third parties.</p>
      </>
    ),
  },
  {
    title: '5. Data Protection & Security',
    content: (
      <ul>
        <li>We implement reasonable security measures to protect your data</li>
        <li>Access to personal data is restricted to authorized personnel</li>
        <li>However, no online system is 100% secure, and we cannot guarantee absolute security</li>
      </ul>
    ),
  },
  {
    title: '6. Cookies & Tracking Technologies',
    content: (
      <>
        <p>We use cookies and similar technologies to:</p>
        <ul>
          <li>Analyze Website traffic</li>
          <li>Improve user experience</li>
          <li>Track ad performance and remarketing campaigns</li>
          <li>Remember which website or advertisement you first came from, so we know which of our ads work</li>
          <li>Count which pages you visit and which buttons you tap (for example Call, WhatsApp or Directions), without recording what you type</li>
          <li>Measure how long each page stays open and how far down you scroll, and whether you use a phone or a computer, so we can see which pages help visitors. This page-level data is saved without your name or phone number</li>
        </ul>
        <p>
          If you tick &ldquo;I agree to be contacted&rdquo; and choose to enter your mobile number when you first visit, we save that
          number with your consent so our team can contact you about properties and services. Giving your number is optional, and the
          website works the same without it. To stop being contacted, message us on WhatsApp or email us and we will remove your number.
        </p>
        <p>You can control cookies through your browser settings.</p>
      </>
    ),
  },
  {
    title: '7. Third-Party Platforms',
    content: (
      <>
        <p>
          Our advertisements and services may be delivered through platforms including Google Ads, Meta (Facebook/Instagram), and other advertising networks.
        </p>
        <p>
          These third-party platforms may independently collect and process information in accordance with their own privacy policies and terms. We encourage you to review the privacy policies of such platforms when interacting with their services.
        </p>
      </>
    ),
  },
  {
    title: '8. Data Retention',
    content: (
      <>
        <p>
          We retain personal information only for as long as reasonably necessary to fulfil the purposes described in this Privacy Policy, maintain business records, comply with legal obligations, resolve disputes, and enforce applicable agreements.
        </p>
        <p>
          Where personal information is no longer required, we will delete or anonymize it, subject to applicable legal and regulatory requirements.
        </p>
        <p>
          You may request deletion of your personal information by contacting us at <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </>
    ),
  },
  {
    title: '9. Your Rights',
    content: (
      <>
        <p>Subject to applicable Indian data protection laws and regulations, you may have rights including:</p>
        <ul>
          <li>Requesting access to your personal information</li>
          <li>Requesting correction or deletion of your personal information</li>
          <li>Withdrawing consent where processing is based on consent</li>
          <li>Raising a grievance regarding the processing of your personal information</li>
        </ul>
        <p>
          To exercise your rights or submit a data-related request, contact us at <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </>
    ),
  },
  {
    title: '10. Children\u2019s Privacy',
    content: (
      <ul>
        <li>Our services are not intended for individuals under 18 years of age</li>
        <li>We do not knowingly collect data from minors</li>
      </ul>
    ),
  },
  {
    title: '11. Compliance with Indian Laws',
    content: (
      <>
        <p>
          We seek to operate our Website and services in accordance with applicable Indian laws and regulations, including, where applicable:
        </p>
        <ul>
          <li>Information Technology Act, 2000</li>
          <li>Digital Personal Data Protection Act, 2023 and applicable rules</li>
          <li>Consumer Protection Act, 2019</li>
          <li>Applicable advertising, telecommunications, and data protection regulations</li>
        </ul>
      </>
    ),
  },
  {
    title: '12. Changes to Privacy Policy',
    content: (
      <ul>
        <li>We may update this Privacy Policy from time to time</li>
        <li>Updates will be posted on this page with the revised date</li>
        <li>Continued use of the Website indicates acceptance of changes</li>
      </ul>
    ),
  },
  {
    title: '13. Contact Us',
    content: (
      <>
        <p>For any questions, concerns, or data requests:</p>
        <p>
          Phone: <a href="tel:+919030143333">+91 90301 43333</a>
          <br />
          Email: <a href={`mailto:${email}`}>{email}</a>
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero title="Privacy Policy" intro="Last updated: 10 August 2026" />
      <div className="container-x pb-24 md:pb-36">
        <div className="legal">
          <p>
            This Privacy Policy describes how Vgrand Infra (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) collects, uses, stores, and protects your information when you visit our website www.vgrandgroup.com (&ldquo;Website&rdquo;) or interact with our advertisements and services across India.
          </p>
          <p>By using our Website or submitting your information, you agree to the practices described in this Policy.</p>
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.content}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
