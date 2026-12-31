/** Owner-editable settings. This file is public: no email addresses, fees or customer details. */
export const site = {
  name: 'CIY',
  tagline: 'Chicken It Yourself',
  description:
    'Pick a chicken coop, see what it takes to build, and do it yourself or ask us to build it.',

  /**
   * Where the site is served. For a custom domain, set origin to it and base to '/'.
   */
  origin: 'https://kyletaylored.github.io',
  base: '/chicken-it-yourself/',

  serviceArea: { place: 'Denton, Texas', radiusMiles: 30 },

  /** 'request' shows "Request a build quote" and never a price. */
  buildPricing: 'request',

  /**
   * Where the quote form sends requests, such as 'https://quotes.example.workers.dev/'.
   * Quotes stay closed while it is empty. docs/QUOTE-SERVICE.md says what the service must do.
   */
  quoteEndpoint: '' as string,

  /** Keep search engines away until the pre-launch checks in PRD section 15 are done. */
  indexable: false,
} as const;
