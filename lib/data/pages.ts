/**
 * Unified content data structure for static pages
 * Centralized location for managing page content
 */

export interface PageMetadata {
  title: string;
  description: string;
  keywords?: string[];
}

export interface ContentSection {
  id: string;
  title: string;
  content: string | string[];
  type?: 'text' | 'list' | 'grid';
}

export interface FeatureItem {
  title: string;
  description: string;
}

export interface PageContent {
  metadata: PageMetadata;
  sections: ContentSection[];
  features?: FeatureItem[];
}

// Privacy & Terms Page Content
export const privacyTermsContent: PageContent = {
  metadata: {
    title: 'Privacy Policy & Terms of Service | Visorboard',
    description:
      'Read Visorboard\'s Privacy Policy and Terms of Service. Learn how we protect your data and the terms governing your use of our workplace concierge services.',
    keywords: ['privacy policy', 'terms of service', 'data protection', 'user agreement'],
  },
  sections: [
    {
      id: 'privacy-intro',
      title: 'Privacy Policy',
      content:
        'At Visorboard, we are committed to protecting your personal information and ensuring your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our services.',
    },
    {
      id: 'information-collected',
      title: 'Information We Collect',
      type: 'text',
      content: [
        'We collect information that you provide directly to us, including:',
        '• Account information (email, name, company details)',
        '• Usage data and analytics to improve our services',
        '• Communication preferences and support interactions',
        '• Payment and billing information (processed securely through third-party providers)',
      ],
    },
    {
      id: 'how-we-use',
      title: 'How We Use Your Information',
      type: 'text',
      content: [
        'We use the information we collect to:',
        '• Provide, maintain, and improve our services',
        '• Process transactions and send related information',
        '• Communicate with you about your account and our services',
        '• Send you updates, marketing communications (with your consent), and promotional materials',
        '• Monitor and analyze trends, usage, and activities',
        '• Detect, prevent, and address technical issues and security threats',
      ],
    },
    {
      id: 'data-protection',
      title: 'Data Protection',
      type: 'text',
      content:
        'We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure.',
    },
    {
      id: 'terms-intro',
      title: 'Terms of Service',
      content:
        'By accessing and using Visorboard, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to these terms, please do not use our services.',
    },
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      type: 'text',
      content:
        'By accessing and using Visorboard, you accept and agree to be bound by the terms and provision of this agreement. Your use of our services constitutes your acceptance of these terms.',
    },
    {
      id: 'use-license',
      title: 'Use License',
      type: 'text',
      content:
        'Permission is granted to temporarily use Visorboard for personal or commercial purposes. This is the grant of a license, not a transfer of title, and under this license you may not: modify or copy the materials; use the materials for any commercial purpose or public display; attempt to reverse engineer any software; remove any copyright or proprietary notations.',
    },
    {
      id: 'limitations',
      title: 'Limitations',
      type: 'text',
      content:
        'In no event shall Visorboard or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Visorboard, even if Visorboard or a Visorboard authorized representative has been notified orally or in writing of the possibility of such damage.',
    },
  ],
};

// Our Story Page Content
export const ourStoryContent: PageContent = {
  metadata: {
    title: 'Our Story | Visorboard',
    description:
      'Learn about Visorboard\'s mission to democratize access to expertise and accelerate business growth. Discover how we help companies achieve their goals.',
    keywords: ['about visorboard', 'company mission', 'workplace concierge', 'business growth'],
  },
  sections: [
    {
      id: 'who-we-are',
      title: 'Who We Are',
      content:
        'Visorboard is your workplace concierge. We help companies like yours achieve their mission by placing freelance & AI agents in your business so you can do more and hire less. Founded with a vision to democratize access to world-class talent and expertise, we\'re building the future of flexible workforce solutions.',
    },
    {
      id: 'mission',
      title: 'Our Mission',
      content:
        'We believe that every company deserves access to world-class talent and AI capabilities without the overhead of traditional hiring. Our mission is to democratize access to expertise and accelerate business growth through innovative workforce solutions.',
    },
    {
      id: 'what-we-do',
      title: 'What We Do',
      type: 'text',
      content: [
        'Visorboard offers a comprehensive suite of services designed to help your business thrive:',
        '• Pre-built Packages: Choose from curated packages across Product, Design, Growth, Marketing, and more',
        '• Custom Solutions: Work with our team to create tailored solutions for your specific needs',
        '• AI-Powered Assistance: Leverage advanced AI agents to automate and enhance your workflows',
        '• Expert Freelancers: Access a network of vetted professionals ready to support your projects',
      ],
    },
  ],
  features: [
    {
      title: 'Innovation',
      description:
        'We leverage cutting-edge AI and freelance talent to solve complex business challenges efficiently.',
    },
    {
      title: 'Quality',
      description:
        'We maintain the highest standards in everything we do, from talent selection to service delivery.',
    },
    {
      title: 'Partnership',
      description:
        'We work closely with our clients to understand their unique needs and deliver tailored solutions.',
    },
    {
      title: 'Growth',
      description:
        'We\'re committed to helping businesses scale efficiently and achieve their growth objectives.',
    },
  ],
};

