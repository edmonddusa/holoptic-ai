// schema.org structured data (JSON-LD) for one page in one language. The
// build writes it into each pre-rendered page; search engines read it to
// show the company, the site name and breadcrumbs in their results.
//
// The company and its founder are the same entities as on holoptic.org and
// share its @id URLs, so search engines treat both sites as one company.
// Keep these details in step with src/i18n/structuredData.js there.

import { translator, SITE } from '../context/I18nContext';
import { LANGUAGES, localize } from './languages';

const MAIN = 'https://holoptic.org';
const ORG = `${MAIN}/#organization`;
const FOUNDER = `${MAIN}/#founder`;
const WEBSITE = `${SITE}/#website`;

const PAGE_TYPES = { '/': 'WebPage', '/pricing': 'WebPage', '/contact': 'ContactPage' };
const NAV_KEYS = { '/pricing': 'navPricing', '/contact': 'navContact' };

export function structuredData(lang, basePath, head) {
  const t = translator(lang);
  const url = (path) => SITE + localize(lang, path);

  const organization = {
    '@type': 'Organization',
    '@id': ORG,
    name: 'Holoptic',
    legalName: 'Holoptic Kft.',
    url: `${MAIN}/`,
    logo: { '@type': 'ImageObject', url: `${MAIN}/images/holoptic-logo-512.png`, width: 512, height: 512 },
    email: 'eddie@holoptic.org',
    address: { '@type': 'PostalAddress', addressLocality: 'Budapest', addressCountry: 'HU' },
    founder: { '@id': FOUNDER },
  };

  const founder = {
    '@type': 'Person',
    '@id': FOUNDER,
    name: 'Edmond Dusa',
    jobTitle: 'Founder',
    worksFor: { '@id': ORG },
    sameAs: ['https://www.linkedin.com/in/edmonddusa/', 'https://github.com/edmonddusa'],
  };

  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE,
    name: 'Holoptic Private AI',
    url: `${SITE}/`,
    inLanguage: LANGUAGES.map((l) => l.code),
    publisher: { '@id': ORG },
  };

  const webpage = {
    '@type': PAGE_TYPES[basePath] ?? 'WebPage',
    '@id': `${head.canonical}#webpage`,
    url: head.canonical,
    name: head.title,
    description: head.description,
    inLanguage: lang,
    isPartOf: { '@id': WEBSITE },
    about: { '@id': ORG },
    primaryImageOfPage: `${SITE}/assets/holoptic-ai-social.png`,
  };

  const graph = [organization, founder, website, webpage];

  // Home > This page, for Pricing and Contact.
  const navKey = NAV_KEYS[basePath];
  if (navKey) {
    const breadcrumb = {
      '@type': 'BreadcrumbList',
      '@id': `${head.canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('navHome'), item: url('/') },
        { '@type': 'ListItem', position: 2, name: t(navKey), item: head.canonical },
      ],
    };
    webpage.breadcrumb = { '@id': breadcrumb['@id'] };
    graph.push(breadcrumb);
  }

  // The services with their prices, as shown on the Pricing page: setup at a
  // fixed price, MCP servers at an hourly rate. The hardware price is an
  // estimate ("about €3,000"), so it stays text.
  if (basePath === '/pricing') {
    webpage.mainEntity = [
      {
        '@type': 'Service',
        name: t('pricingP1Title'),
        description: t('pricingP1Lead'),
        serviceType: 'Local AI system setup and hardening',
        provider: { '@id': ORG },
        areaServed: 'Worldwide',
        offers: {
          '@type': 'Offer',
          price: '600',
          priceCurrency: 'EUR',
          url: head.canonical,
        },
      },
      {
        '@type': 'Service',
        name: t('pricingP3Title'),
        description: t('pricingP3Lead'),
        serviceType: 'Custom MCP server development',
        provider: { '@id': ORG },
        areaServed: 'Worldwide',
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EUR',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '50',
            priceCurrency: 'EUR',
            unitCode: 'HUR',
          },
          url: head.canonical,
        },
      },
    ];
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
