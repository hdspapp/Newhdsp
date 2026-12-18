export type PageTab =
  | 'home'
  | 'categories'
  | 'group'
  | 'service'
  | 'verification'
  | 'areas'
  | 'salary-guide'
  | 'blogs'
  | 'blog-post'
  | 'about'
  | 'faqs'
  | 'contact'
  | 'assistant'
  | 'admin'
  | 'not-found';

export type CategoryGroupId = 'domestic-staff' | 'medical-home-care' | 'office-janitorial-staff';
export type ServiceCategoryId = 'maid' | 'cook' | 'driver' | 'nanny' | 'patient' | 'elderly' | 'office';

export interface BreadcrumbCrumb {
  name: string;
  path: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
  path: string;
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  schemaType?: 'WebPage' | 'CollectionPage' | 'FAQPage' | 'ContactPage' | 'AboutPage' | 'Article' | 'Service';
  breadcrumbs: BreadcrumbCrumb[];
  noindex?: boolean;
  serviceData?: {
    name: string;
    serviceType: string;
    description: string;
    salaryRange: string;
    faqs?: { q: string; a: string }[];
  };
  faqsList?: { q: string; a: string }[];
}

export interface CategoryGroupMeta {
  id: CategoryGroupId;
  path: string;
  title: string;
  romanHeading: string;
  shortName: string;
  urduTitle: string;
  tagline: string;
  serviceIds: ServiceCategoryId[];
}

export const CATEGORY_GROUPS: Record<CategoryGroupId, CategoryGroupMeta> = {
  'domestic-staff': {
    id: 'domestic-staff',
    path: '/domestic-staff',
    title: 'Domestic Home Staff Services in Karachi',
    romanHeading: 'Ghar Ke Liye Verified Domestic Staff',
    shortName: 'Domestic Staff',
    urduTitle: 'گھریلو عملہ (ماسی، کک، ڈرائیور، آیا)',
    tagline:
      'Verified house maids (masi), home cooks (bawarchi), family drivers, and infant nannies (aya) for Karachi homes with NADRA CNIC, Sindh Police clearance & 3 guarantors.',
    serviceIds: ['maid', 'cook', 'driver', 'nanny'],
  },
  'medical-home-care': {
    id: 'medical-home-care',
    path: '/medical-home-care',
    title: 'Medical & Elderly Home Care Services in Karachi',
    romanHeading: 'Mareez Aur Buzurgon Ki Dekh Bhal Staff',
    shortName: 'Medical & Elderly Care',
    urduTitle: 'مریض اور بزرگوں کی دیکھ بھال',
    tagline:
      'Trained male and female patient attendants, home nurses, and senior companions for 12-hour or 24/7 residential care in Karachi.',
    serviceIds: ['patient', 'elderly'],
  },
  'office-janitorial-staff': {
    id: 'office-janitorial-staff',
    path: '/office-janitorial-staff',
    title: 'Commercial & Office Support Staff in Karachi',
    romanHeading: 'Office Boy Aur Janitorial Staff Karachi',
    shortName: 'Office & Commercial',
    urduTitle: 'آفس بوائے اور کمرشل صفائی عملہ',
    tagline:
      'Punctual, police-cleared office boys, tea servers, and commercial janitors for corporate offices, clinics, and chambers across Karachi.',
    serviceIds: ['office'],
  },
};

export const SERVICE_PARENT_GROUP: Record<ServiceCategoryId, CategoryGroupId> = {
  maid: 'domestic-staff',
  cook: 'domestic-staff',
  driver: 'domestic-staff',
  nanny: 'domestic-staff',
  patient: 'medical-home-care',
  elderly: 'medical-home-care',
  office: 'office-janitorial-staff',
};

export const SERVICE_SLUGS: Record<ServiceCategoryId, string> = {
  maid: '/domestic-staff/house-maid',
  cook: '/domestic-staff/home-cook',
  driver: '/domestic-staff/family-driver',
  nanny: '/domestic-staff/babysitter-nanny',
  patient: '/medical-home-care/patient-attendant',
  elderly: '/medical-home-care/elderly-caregiver',
  office: '/office-janitorial-staff/office-boy-janitor',
};

