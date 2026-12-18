// Single source of truth for company data.
// Anything set to null is UNVERIFIED and is rendered as a clearly marked placeholder.
// See REQUIRED-INFO.md for the list of items the company must confirm.

export const site = {
  name: 'ICG Pharma',
  legalName: null, // TODO: confirm registered legal name
  url: 'https://icg-pharma.com',
  locale: 'en_EG',
  country: 'Egypt',
  tagline: 'Pharmaceutical and cosmeceutical company in Egypt',
  // Verified social accounts ONLY. Add new ones here (icon must exist in the sprite in tools/build.mjs).
  social: [
    { name: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/share/1BawhFHHh1/?mibextid=wwXIfr' },
    { name: 'LinkedIn', icon: 'linkedin', url: 'https://www.linkedin.com/company/icg-pharma/' },
  ],
  // --- UNVERIFIED: fill in once confirmed ---
  email: 'info@icg-pharma.com', // general enquiries
  recruitmentEmail: 'hr@icg-pharma.com', // careers ONLY – never show as general contact
  phone: null,            // HIDDEN everywhere until an official number is provided
  address: 'El Nozha Bridge, Almaza, Cairo 11774',
  // Clickable Google Maps link (built from the address).
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('El Nozha Bridge, Almaza, Cairo 11774, Egypt'),
  // Form endpoint (e.g. a form-handling service or your own backend). While null,
  // forms validate but show an honest "not yet connected" message on submit.
  formEndpoint: null,
  // Verified numbers only. Leave empty until real figures are supplied.
  stats: [],
  // Logo / social share image (PNG 1200x630). Not yet supplied.
  ogImage: null,
  developer: { name: 'Fady Samir', url: 'https://fady-samir.me/' },
};

export const categories = [
  {
    slug: 'pharmaceutical',
    name: 'Pharmaceutical',
    short: 'Pharmaceutical',
    icon: 'flask',
    summary: 'Pharmaceutical products developed and supplied in Egypt to professional standards.',
    intro:
      'ICG Pharma operates in the pharmaceutical sector in Egypt, guided by scientific rigour, quality and a commitment to the people who rely on healthcare.',
  },
  {
    slug: 'cosmeceutical',
    name: 'Cosmeceutical',
    short: 'Cosmeceutical',
    icon: 'sparkle',
    summary: 'Science-led skin and personal care products at the meeting point of pharma and cosmetics.',
    intro:
      'Cosmeceuticals combine cosmetic care with a scientific, pharmaceutical approach to formulation. ICG Pharma brings its pharmaceutical discipline to skin and personal care.',
  },
];

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Expertise', href: '/expertise/' },
  { label: 'Quality', href: '/quality/' },
  { label: 'Careers', href: '/careers/' },
];