// Become an Advisor Page Content
export const becomeAdvisorContent: PageContent = {
  metadata: {
    title: 'Become an Advisor | Visorboard',
    description:
      'Join Visorboard\'s network of expert advisors. Work with innovative companies, enjoy flexible engagement, and make a meaningful impact on business growth.',
    keywords: ['become advisor', 'expert network', 'freelance opportunities', 'consulting'],
  },
  sections: [
    {
      id: 'why-advisor',
      title: 'Why Become an Advisor?',
      content:
        'As a Visorboard advisor, you\'ll have the opportunity to work with innovative companies and make a meaningful impact on their growth journey. Join a network of top-tier professionals who are shaping the future of business.',
    },
    {
      id: 'what-we-look-for',
      title: 'What We\'re Looking For',
      type: 'list',
      content: [
        'Product Strategy & Development',
        'Design & User Experience',
        'Growth & Marketing',
        'Business Scaling & Operations',
        'Technology & Engineering',
        'Finance & Strategy',
      ],
    },
  ],
  features: [
    {
      title: 'Flexible Engagement',
      description: 'Work on projects that match your expertise and availability',
    },
    {
      title: 'Diverse Opportunities',
      description: 'Collaborate across industries and business challenges',
    },
    {
      title: 'Competitive Compensation',
      description: 'Fair and transparent pricing for your expertise',
    },
    {
      title: 'Professional Network',
      description: 'Connect with other advisors and industry leaders',
    },
  ],
};

// Revise Ventures Page Content
export const reviseVenturesContent: PageContent = {
  metadata: {
    title: 'Revise Ventures | Visorboard',
    description:
      'Learn about Revise Ventures, Visorboard\'s investment arm supporting innovative startups and entrepreneurs. Discover our investment focus and process.',
    keywords: ['venture capital', 'startup investment', 'early stage funding', 'revise ventures'],
  },
  sections: [
    {
      id: 'about',
      title: 'About Revise Ventures',
      content:
        'Revise Ventures is the investment arm of Visorboard, dedicated to supporting innovative startups and entrepreneurs who are building the future of business. We invest in early-stage companies that align with our mission of democratizing access to expertise and accelerating business growth.',
    },
    {
      id: 'focus',
      title: 'Our Focus',
      type: 'list',
      content: [
        'B2B SaaS platforms',
        'AI and automation tools',
        'Marketplace and platform businesses',
        'Developer tools and infrastructure',
        'Productivity and collaboration software',
      ],
    },
    {
      id: 'what-we-offer',
      title: 'What We Offer',
      type: 'list',
      content: [
        'Seed and Series A funding',
        'Strategic guidance and mentorship',
        'Access to our network of advisors',
        'Operational support and resources',
        'Long-term partnership approach',
      ],
    },
    {
      id: 'for-entrepreneurs',
      title: 'For Entrepreneurs',
      type: 'text',
      content:
        'If you\'re building an innovative startup and looking for strategic investors who can provide more than just capital, we\'d love to hear from you.',
    },
    {
      id: 'investment-criteria',
      title: 'Investment Criteria',
      type: 'text',
      content:
        'We look for companies with strong founding teams, clear product-market fit, and the potential to scale significantly. We\'re particularly interested in businesses that align with our mission of making expertise and resources more accessible.',
    },
    {
      id: 'our-process',
      title: 'Our Process',
      type: 'text',
      content:
        'We take a collaborative approach to investing. After an initial review, we\'ll schedule a meeting to learn more about your vision, team, and business. If there\'s mutual interest, we\'ll work together to structure an investment that supports your growth.',
    },
  ],
};

// Contact Page Content
export const contactContent: PageContent = {
  metadata: {
    title: 'Contact Us | Visorboard',
    description:
      'Get in touch with Visorboard. We\'d love to hear from you. Contact us for general inquiries, partnerships, support, or media requests.',
    keywords: ['contact visorboard', 'support', 'partnership', 'inquiry'],
  },
  sections: [
    {
      id: 'general',
      title: 'General Inquiries',
      content: 'For general questions about our services, packages, or how we can help your business.',
    },
    {
      id: 'partnerships',
      title: 'Partnership Opportunities',
      content:
        'Interested in partnering with us? We\'re always looking for strategic partnerships that align with our mission.',
    },
    {
      id: 'support',
      title: 'Support',
      content:
        'Need help with your account or have a technical question? Our support team is here to help.',
    },
    {
      id: 'media',
      title: 'Media & Press',
      content:
        'For media inquiries, press releases, or interview requests, please reach out through the form.',
    },
  ],
};