export const SLUG_TO_SERVICE_ID: Record<string, ServiceCategoryId> = {
  '/domestic-staff/house-maid': 'maid',
  '/domestic-staff/home-cook': 'cook',
  '/domestic-staff/family-driver': 'driver',
  '/domestic-staff/babysitter-nanny': 'nanny',
  '/medical-home-care/patient-attendant': 'patient',
  '/medical-home-care/elderly-caregiver': 'elderly',
  '/office-janitorial-staff/office-boy-janitor': 'office',
};

export const LEGACY_REDIRECTS: Record<string, string> = {
  '/categories/maid': '/domestic-staff/house-maid',
  '/categories/cook': '/domestic-staff/home-cook',
  '/categories/driver': '/domestic-staff/family-driver',
  '/categories/nanny': '/domestic-staff/babysitter-nanny',
  '/categories/patient': '/medical-home-care/patient-attendant',
  '/categories/elderly': '/medical-home-care/elderly-caregiver',
  '/categories/office': '/office-janitorial-staff/office-boy-janitor',
  '/book': '/contact-us',
  '/areas': '/karachi-areas',
};

export function getPathForRoute(
  page: PageTab,
  param: string | null = null
): string {
  if (page === 'group' && param && param in CATEGORY_GROUPS) {
    return CATEGORY_GROUPS[param as CategoryGroupId].path;
  }
  if (page === 'service' && param) {
    if (param in SERVICE_SLUGS) {
      return SERVICE_SLUGS[param as ServiceCategoryId];
    }
    return param.startsWith('/') ? param : `/categories/${param}`;
  }
  if (page === 'blog-post' && param) {
    return `/blogs/${param}`;
  }
  switch (page) {
    case 'home':
      return '/';
    case 'categories':
      return '/categories';
    case 'verification':
      return '/verification';
    case 'areas':
      return '/karachi-areas';
    case 'salary-guide':
      return '/salary-guide';
    case 'blogs':
      return '/blogs';
    case 'about':
      return '/about-us';
    case 'faqs':
      return '/faqs';
    case 'contact':
      return '/contact-us';
    case 'assistant':
      return '/assistant';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

export interface ParsedRoute {
  page: PageTab;
  groupId: CategoryGroupId | null;
  serviceId: string | null;
  blogSlug?: string | null;
}

export function parseRouteFromPath(pathname: string): ParsedRoute {
  const clean = (pathname.split('?')[0].replace(/\/+$/, '') || '/').toLowerCase();

  if (clean === '/') {
    return { page: 'home', groupId: null, serviceId: null };
  }
  if (clean === '/categories') {
    return { page: 'categories', groupId: null, serviceId: null };
  }
  const groupMatch = (Object.values(CATEGORY_GROUPS) as CategoryGroupMeta[]).find(
    (g) => g.path === clean
  );
  if (groupMatch) {
    return { page: 'group', groupId: groupMatch.id, serviceId: null };
  }
  if (clean in SLUG_TO_SERVICE_ID) {
    const serviceId = SLUG_TO_SERVICE_ID[clean];
    return {
      page: 'service',
      groupId: SERVICE_PARENT_GROUP[serviceId],
      serviceId,
    };
  }
  // Support dynamically created CMS category URLs under group hubs or /categories/:slug
  for (const g of Object.values(CATEGORY_GROUPS) as CategoryGroupMeta[]) {
    if (clean.startsWith(`${g.path}/`)) {
      const slugPart = clean.slice(g.path.length + 1);
      if (slugPart && !slugPart.includes('/')) {
        return { page: 'service', groupId: g.id, serviceId: slugPart };
      }
    }
  }
  if (clean.startsWith('/categories/')) {
    const slugPart = clean.slice('/categories/'.length);
    if (slugPart && !slugPart.includes('/') && !(clean in LEGACY_REDIRECTS)) {
      return { page: 'service', groupId: 'domestic-staff', serviceId: slugPart };
    }
  }
  // Support legacy client-side fallback if accessed via history
  if (clean in LEGACY_REDIRECTS) {
    return parseRouteFromPath(LEGACY_REDIRECTS[clean]);
  }
  if (clean === '/blogs') {
    return { page: 'blogs', groupId: null, serviceId: null };
  }
  if (clean.startsWith('/blogs/')) {
    const slugPart = clean.slice('/blogs/'.length);
    if (slugPart && !slugPart.includes('/')) {
      return { page: 'blog-post', groupId: null, serviceId: null, blogSlug: slugPart };
    }
  }
  if (clean === '/verification') return { page: 'verification', groupId: null, serviceId: null };
  if (clean === '/karachi-areas') return { page: 'areas', groupId: null, serviceId: null };
  if (clean === '/salary-guide') return { page: 'salary-guide', groupId: null, serviceId: null };
  if (clean === '/about-us') return { page: 'about', groupId: null, serviceId: null };
  if (clean === '/faqs') return { page: 'faqs', groupId: null, serviceId: null };
  if (clean === '/contact-us') return { page: 'contact', groupId: null, serviceId: null };
  if (clean === '/assistant') return { page: 'assistant', groupId: null, serviceId: null };
  if (clean === '/admin') return { page: 'admin', groupId: null, serviceId: null };

  return { page: 'not-found', groupId: null, serviceId: null };
}

export const PAGE_SEO_MAP: Record<string, SeoConfig> = {
  home: {
    title: 'HDSP Karachi – Verified Maid, Cook, Driver & Home Care',
    description:
      'Karachi mein verified house maid (masi), cook (bawarchi), driver, babysitter & patient attendant hasil karein. NADRA & police cleared staff with 3 guarantors.',
    keywords:
      'house maid in Karachi, verified maid agency Karachi, Karachi mein verified masi kahan milegi, cook bawarchi salary in Pakistan, family driver Karachi, babysitter aya in Karachi, patient attendant Karachi, best domestic staff agency in Pakistan',
    path: '/',
    priority: '1.0',
    changefreq: 'weekly',
    schemaType: 'WebPage',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  categories: {
    title: 'All Domestic Staff Categories in Karachi & Pakistan | HDSP',
    description:
      'Apni requirement ke mutabiq domestic staff categories choose karein: Domestic Staff, Medical & Elderly Home Care, aur Commercial Office Staff in Karachi.',
    keywords:
      'domestic staff categories Karachi, maid ki salary in Karachi, cook rate in Pakistan, patient care charges Karachi, office boy salary Karachi',
    path: '/categories',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Staff Categories', path: '/categories' },
    ],
  },
  'domestic-staff': {
    title: 'Domestic Home Staff – Maid, Cook, Driver & Nanny Karachi | HDSP',
    description:
      'Karachi mein ghar ke liye police-verified house maid (masi), home cook (bawarchi), family driver aur babysitter (aya) hasil karein with 3 local guarantors.',
    keywords:
      'domestic home staff Karachi, house maid in Karachi, home cook bawarchi Karachi, family driver Karachi, babysitter nanny Karachi, ghar ka staff Pakistan',
    path: '/domestic-staff',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Staff Categories', path: '/categories' },
      { name: 'Domestic Staff', path: '/domestic-staff' },
    ],
  },
  'medical-home-care': {
    title: 'Medical & Elderly Home Care – Patient Nurse Karachi | HDSP',
    description:
      'Karachi mein mareez aur buzurgon ki dekh bhal ke liye trained patient attendant, home nurse aur elderly caregiver hasil karein 12h ya 24/7 shift par.',
    keywords:
      'medical home care Karachi, patient attendant in Karachi, home nursing services Karachi, elderly caregiver Karachi, buzurgon ki dekh bhal staff Pakistan',
    path: '/medical-home-care',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Staff Categories', path: '/categories' },
      { name: 'Medical & Elderly Care', path: '/medical-home-care' },
    ],
  },
  'office-janitorial-staff': {
    title: 'Commercial & Office Support – Office Boy & Janitor Karachi | HDSP',
    description:
      'Karachi corporate offices, clinics aur law firms ke liye police-verified office boys, tea servers aur janitorial staff hire karein with 3 guarantors.',
    keywords:
      'office boy in Karachi, corporate janitor staff Karachi, tea boy I.I. Chundrigar, verified office peon Shahrah e Faisal, commercial cleaning staff Pakistan',
    path: '/office-janitorial-staff',
    priority: '0.85',
    changefreq: 'weekly',
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Staff Categories', path: '/categories' },
      { name: 'Office & Commercial', path: '/office-janitorial-staff' },
    ],
  },
  verification: {
    title: '5-Step NADRA CNIC, Police & 3 Guarantors Verification | HDSP',
    description:
      'Hamari services kyun choose karein? HDSP Karachi verifies maids, cooks & drivers via NADRA biometric CNIC check, Sindh Police clearance & 3 local guarantors.',
    keywords:
      'police verified maid Karachi, NADRA verified domestic staff Pakistan, 3 guarantors maid agency Karachi, CPLC verified helper, safe domestic staffing DHA Karachi',
    path: '/verification',
    priority: '0.85',
    changefreq: 'monthly',
    schemaType: 'WebPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Verification Protocol', path: '/verification' },
    ],
  },
  areas: {
    title: 'Karachi Service Areas – DHA, Clifton, Gulshan & Bahria | HDSP',
    description:
      'Karachi mein verified staff kahan milega? 2–6 ghante mein interviews across DHA, Clifton, PECHS, Gulshan-e-Iqbal, Jauhar, North Nazimabad & Bahria Town.',
    keywords:
      'maid in DHA Karachi, maid in Clifton Karachi, cook in PECHS Gulshan, domestic staff Bahria Town Karachi, Karachi mein maid kahan milegi',
    path: '/karachi-areas',
    priority: '0.85',
    changefreq: 'weekly',
    schemaType: 'WebPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Karachi Service Areas', path: '/karachi-areas' },
    ],
  },
  'salary-guide': {
    title: 'Domestic Staff Salary Guide 2026 – Maid & Cook Rates Pakistan',
    description:
      'Karachi aur Pakistan mein 2026 house maid (masi), bawarchi (cook), driver, aya aur patient nurse ki monthly salary rates aur hiring guide.',
    keywords:
      'maid salary in Karachi 2026, cook ki salary in Pakistan, driver salary in Karachi, patient nurse charges Karachi, live in maid rates Pakistan',
    path: '/salary-guide',
    priority: '0.85',
    changefreq: 'monthly',
    schemaType: 'Article',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Salary & Hiring Guide', path: '/salary-guide' },
    ],
  },
  about: {
    title: 'About HDSP Karachi – Trusted Domestic Staff Agency in Pakistan',
    description:
      'Learn about HDSP (Home Domestic Service Provider) at Defence Mall, DHA Phase 1 Karachi — our mission, verification standards, and transparent hiring model.',
    keywords:
      'about HDSP Karachi, Home Domestic Service Provider DHA Phase 1, Defence Mall domestic agency, trusted maid agency in Pakistan',
    path: '/about-us',
    priority: '0.8',
    changefreq: 'monthly',
    schemaType: 'AboutPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about-us' },
    ],
  },
  faqs: {
    title: 'Domestic Staff FAQs – Maid & Cook Hiring Pakistan | HDSP',
    description:
      'Karachi mein masi, bawarchi, driver ya patient nurse hire karne se mutaliq sawal jawab: salary rates, 3 guarantors, trial meals & replacement policy.',
    keywords:
      'maid hiring FAQ Karachi, Karachi mein verified masi kaise hire karein, maid ki price in Pakistan, live in maid holidays Pakistan',
    path: '/faqs',
    priority: '0.8',
    changefreq: 'monthly',
    schemaType: 'FAQPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'FAQs', path: '/faqs' },
    ],
  },
  contact: {
    title: 'Contact Us & Book Verified Staff Online in Karachi | HDSP',
    description:
      'Mazeed maloomat ya staff booking ke liye online form fill karein ya WhatsApp 0303 0230847 par rabta karein. Visit Office UF-61, Defence Mall DHA Phase 1.',
    keywords:
      'contact HDSP Karachi, book maid online Karachi, Defence Mall DHA Phase 1 domestic agency, 0303 0230847 WhatsApp maid service',
    path: '/contact-us',
    priority: '0.9',
    changefreq: 'monthly',
    schemaType: 'ContactPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact & Book Staff', path: '/contact-us' },
    ],
  },
  assistant: {
    title: 'HDSP AI Assistant – English & Urdu Staff Hiring Help',
    description:
      'English, Urdu ya Roman Urdu mein HDSP Assistant se maid, cook, driver & nurse ki salary, verification aur Karachi dispatch timing poochein.',
    keywords:
      'HDSP assistant Karachi, Roman Urdu domestic staff help, maid salary inquiry Karachi WhatsApp',
    path: '/assistant',
    priority: '0.7',
    changefreq: 'monthly',
    schemaType: 'WebPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'AI Assistant', path: '/assistant' },
    ],
  },
  blogs: {
    title: 'Domestic Staff Hiring Blog & Guides – Karachi Pakistan | HDSP',
    description:
      'Karachi mein house maid (masi), bawarchi, driver aur home nurse hire karne ki safety guides, 2026 salary updates, aur expert tips English aur Roman English mein.',
    keywords:
      'HDSP Karachi blog, verified maid hiring tips Pakistan, domestic staff salary guide 2026 Karachi, home nursing guide Karachi',
    path: '/blogs',
    priority: '0.85',
    changefreq: 'weekly',
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blogs & Guides', path: '/blogs' },
    ],
  },
  'blog-post': {
    title: 'HDSP Karachi Staffing Guide | Blog Article',
    description:
      'Practical tips and verification guidance for hiring trusted domestic staff, cooks, drivers, and home nurses in Karachi, Pakistan.',
    keywords: 'HDSP Karachi blog article, domestic staff Pakistan',
    path: '/blogs',
    priority: '0.8',
    changefreq: 'monthly',
    schemaType: 'Article',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blogs', path: '/blogs' },
    ],
  },
  admin: {
    title: 'Admin Dashboard | HDSP Karachi',
    description: 'HDSP Content Management Dashboard',
    keywords: 'HDSP Admin',
    path: '/admin',
    priority: '0.1',
    changefreq: 'monthly',
    noindex: true,
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  'not-found': {
    title: 'Page Not Found (404) | HDSP Karachi',
    description:
      'The requested page could not be found. Browse HDSP Karachi domestic staff categories, verification standards, or contact our Defence Mall desk.',
    keywords: 'HDSP Karachi',
    path: '/404',
    priority: '0.1',
    changefreq: 'monthly',
    noindex: true,
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
};

export const CATEGORY_SEO_MAP: Record<ServiceCategoryId, SeoConfig> = {
  maid: {
    title: 'Verified House Maid in Karachi (Masi) – 24h & Day | HDSP',
    description:
      'Karachi mein verified house maid (masi) hasil karein for 24/7 live-in or day cleaning, mopping & laundry. Rs. 25,000–40,000/mo with 3 guarantors.',
    keywords:
      'house maid in Karachi, 24 hour live in maid Karachi, verified masi in DHA Clifton, maid ki price in Karachi, Karachi mein masi kahan milegi',
    path: '/domestic-staff/house-maid',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Domestic Staff', path: '/domestic-staff' },
      { name: 'House Maid (Masi)', path: '/domestic-staff/house-maid' },
    ],
  },
  cook: {
    title: 'Hire Verified Home Cook & Bawarchi in Karachi | HDSP',
    description:
      'Karachi mein experienced Pakistani, Desi, Chinese & Continental home cook (bawarchi) hire karein. Trial meal, medical check & 3 local guarantors.',
    keywords:
      'home cook in Karachi, bawarchi service DHA Clifton, female cook in Karachi, cook ki salary in Pakistan, ghar ka bawarchi Karachi',
    path: '/domestic-staff/home-cook',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Domestic Staff', path: '/domestic-staff' },
      { name: 'Cook & Home Chef', path: '/domestic-staff/home-cook' },
    ],
  },
  driver: {
    title: 'Verified Family Driver in Karachi (LTV/HTV) | HDSP',
    description:
      'Karachi mein licensed aur police-verified family driver hire karein for school pick-and-drop & daily commutes. LTV/HTV checked with 3 local guarantors.',
    keywords:
      'family driver in Karachi, verified driver DHA Clifton, private car driver salary Karachi, Karachi mein driver ki salary, school pick and drop driver Karachi',
    path: '/domestic-staff/family-driver',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Domestic Staff', path: '/domestic-staff' },
      { name: 'Family & Executive Driver', path: '/domestic-staff/family-driver' },
    ],
  },
  nanny: {
    title: 'Verified Babysitter & Infant Nanny in Karachi | HDSP',
    description:
      'Karachi mein police-verified babysitter aur newborn nanny (aya) hasil karein for feeding, bottle sterilization & child safety. Live-in & day shifts.',
    keywords:
      'babysitter in Karachi, infant nanny DHA Clifton, bachon ki aya Karachi, trained daycare nanny Pakistan, newborn baby nurse Karachi',
    path: '/domestic-staff/babysitter-nanny',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Domestic Staff', path: '/domestic-staff' },
      { name: 'Babysitter & Infant Nanny', path: '/domestic-staff/babysitter-nanny' },
    ],
  },
  patient: {
    title: 'Patient Attendant & Home Nurse in Karachi 24/7 | HDSP',
    description:
      'Karachi mein trained male aur female patient attendant aur home nurse hasil karein for post-surgery care, stroke recovery & vitals monitoring.',
    keywords:
      'patient attendant in Karachi, home nursing services Karachi, male nurse at home Karachi, female patient caregiver DHA Clifton, mareez ki dekh bhal staff Karachi',
    path: '/medical-home-care/patient-attendant',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Medical & Elderly Care', path: '/medical-home-care' },
      { name: 'Patient Attendant & Home Nurse', path: '/medical-home-care/patient-attendant' },
    ],
  },
  elderly: {
    title: 'Elderly Caregiver & Senior Companion Karachi | HDSP',
    description:
      'Karachi mein buzurgon ki dekh bhal ke liye respectful elderly caregiver hasil karein. Mobility support, medication reminders & 3 local guarantors.',
    keywords:
      'elderly care at home Karachi, senior caregiver Pakistan, buzurgon ki dekh bhal Karachi, 24 hour companion for parents DHA Clifton',
    path: '/medical-home-care/elderly-caregiver',
    priority: '0.9',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Medical & Elderly Care', path: '/medical-home-care' },
      { name: 'Elderly Caregiver', path: '/medical-home-care/elderly-caregiver' },
    ],
  },
  office: {
    title: 'Office Boy & Janitorial Staff in Karachi | HDSP',
    description:
      'Karachi offices, clinics aur law chambers ke liye police-verified office boys, tea servers aur janitorial staff hire karein affordable salary rates par.',
    keywords:
      'office boy in Karachi, corporate janitor staff I.I. Chundrigar, tea boy Shahrah e Faisal, verified office peon Karachi, office boy salary Pakistan',
    path: '/office-janitorial-staff/office-boy-janitor',
    priority: '0.85',
    changefreq: 'weekly',
    schemaType: 'Service',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Office & Commercial', path: '/office-janitorial-staff' },
      { name: 'Office Boy & Janitor', path: '/office-janitorial-staff/office-boy-janitor' },
    ],
  },
};

