/**
 * Testimonials data structure
 * Centralized location for all testimonial data
 */

export interface Testimonial {
  id: string;
  quote: string;
  supportingText: string;
  supportingTextLink?: string;
  authorName: string;
  authorTitle: string;
  authorCompany: string;
  imageUrl: string;
  imageAlt: string;
}

export const testimonials: Testimonial[] = [
  {
    id: '1',
    quote:
      "I can't believe how much working with visorboard helped accelerate my business. We had plateaued for so long, but those days are over.",
    supportingText: 'We helped Mave 3x their sign-ups by rethinking how users onboard',
    supportingTextLink: '#',
    authorName: 'Wayne Thayer',
    authorTitle: 'CPO',
    authorCompany: 'Mave',
    imageUrl: '/testimonials/wayne-thayer.jpg',
    imageAlt: 'Wayne Thayer, CPO at Mave',
  },
  {
    id: '2',
    quote:
      'The team at visorboard transformed our product development process. Their expertise and dedication are unmatched.',
    supportingText: 'We helped TechCorp streamline their product roadmap and reduce time-to-market',
    supportingTextLink: '#',
    authorName: 'Sarah Chen',
    authorTitle: 'VP of Product',
    authorCompany: 'TechCorp',
    imageUrl: '/testimonials/sarah-chen.jpg',
    imageAlt: 'Sarah Chen, VP of Product at TechCorp',
  },
  {
    id: '3',
    quote:
      'Working with visorboard was a game-changer. They understood our vision and delivered beyond our expectations.',
    supportingText: 'We helped StartupXYZ scale from 0 to 100K users in just 6 months',
    supportingTextLink: '#',
    authorName: 'Michael Rodriguez',
    authorTitle: 'Founder & CEO',
    authorCompany: 'StartupXYZ',
    imageUrl: '/testimonials/michael-rodriguez.jpg',
    imageAlt: 'Michael Rodriguez, Founder & CEO at StartupXYZ',
  },
  {
    id: '4',
    quote:
      'The strategic guidance we received from visorboard was invaluable. They helped us navigate complex challenges with ease.',
    supportingText: 'We helped GrowthCo achieve 5x revenue growth through strategic partnerships',
    supportingTextLink: '#',
    authorName: 'Emily Johnson',
    authorTitle: 'Chief Growth Officer',
    authorCompany: 'GrowthCo',
    imageUrl: '/testimonials/emily-johnson.jpg',
    imageAlt: 'Emily Johnson, Chief Growth Officer at GrowthCo',
  },
];