export function getAllPublicRoutes(): SeoConfig[] {
  return [
    PAGE_SEO_MAP.home,
    PAGE_SEO_MAP.categories,
    PAGE_SEO_MAP['domestic-staff'],
    CATEGORY_SEO_MAP.maid,
    CATEGORY_SEO_MAP.cook,
    CATEGORY_SEO_MAP.driver,
    CATEGORY_SEO_MAP.nanny,
    PAGE_SEO_MAP['medical-home-care'],
    CATEGORY_SEO_MAP.patient,
    CATEGORY_SEO_MAP.elderly,
    PAGE_SEO_MAP['office-janitorial-staff'],
    CATEGORY_SEO_MAP.office,
    PAGE_SEO_MAP.verification,
    PAGE_SEO_MAP.areas,
    PAGE_SEO_MAP['salary-guide'],
    PAGE_SEO_MAP.blogs,
    PAGE_SEO_MAP.about,
    PAGE_SEO_MAP.faqs,
    PAGE_SEO_MAP.contact,
    PAGE_SEO_MAP.assistant,
  ];
}

export function getSeoConfigForPath(pathname: string): { config: SeoConfig; is404: boolean } {
  const parsed = parseRouteFromPath(pathname);
  if (parsed.page === 'not-found') {
    return { config: PAGE_SEO_MAP['not-found'], is404: true };
  }
  if (parsed.page === 'service' && parsed.serviceId) {
    if (parsed.serviceId in CATEGORY_SEO_MAP) {
      return { config: CATEGORY_SEO_MAP[parsed.serviceId as ServiceCategoryId], is404: false };
    }
    const cleanTitle = parsed.serviceId
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return {
      config: {
        ...PAGE_SEO_MAP.categories,
        title: `${cleanTitle} Services in Karachi | HDSP`,
        path: pathname,
      },
      is404: false,
    };
  }
  if (parsed.page === 'group' && parsed.groupId) {
    return { config: PAGE_SEO_MAP[parsed.groupId], is404: false };
  }
  if (parsed.page === 'blog-post' && parsed.blogSlug) {
    return {
      config: {
        ...PAGE_SEO_MAP['blog-post'],
        path: `/blogs/${parsed.blogSlug}`,
      },
      is404: false,
    };
  }
  return { config: PAGE_SEO_MAP[parsed.page] || PAGE_SEO_MAP.home, is404: false };
}

export function buildSchemaGraphJson(
  config: SeoConfig,
  origin: string,
  extra?: {
    serviceData?: SeoConfig['serviceData'];
    faqsList?: SeoConfig['faqsList'];
  }
): string {
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((b, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: b.name,
        item: `${origin}${b.path}`,
      })),
    },
  ];

  const svc = extra?.serviceData || config.serviceData;
  if (svc) {
    graph.push({
      '@type': 'Service',
      name: svc.name,
      serviceType: svc.serviceType,
      description: svc.description,
      areaServed: {
        '@type': 'City',
        name: 'Karachi',
      },
      provider: {
        '@type': 'EmploymentAgency',
        name: 'HDSP - Home Domestic Service Provider',
        telephone: '+92-303-0230847',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Office UF-61, Defence Mall, DHA Phase 1',
          addressLocality: 'Karachi',
          addressCountry: 'PK',
        },
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        description: svc.salaryRange,
        availability: 'https://schema.org/InStock',
      },
    });
  }

  const faqs = extra?.faqsList || svc?.faqs;
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}

function setMetaTag(selector: string, attrName: 'name' | 'property', attrVal: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyRouteSeo(
  config: SeoConfig,
  extra?: {
    serviceData?: SeoConfig['serviceData'];
    faqsList?: SeoConfig['faqsList'];
  }
) {
  if (typeof document === 'undefined') return;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://hdsp.pk';
  const fullUrl = `${origin}${config.path}`;

  document.title = config.title;
  setMetaTag('meta[name="description"]', 'name', 'description', config.description);
  setMetaTag('meta[name="keywords"]', 'name', 'keywords', config.keywords);
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    config.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', config.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', config.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', config.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', config.description);
  setCanonicalLink(fullUrl);

  let scriptEl = document.getElementById('hdsp-page-schema') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'hdsp-page-schema';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = buildSchemaGraphJson(config, origin, extra);
}
