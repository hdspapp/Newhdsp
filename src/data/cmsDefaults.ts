import { categoryImages } from '../assets/images/index';

export type CategoryGroupKey = 'domestic' | 'medical' | 'commercial';
export type ReviewZoneKey = 'dha-clifton' | 'gulshan-jauhar' | 'pechs-malir' | 'bahria-nazimabad';

export interface CmsCategoryShift {
  name: string;
  hours: string;
  salary: string;
  details: string;
}

export interface CmsCategoryFaq {
  q: string;
  a: string;
}

export interface CmsCategory {
  id: string;
  slug: string;
  title: string;
  urdu: string;
  categoryGroup: CategoryGroupKey;
  timing: string;
  salary: string;
  desc: string;
  overview: string;
  duties: string[];
  qualifications: string[];
  shifts: CmsCategoryShift[];
  roleVerifications: string[];
  faq: CmsCategoryFaq[];
  image: string;
  tag: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CmsReview {
  id: string;
  language: 'English' | 'Roman English';
  clientName: string;
  initials: string;
  avatarBg: string;
  area: string;
  zone: ReviewZoneKey;
  serviceHired: string;
  rating: number;
  quoteHighlight: string;
  reviewText: string;
  verificationBadges: string[];
  isVisible: boolean;
  sortOrder: number;
}

export interface CmsBlogPost {
  id: string;
  slug: string;
  title: string;
  urduTitle: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage: string;
  authorName: string;
  readTime: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  createdAt?: string;
}

export interface CmsPricingItem {
  id: string;
  serviceId: string;
  roleTitle: string;
  romanQuery: string;
  liveInRate: string;
  fullTimeRate: string;
  partTimeRate: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface CmsSiteSettings {
  phoneDisplay: string;
  phoneRaw: string;
  whatsappIntl: string;
  email: string;
  officeAddress: string;
  workingHours: string;
  seededCategories: boolean;
  seededReviews: boolean;
  seededPricing: boolean;
  seededBlogs: boolean;
}

export function toSlug(input: string, maxLen = 80): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/, '');
  return cleaned || 'item';
}

export function isSafeUrlOrPath(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('/');
}

export function sanitizeImageUrl(url: string, fallback = ''): string {
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed.slice(0, 500);
  }
  return fallback;
}

export function computeInitials(name: string): string {
  const parts = name
    .replace(/^(Mrs\.|Mr\.|Dr\.|Begum|Syed)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'HC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase().slice(0, 4);
}

export function normalizePhoneNumbers(display: string): {
  phoneDisplay: string;
  phoneRaw: string;
  whatsappIntl: string;
} {
  const cleanDisplay = display.trim().slice(0, 30) || '0303 0230847';
  const digits = cleanDisplay.replace(/\D/g, '');
  const phoneRaw = digits.slice(0, 20) || '03030230847';
  let whatsappIntl = phoneRaw;
  if (whatsappIntl.startsWith('0')) {
    whatsappIntl = `92${whatsappIntl.slice(1)}`;
  } else if (!whatsappIntl.startsWith('92') && whatsappIntl.length === 10) {
    whatsappIntl = `92${whatsappIntl}`;
  }
  return {
    phoneDisplay: cleanDisplay,
    phoneRaw,
    whatsappIntl: whatsappIntl.slice(0, 25),
  };
}

export const DEFAULT_SITE_SETTINGS: CmsSiteSettings = {
  phoneDisplay: '0303 0230847',
  phoneRaw: '03030230847',
  whatsappIntl: '923030230847',
  email: 'hdsp1285@gmail.com',
  officeAddress: 'Office UF-61, Defence Mall, DHA Phase 1, Karachi, Pakistan',
  workingHours: 'Mon–Sat 9:00 AM – 9:00 PM (WhatsApp 24/7)',
  seededCategories: false,
  seededReviews: false,
  seededPricing: false,
  seededBlogs: false,
};

export const BUILTIN_CATEGORY_PATHS: Record<string, string> = {
  maid: '/domestic-staff/house-maid',
  cook: '/domestic-staff/home-cook',
  driver: '/domestic-staff/family-driver',
  nanny: '/domestic-staff/babysitter-nanny',
  patient: '/medical-home-care/patient-attendant',
  elderly: '/medical-home-care/elderly-caregiver',
  office: '/office-janitorial-staff/office-boy-janitor',
};

export const GROUP_PREFIX_BY_TYPE: Record<CategoryGroupKey, string> = {
  domestic: '/domestic-staff',
  medical: '/medical-home-care',
  commercial: '/office-janitorial-staff',
};

export function getCategoryUrl(cat: Pick<CmsCategory, 'id' | 'slug' | 'categoryGroup'>): string {
  if (cat.id in BUILTIN_CATEGORY_PATHS) {
    return BUILTIN_CATEGORY_PATHS[cat.id];
  }
  const prefix = GROUP_PREFIX_BY_TYPE[cat.categoryGroup] || '/domestic-staff';
  return `${prefix}/${cat.slug || cat.id}`;
}

export const DEFAULT_CATEGORIES: CmsCategory[] = [
  {
    id: 'maid',
    slug: 'house-maid',
    title: 'House Maid (Masi)',
    urdu: 'گھریلو ملازمہ / ماسی',
    categoryGroup: 'domestic',
    timing: 'Live-In (24/7) or Full-Time',
    salary: 'Rs. 25,000 – 40,000 / mo',
    desc: 'Trained, verified domestic maids for thorough dusting, mopping, laundry, utensil washing, and daily home upkeep.',
    overview:
      'At HDSP, our house maids (masis) are trained in thorough household sanitation, respect for privacy, and modern cleaning standards. Whether you need a 24/7 live-in maid in DHA or a morning shift helper in Gulshan, every candidate is thoroughly pre-screened with NADRA biometric CNIC verification, local police clearance, and three verified local guarantors before placement.',
    duties: [
      'Daily dusting, floor broom & wet mopping with disinfectants',
      'Dishwashing and kitchen counter sanitation',
      'Washing, drying & folding clothes',
      'Bathroom deep cleaning and bed making',
    ],
    qualifications: [
      'Minimum 2 to 7 years verifiable domestic housekeeping experience',
      'Mandatory original NADRA CNIC with biometric verification on file',
      'Sindh Police clearance certificate and clean CPLC background record',
    ],
    shifts: [
      {
        name: 'Live-In (24/7 Residential)',
        hours: '24 Hours (Residential staying at your home)',
        salary: 'Rs. 25,000 – 40,000 / month',
        details: 'Employer provides private room, 3 daily meals, and 2–4 days off per month.',
      },
      {
        name: 'Full-Time Day Shift',
        hours: '8 to 10 Hours daily (e.g. 9:00 AM – 6:00 PM)',
        salary: 'Rs. 22,000 – 32,000 / month',
        details: 'Daily commute. Lunch and morning tea customarily provided by the family.',
      },
      {
        name: 'Part-Time Morning / Evening',
        hours: '3 to 5 Hours (Specific tasks like dusting, mopping & utensils)',
        salary: 'Rs. 15,000 – 22,000 / month',
        details: 'Best for smaller apartments or routine daily cleaning.',
      },
    ],
    roleVerifications: [
      'NADRA CNIC Biometric inspection & permanent home address confirmation',
      'Sindh Police Station criminal record clearance check',
      '3 Registered local Karachi guarantors with signed legal affidavits',
      '100% Free replacement guarantee within placement contract period',
    ],
    faq: [
      {
        q: 'How fast can a live-in maid start working in Karachi?',
        a: 'We usually shortlist and arrange candidate interviews within 24 to 48 hours for areas like DHA, Clifton, Gulshan, and PECHS.',
      },
      {
        q: 'What if the maid is unable to adjust to our home routine?',
        a: 'HDSP provides a complete replacement guarantee within the agreed contract period.',
      },
    ],
    image: categoryImages.maid,
    tag: 'Most Requested',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'cook',
    slug: 'home-cook',
    title: 'Cook & Home Chef',
    urdu: 'باورچی / کک',
    categoryGroup: 'domestic',
    timing: 'Live-In, Full-Time or Part-Time',
    salary: 'Rs. 32,000 – 55,000 / mo',
    desc: 'Skilled cooks for hygienic, delicious Pakistani dishes (Biryani, Qorma, Karahi, Roti/Paratha), Chinese, and special diet meals.',
    overview:
      'HDSP provides experienced male and female cooks skilled in Pakistani family meals, baking, BBQ, Chinese, and dietary requirements. Every cook undergoes a practical cooking assessment and food hygiene review to guarantee delicious and safe dining for your family.',
    duties: [
      'Fresh breakfast, lunch and dinner preparation',
      'Grocery inventory & pantry management',
      'Hygienic kitchen upkeep & food storage',
      'Diabetic, low-sodium & children meals',
    ],
    qualifications: [
      'Minimum 3 to 10 years experience cooking for residential families in Karachi',
      'Strong hygiene practices and food safety awareness',
      'Mandatory CNIC verification and Sindh Police clearance on record',
    ],
    shifts: [
      {
        name: 'Live-In Cook (24/7 Residential)',
        hours: 'Residential cook available for all household meal times',
        salary: 'Rs. 35,000 – 55,000 / month',
        details: 'Includes room, food, and 2–4 days off per month.',
      },
      {
        name: 'Full-Time Day Cook',
        hours: '8 to 10 Hours (Prepares lunch, dinner and afternoon tea)',
        salary: 'Rs. 30,000 – 45,000 / month',
        details: 'Non-residential. Arrives in morning and leaves after dinner prep.',
      },
      {
        name: 'Part-Time (Single or Double Meal)',
        hours: '3 to 5 Hours daily',
        salary: 'Rs. 18,000 – 28,000 / month',
        details: 'Cost-effective for working couples or smaller families.',
      },
    ],
    roleVerifications: [
      'Hands-on trial cooking test or recipe interview at recruitment desk',
      'Medical screening for food safety',
      '3 local guarantors with verified contact numbers and CNIC photocopies',
    ],
    faq: [
      {
        q: 'Can we conduct a trial cooking test before finalizing?',
        a: 'Yes, HDSP encourages a one-meal trial cooking session at your home or our Defence Mall office.',
      },
    ],
    image: categoryImages.cook,
    tag: 'Family Favorite',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'driver',
    slug: 'family-driver',
    title: 'Family & Executive Driver',
    urdu: 'فیملی ڈرائیور',
    categoryGroup: 'domestic',
    timing: 'Full-Time (10–12 Hours)',
    salary: 'Rs. 30,000 – 48,000 / mo',
    desc: 'Punctual, polite chauffeurs for school pickup/drop, office commutes, grocery runs, and city errands.',
    overview:
      'HDSP provides verified family chauffeurs who have passed traffic police license checks, route familiarity assessments, and complete background checks across Karachi.',
    duties: [
      'Safe defensive driving in Karachi traffic',
      'Punctual school, college & office commutes',
      'Vehicle fluid check, tire pressure & car wash',
      'Verified driving license with clean traffic record',
    ],
    qualifications: [
      'Valid driving license (LTV / HTV) verified with Karachi Traffic Police',
      'Minimum 5 years driving experience with automatic and manual vehicles',
      'Clean traffic accident record and zero criminal background',
    ],
    shifts: [
      {
        name: 'Full-Time Day Shift',
        hours: '10 to 12 Hours daily (e.g. 7:30 AM – 7:30 PM)',
        salary: 'Rs. 30,000 – 45,000 / month',
        details: 'Standard shift covering school commute and office return.',
      },
      {
        name: 'Live-In Family Driver',
        hours: 'Residential driver with accommodation provided',
        salary: 'Rs. 32,000 – 48,000 / month',
        details: 'Available for late night airport runs or early morning requirements.',
      },
    ],
    roleVerifications: [
      'Karachi Traffic Police driving license validation',
      'Practical driving skills and Karachi route familiarity test',
      'Sindh Police & CPLC criminal record clearance certificate',
      '3 local guarantors with physical address verification',
    ],
    faq: [
      {
        q: 'Can the driver drive luxury automatic cars and SUVs?',
        a: 'Yes, our drivers are experienced with automatic sedans, Japanese crossovers, and SUVs.',
      },
    ],
    image: categoryImages.driver,
    tag: 'Verified License',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'nanny',
    slug: 'babysitter-nanny',
    title: 'Babysitter & Infant Nanny',
    urdu: 'بے بی سٹر / آیا',
    categoryGroup: 'domestic',
    timing: 'Live-In or Day Shift',
    salary: 'Rs. 30,000 – 45,000 / mo',
    desc: 'Warm, patient, and hygienic female caregivers for newborns, toddlers, and young kids.',
    overview:
      'HDSP connects families with kind, motherly, and pre-screened babysitters and nannies who ensure your child is safe, clean, well-fed, and happily engaged.',
    duties: [
      'Feeding, formula milk preparation & sterilization',
      'Diapering, sponge bath, dressing & grooming',
      'Educational indoor playtime & nap supervision',
      'Active safety monitoring around the home',
    ],
    qualifications: [
      'Prior proven experience caring for infants and toddlers in private homes',
      'High standard of personal cleanliness and gentle communication',
      'NADRA biometric CNIC verification and Sindh Police clearance on file',
    ],
    shifts: [
      {
        name: 'Live-In Nanny (24/7 Residential)',
        hours: '24 Hours residential stay',
        salary: 'Rs. 32,000 – 45,000 / month',
        details: 'Includes room and meals for around-the-clock childcare.',
      },
      {
        name: 'Full-Time Day Nanny',
        hours: '8 to 10 Hours daily',
        salary: 'Rs. 28,000 – 38,000 / month',
        details: 'Daytime childcare while parents are at work.',
      },
    ],
    roleVerifications: [
      'Thorough identity check & permanent home address inspection',
      'Health checkup ensuring zero communicable conditions',
      '3 local guarantors with verified contact numbers',
    ],
    faq: [
      {
        q: 'Can the nanny also help with baby food cooking and laundry?',
        a: 'Yes, our babysitters manage sterilizing bottles, baby food prep, and baby clothes.',
      },
    ],
    image: categoryImages.nanny,
    tag: 'Child Care',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'patient',
    slug: 'patient-attendant',
    title: 'Patient Attendant & Home Nurse',
    urdu: 'مریض کی دیکھ بھال / ہوم نرس',
    categoryGroup: 'medical',
    timing: '12h Day / 12h Night / 24h Live-In',
    salary: 'Rs. 40,000 – 65,000 / mo',
    desc: 'Qualified male & female attendants for bedridden patients, stroke, paralysis, post-surgery care, and vitals monitoring.',
    overview:
      'HDSP provides trained male and female patient attendants experienced in vital signs tracking, medication schedules, bedsore prevention, catheter hygiene, and mobility support.',
    duties: [
      'Vital signs tracking (BP, Sugar, Pulse, SpO2)',
      'Timely medication as prescribed by doctor',
      'Bed sore prevention, diaper changing & sponge bath',
      'Wheelchair transfer, mobility & feeding aid',
    ],
    qualifications: [
      'Certified Patient Care Attendant diploma or nursing assistant training',
      'Minimum 2 to 6 years clinical or private home patient care experience',
      'Mandatory CNIC verification, police record clearance, and health screening',
    ],
    shifts: [
      {
        name: '24-Hour Live-In Patient Care',
        hours: '24/7 Dedicated residential patient care',
        salary: 'Rs. 45,000 – 65,000 / month',
        details: 'Continuous day and night bedside care.',
      },
      {
        name: '12-Hour Day / Night Shift',
        hours: '12 Hours daily shift',
        salary: 'Rs. 35,000 – 50,000 / month',
        details: 'Focused daytime or night supervision and vitals monitoring.',
      },
    ],
    roleVerifications: [
      'Verification of patient care certificate or nursing training',
      'Police station verification and CPLC background clearance',
      '3 local guarantors on signed legal affidavits',
    ],
    faq: [
      {
        q: 'Do you provide male attendants for male patients?',
        a: 'Yes, we provide both male attendants and female nurses according to family preference.',
      },
    ],
    image: categoryImages.patient,
    tag: 'Medical Support',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'elderly',
    slug: 'elderly-caregiver',
    title: 'Elderly Caregiver & Companion',
    urdu: 'بزرگوں کی دیکھ بھال',
    categoryGroup: 'medical',
    timing: 'Live-In or Full-Time',
    salary: 'Rs. 35,000 – 55,000 / mo',
    desc: 'Respectful, gentle caregivers providing companionship, walking assistance, and daily medication reminders for seniors.',
    overview:
      'HDSP provides trained caregivers who assist senior citizens with walking, wheelchair mobility, bathroom safety, timely medicine reminders, and respectful daily companionship.',
    duties: [
      'Assisting with walking, transfers & bathroom',
      'Accompanying to park strolls and clinic visits',
      'Friendly companionship & conversation',
      'Hydration and timely medicine schedule',
    ],
    qualifications: [
      'Patient, gentle, and respectful demeanor toward elderly individuals',
      'Minimum 2 years experience working with senior citizens',
      'Verified NADRA CNIC and Sindh Police clearance certificate',
    ],
    shifts: [
      {
        name: 'Live-In Senior Caregiver (24/7)',
        hours: '24 Hours residential stay with elderly person',
        salary: 'Rs. 38,000 – 55,000 / month',
        details: 'Continuous supervision day and night.',
      },
      {
        name: 'Full-Day Shift (10–12 Hours)',
        hours: 'Daytime companion (e.g. 8:00 AM – 7:00 PM)',
        salary: 'Rs. 30,000 – 42,000 / month',
        details: 'Assists senior throughout the day while family members are at work.',
      },
    ],
    roleVerifications: [
      'Interview on empathy, patience, and senior mobility handling',
      'Police clearance check and NADRA biometric verification',
      '3 local registered guarantors on signed legal affidavits',
    ],
    faq: [
      {
        q: 'Can the caregiver accompany our elderly parents on clinic visits?',
        a: 'Yes, the caregiver can travel with your senior parents to clinic checkups and evening walks.',
      },
    ],
    image: categoryImages.elderly,
    tag: 'Senior Care',
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'office',
    slug: 'office-boy-janitor',
    title: 'Office Boy & Janitor',
    urdu: 'آفس بوائے و صفائی عملہ',
    categoryGroup: 'commercial',
    timing: 'Full-Time Business Hours',
    salary: 'Rs. 28,000 – 38,000 / mo',
    desc: 'Reliable office boys for corporate offices, clinics, law firms, and commercial establishments in Karachi.',
    overview:
      'HDSP provides punctual office assistants who manage corporate hospitality, serve tea and coffee, maintain pristine office cleanliness, and handle bank and postal errands in Karachi.',
    duties: [
      'Serving tea, water & refreshments to staff and guests',
      'Daily office dusting, vacuuming & trash disposal',
      'Restroom cleaning and hygiene upkeep',
      'Filing, photocopies, bank & outdoor errands',
    ],
    qualifications: [
      'Basic literacy to read addresses and documents',
      'Neat corporate presentation and hospitality etiquette',
      'Clean background check with Karachi Police and 3 local guarantors',
    ],
    shifts: [
      {
        name: 'Standard Business Hours',
        hours: '9:00 AM to 6:00 PM (Monday to Saturday)',
        salary: 'Rs. 28,000 – 38,000 / month',
        details: 'Corporate full-time office boy for day-to-day operations.',
      },
      {
        name: 'Evening / Clinic Shift',
        hours: '2:00 PM to 10:00 PM',
        salary: 'Rs. 26,000 – 34,000 / month',
        details: 'Ideal for medical clinics and evening consultancies.',
      },
    ],
    roleVerifications: [
      'HR interview on corporate etiquette, cleanliness, and punctuality',
      'Police clearance record check & NADRA verification',
      '3 local guarantors with signed legal affidavits',
    ],
    faq: [
      {
        q: 'Can the office boy handle outdoor errands and bank runs?',
        a: 'Yes, our office assistants are experienced with Karachi routes and local errands.',
      },
    ],
    image: categoryImages.office,
    tag: 'Commercial',
    isActive: true,
    sortOrder: 7,
  },
];

export const DEFAULT_PRICING: CmsPricingItem[] = [
  {
    id: 'maid',
    serviceId: 'maid',
    roleTitle: 'House Maid (Masi / Cleaner)',
    romanQuery: 'Karachi mein 24 ghante ki masi ki price',
    liveInRate: 'Rs. 25,000 – 40,000',
    fullTimeRate: 'Rs. 22,000 – 32,000',
    partTimeRate: 'Rs. 15,000 – 22,000',
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'cook',
    serviceId: 'cook',
    roleTitle: 'Home Cook & Chef (Bawarchi)',
    romanQuery: 'Experienced bawarchi / cook salary in Pakistan',
    liveInRate: 'Rs. 35,000 – 55,000',
    fullTimeRate: 'Rs. 30,000 – 45,000',
    partTimeRate: 'Rs. 18,000 – 28,000',
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 'driver',
    serviceId: 'driver',
    roleTitle: 'Family & Executive Driver',
    romanQuery: 'Verified driver ki monthly salary in Karachi',
    liveInRate: 'Rs. 32,000 – 48,000',
    fullTimeRate: 'Rs. 30,000 – 45,000',
    partTimeRate: 'Hourly / Overtime terms',
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: 'nanny',
    serviceId: 'nanny',
    roleTitle: 'Babysitter & Infant Nanny (Aya)',
    romanQuery: 'Bachon ki aya / baby nanny rate Karachi',
    liveInRate: 'Rs. 32,000 – 45,000',
    fullTimeRate: 'Rs. 28,000 – 38,000',
    partTimeRate: 'Event / Daily rates',
    isVisible: true,
    sortOrder: 4,
  },
  {
    id: 'patient',
    serviceId: 'patient',
    roleTitle: 'Patient Attendant & Home Nurse',
    romanQuery: '24 hour mareez ki dekh bhal nurse charges',
    liveInRate: 'Rs. 45,000 – 65,000',
    fullTimeRate: 'Rs. 35,000 – 48,000 (12h)',
    partTimeRate: 'Rs. 38,000 – 50,000 (Night)',
    isVisible: true,
    sortOrder: 5,
  },
  {
    id: 'elderly',
    serviceId: 'elderly',
    roleTitle: 'Elderly Caregiver & Companion',
    romanQuery: 'Buzurgon ki dekh bhal staff ki salary',
    liveInRate: 'Rs. 38,000 – 55,000',
    fullTimeRate: 'Rs. 30,000 – 42,000',
    partTimeRate: 'Custom day schedule',
    isVisible: true,
    sortOrder: 6,
  },
  {
    id: 'office',
    serviceId: 'office',
    roleTitle: 'Office Boy & Janitorial Staff',
    romanQuery: 'Office boy salary in Karachi commercial areas',
    liveInRate: 'N/A (Business Hours)',
    fullTimeRate: 'Rs. 28,000 – 38,000',
    partTimeRate: 'Rs. 26,000 – 34,000 (Evening)',
    isVisible: true,
    sortOrder: 7,
  },
];

export const DEFAULT_BLOGS: CmsBlogPost[] = [
  {
    id: 'how-to-hire-verified-house-maid-in-karachi',
    slug: 'how-to-hire-verified-house-maid-in-karachi',
    title: 'Karachi Mein Verified House Maid (Masi) Kaise Hire Karein – Complete 2026 Checklist',
    urduTitle: 'کراچی میں تصدیق شدہ گھریلو ملازمہ (ماسی) ہائر کرنے کا مکمل طریقہ',
    excerpt:
      'Avoid unverified street referrals. Learn the essential NADRA biometric, Sindh Police clearance, and 3-guarantor steps before hiring domestic staff in DHA, Clifton, Gulshan, or PECHS.',
    content: `Finding a dependable, honest house maid (masi) in Karachi is one of the biggest concerns for modern households across DHA, Clifton, PECHS, Gulshan-e-Iqbal, and Bahria Town. While informal street referrals may seem convenient initially, unverified hiring exposes families to avoidable security and reliability risks.

Why Verification Matters Before Placement
Before allowing any live-in or full-time domestic worker inside your home, families should always insist on documented identity and background checks. At HDSP (Home Domestic Service Provider) in Defence Mall, DHA Phase 1, every candidate must clear four strict layers of verification before an interview is even scheduled.

1. Original NADRA CNIC & Permanent Address Check
Always verify the original computerized national identity card rather than accepting blurred photocopies. Record the permanent family address and family tree verification details on file.

2. Sindh Police & CPLC Background Clearance
A formal character verification ensures the candidate has zero prior criminal record with Karachi Police stations or the Citizens-Police Liaison Committee (CPLC).

3. Minimum 3 Registered Local Guarantors
Never hire domestic staff without verifiable guarantors. Having three credible local guarantors in Karachi who sign physical liability affidavits creates genuine accountability.

4. Clear Written Salary & Off-Day Terms
Establish exact monthly salary (typically Rs. 25,000–40,000 for live-in maids in Karachi), off-day schedule (2 to 4 monthly offs), and job duties in writing upfront so both employer and helper maintain a respectful working relationship.`,
    category: 'Hiring Safety',
    tags: ['House Maid Karachi', 'NADRA Verification', 'Police Clearance', 'DHA Clifton'],
    coverImage: categoryImages.maid,
    authorName: 'HDSP Recruitment Desk',
    readTime: '4 min read',
    seoTitle: 'Karachi Mein Verified House Maid (Masi) Kaise Hire Karein | HDSP Blog',
    seoDescription:
      'Step-by-step guide to hiring a police-cleared, NADRA-verified house maid (masi) in Karachi with 3 registered guarantors.',
    published: true,
    createdAt: '2026-04-10T10:00:00Z',
  },
  {
    id: 'karachi-domestic-staff-salary-guide-2026',
    slug: 'karachi-domestic-staff-salary-guide-2026',
    title: 'Domestic Staff Salary Rates in Karachi & Pakistan (2026) – Maid, Cook & Driver Guide',
    urduTitle: 'کراچی اور پاکستان میں گھریلو عملے کی ماہانہ تنخواہوں کی گائیڈ 2026',
    excerpt:
      'Maid, bawarchi (cook), licensed driver, aur patient attendant ki 2026 monthly rates kya hain? Transparent PKR benchmark for Karachi households.',
    content: `One of the most frequent questions Pakistani homeowners ask is: "Karachi mein verified masi, cook ya family driver ki sahi monthly salary kya chal rahi hai?" Having realistic salary expectations helps you attract experienced, long-term staff while keeping household budgets predictable.

House Maid (Masi) Monthly Rates
In 2026, full-time daytime maids working 8 to 10 hours in areas like DHA, Clifton, PECHS, and Gulshan typically earn between Rs. 22,000 and Rs. 32,000 per month. Live-in (24/7) maids generally range from Rs. 25,000 to Rs. 40,000 depending on house size and laundry or dishwashing workload.

Home Cook & Bawarchi Salary
Experienced cooks proficient in Pakistani cuisine (Biryani, Karahi, Qorma, Roti, Paratha) plus Continental or Chinese menus command Rs. 30,000 to Rs. 45,000 for daytime shifts and Rs. 35,000 to Rs. 55,000 for residential live-in positions.

Family Drivers (LTV / HTV)
Licensed Karachi family drivers handling daily school runs and office commutes typically earn Rs. 30,000 to Rs. 48,000 per month, with customary overtime of Rs. 100–150/hour past a 12-hour duty window.

Patient Attendants & Home Nurses
Qualified patient care attendants monitoring BP, sugar, feeding tubes, and senior mobility range between Rs. 35,000–50,000 for 12-hour shifts and Rs. 45,000–65,000 for 24/7 live-in home care.`,
    category: 'Salary Benchmark',
    tags: ['Salary Guide 2026', 'Maid Price Karachi', 'Cook Salary Pakistan', 'Driver Rate'],
    coverImage: categoryImages.cook,
    authorName: 'HDSP HR Advisory',
    readTime: '5 min read',
    seoTitle: 'Maid, Cook & Driver Ki Monthly Salary Rates in Karachi 2026 | HDSP',
    seoDescription:
      'Updated 2026 PKR monthly salary guide for house maids, cooks, drivers, babysitters, and patient attendants across Karachi.',
    published: true,
    createdAt: '2026-04-06T09:30:00Z',
  },
  {
    id: 'home-patient-elderly-care-karachi-guide',
    slug: 'home-patient-elderly-care-karachi-guide',
    title: 'Ghar Par Mareez Aur Buzurgon Ki Dekh Bhal – Choosing a Home Nurse in Karachi',
    urduTitle: 'گھر پر مریضوں اور بزرگوں کی دیکھ بھال کے لیے ہوم نرس کا انتخاب',
    excerpt:
      'Practical guide for Karachi families and overseas Pakistanis arranging post-surgery patient attendants or 24/7 elderly companions at home.',
    content: `Recovering after surgery, managing stroke rehabilitation, or supporting elderly parents at home requires compassionate, trained care. Many families in Karachi and overseas Pakistanis supporting parents in DHA, Clifton, North Nazimabad, or Gulshan prefer dedicated home patient attendants over prolonged hospital stays.

Key Duties a Trained Patient Attendant Handles
Unlike a general cleaning helper, a qualified patient attendant or home nurse monitors vital signs (blood pressure, blood sugar, SpO2, temperature), tracks physician-prescribed medication schedules, prevents bedsores with regular turning, assists with wheelchair transfers, and manages sponge bathing hygienically.

Male & Female Caregivers Available
HDSP matches male attendants for male patients and female nurses/caregivers for female patients so families always remain comfortable and respected.

Overseas Video Interviews via WhatsApp
Families living abroad in the UK, UAE, USA, or Saudi Arabia can directly interview shortlisted caregivers on WhatsApp video call through our Defence Mall DHA Phase 1 desk, review CNIC and police verification documents, and receive weekly follow-up support.`,
    category: 'Medical & Senior Care',
    tags: ['Patient Attendant', 'Elderly Care', 'Home Nurse Karachi', 'Overseas Families'],
    coverImage: categoryImages.patient,
    authorName: 'HDSP Care Coordinator',
    readTime: '4 min read',
    seoTitle: 'Ghar Par Mareez Aur Buzurgon Ki Dekh Bhal – Home Nurse Karachi | HDSP',
    seoDescription:
      'How to arrange verified 12-hour or 24/7 patient attendants and elderly caregivers in Karachi for parents and post-surgery recovery.',
    published: true,
    createdAt: '2026-04-02T11:15:00Z',
  },
];

export const DEFAULT_REVIEWS: CmsReview[] = [
  {
    id: 't1',
    language: 'English',
    clientName: 'Mrs. Ayesha Tariq',
    initials: 'AT',
    avatarBg: 'bg-emerald-700 text-white',
    area: 'DHA Phase 6, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'House Maid (Masi) & Cook',
    rating: 5,
    quoteHighlight: 'Excellent service and professional team with transparent verification.',
    reviewText:
      'Excellent service and professional recruitment team. Having NADRA CNIC verification, police clearance, and 3 local guarantors provided complete peace of mind for our family. Highly recommended for homeowners in DHA Karachi!',
    verificationBadges: ['NADRA Verified', 'Police Cleared', '3 Local Guarantors'],
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 't2',
    language: 'Roman English',
    clientName: 'Syed Farhan Raza',
    initials: 'FR',
    avatarBg: 'bg-slate-800 text-emerald-300',
    area: 'Clifton Block 4, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Patient Attendant & Home Nurse',
    rating: 4,
    quoteHighlight: 'Bohat achi service hai, mujhe inka kaam aur staff bohat pasand aya.',
    reviewText:
      'Bohat achi service hai, mujhe inka kaam aur verification process bohat pasand aya. Patient attendant bohat respectful aur trained mila. Karachi mein reliable nursing aur care staff ke liye behtareen option hai.',
    verificationBadges: ['Hospital Trained', 'Police Cleared', '24h Dispatch'],
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: 't3',
    language: 'English',
    clientName: 'Mrs. Naila Siddiqui',
    initials: 'NS',
    avatarBg: 'bg-teal-800 text-white',
    area: 'PECHS Block 2, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Babysitter & Infant Nanny (Aya)',
    rating: 5,
    quoteHighlight: 'Very satisfied with the quality and smooth overall experience.',
    reviewText:
      'Very satisfied with the verification quality and overall hiring experience. The coordination team shared clear profiles, arranged a timely interview, and explained the replacement policy transparently.',
    verificationBadges: ['Daycare Trained', 'NADRA Checked', 'Replacement Warranty'],
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: 't4',
    language: 'Roman English',
    clientName: 'Tariq Mahmood',
    initials: 'TM',
    avatarBg: 'bg-emerald-800 text-amber-300',
    area: 'Malir Cantt / Askari, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Family Driver & Helper',
    rating: 5,
    quoteHighlight: 'Inki team bohat professional hai aur service bhi zabardast hai.',
    reviewText:
      'Inki team bohat professional hai aur service bhi zabardast hai. Driver ki license checking, CNIC aur police clearance file time par mil gayi. Cantt area mein entry documentation mein bhi asani rahi.',
    verificationBadges: ['Police Verified', 'Cantt Pass Ready', '3 Guarantors'],
    isVisible: true,
    sortOrder: 4,
  },
  {
    id: 't5',
    language: 'English',
    clientName: 'Imran Hashmi',
    initials: 'IH',
    avatarBg: 'bg-slate-900 text-emerald-400',
    area: 'DHA Phase 8, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Family & Executive Driver',
    rating: 4,
    quoteHighlight: 'Great customer support and a smooth placement experience.',
    reviewText:
      'Great customer support and a smooth experience from initial WhatsApp inquiry to candidate interview. Having verified driving credentials and 3 registered guarantors makes family commutes stress-free.',
    verificationBadges: ['License Verified', 'NADRA Biometrics', 'Clean Record'],
    isVisible: true,
    sortOrder: 5,
  },
  {
    id: 't6',
    language: 'Roman English',
    clientName: 'Huma Salman Abbasi',
    initials: 'HA',
    avatarBg: 'bg-emerald-900 text-white',
    area: 'Gulshan-e-Iqbal, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Full-Time House Maid (Masi)',
    rating: 5,
    quoteHighlight: 'Price bhi reasonable hai aur kaam ki quality bhi excellent hai.',
    reviewText:
      'Price bhi reasonable hai aur kaam ki quality bhi excellent hai. Gulshan mein verified aur honest masi dhoondna mushkil hota hai, lekin HDSP ke zariye clean agreement ke sath acha staff mila.',
    verificationBadges: ['Police Verified', 'Formal Agreement', '3 Guarantors'],
    isVisible: true,
    sortOrder: 6,
  },
  {
    id: 't7',
    language: 'English',
    clientName: 'Kashif Qureshi',
    initials: 'KQ',
    avatarBg: 'bg-teal-900 text-emerald-200',
    area: 'Bahria Town Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Live-In Home Cook (Bawarchi)',
    rating: 4,
    quoteHighlight: 'Amazing service with clear salary guidance and hygienic staff.',
    reviewText:
      'Amazing service with affordable market salary guidance. Definitely recommended! Finding vetted live-in kitchen staff willing to work in Bahria Town Karachi was handled efficiently.',
    verificationBadges: ['Hygiene Checked', '3 Local Guarantors', 'Bahria Dispatch'],
    isVisible: true,
    sortOrder: 7,
  },
  {
    id: 't8',
    language: 'Roman English',
    clientName: 'Mrs. Samina Zubair',
    initials: 'SZ',
    avatarBg: 'bg-slate-700 text-teal-300',
    area: 'North Nazimabad, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Elderly Caregiver / Attendant',
    rating: 5,
    quoteHighlight: 'Main inki elderly care service se bohat satisfied hoon.',
    reviewText:
      'Main inki service se bohat satisfied hoon. Buzurgon ki dekh bhal ke liye gentle aur responsible attendant chahiye tha, aur HDSP team ne WhatsApp par verified CVs jaldi share kiye.',
    verificationBadges: ['Vitals Trained', 'Police Cleared', 'Replacement Cover'],
    isVisible: true,
    sortOrder: 8,
  },
  {
    id: 't9',
    language: 'English',
    clientName: 'Bilal Ahmed Sheikh',
    initials: 'BS',
    avatarBg: 'bg-emerald-950 text-emerald-300',
    area: 'DHA Phase 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: '24/7 Cook & Maid Placement',
    rating: 5,
    quoteHighlight: 'Organized legal dossier and polite coordination staff.',
    reviewText:
      'Very clean documentation process with CNIC records and guarantor files provided upfront. Visiting the Defence Mall DHA Phase 1 office made interviewing candidates convenient and transparent.',
    verificationBadges: ['Office Interview', '3 Local Guarantors', 'NADRA Verified'],
    isVisible: true,
    sortOrder: 9,
  },
  {
    id: 't10',
    language: 'Roman English',
    clientName: 'Zeeshan Merchant',
    initials: 'ZM',
    avatarBg: 'bg-blue-900 text-white',
    area: 'Clifton Block 2, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Infant Nanny & Aya',
    rating: 4,
    quoteHighlight: 'Mera experience bohat acha raha, bachon ki aya bohat achi mili!',
    reviewText:
      'Mera experience bohat acha raha, highly recommended! Bachon ki safety aur safai ka khas khayal rakhne wali aya mil gayi aur replacement warranty se dil ko itminan raha.',
    verificationBadges: ['Infant Care Checked', 'Police Verified', 'Medical Cleared'],
    isVisible: true,
    sortOrder: 10,
  },
  {
    id: 't11',
    language: 'English',
    clientName: 'Asim Javed',
    initials: 'AJ',
    avatarBg: 'bg-slate-800 text-teal-300',
    area: 'Gulistan-e-Jauhar, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Day Shift Maid & Cleaner',
    rating: 5,
    quoteHighlight: 'Reliable agency alternative to unverified street referrals.',
    reviewText:
      'Having a formal placement agreement and replacement guarantee removes the uncertainty of informal hiring. The coordinator responded promptly and matched candidates suited to our household schedule.',
    verificationBadges: ['Sindh Police Checked', 'NADRA Biometrics', 'Formal Contract'],
    isVisible: true,
    sortOrder: 11,
  },
  {
    id: 't12',
    language: 'Roman English',
    clientName: 'Begum Razia Sultana',
    initials: 'RS',
    avatarBg: 'bg-emerald-800 text-white',
    area: 'Bath Island, Clifton, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Female Patient Caregiver',
    rating: 4,
    quoteHighlight: 'Mareez ki dekh bhal ke liye trained aur mehnati staff mila.',
    reviewText:
      'Bohat cooperative staff hai. Ghar par mareez ki care, medicines aur mobility mein madad ke liye female attendant ki zaroorat thi jo time par arrange ho gayi.',
    verificationBadges: ['Patient Care Trained', 'Guarantors Verified', 'Police Cleared'],
    isVisible: true,
    sortOrder: 12,
  },
  {
    id: 't13',
    language: 'English',
    clientName: 'Fawad Mukhtar',
    initials: 'FM',
    avatarBg: 'bg-slate-900 text-amber-300',
    area: 'DHA Phase 2 Ext, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Licensed Family Driver',
    rating: 5,
    quoteHighlight: 'Clear driving license checks and courteous chauffeur etiquette.',
    reviewText:
      'We appreciated that HDSP verified the driving license, traffic history, and local Karachi guarantors before introducing the candidate for our daily school and office commute.',
    verificationBadges: ['License Checked', 'NADRA Verified', '3 Guarantors'],
    isVisible: true,
    sortOrder: 13,
  },
  {
    id: 't14',
    language: 'Roman English',
    clientName: 'Mrs. Sarah Khattak',
    initials: 'SK',
    avatarBg: 'bg-teal-700 text-white',
    area: 'PECHS Block 6, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Newborn Baby Care Aya',
    rating: 5,
    quoteHighlight: 'Safai aur hygiene ka standard bohat acha hai, zaroor try karein.',
    reviewText:
      'Newborn baby ki care aur bottle sterilization ke liye experienced aya chahiye thi. HDSP ne medical aur police verification ke sath behtareen profiles bheje.',
    verificationBadges: ['Hygiene Vetted', 'Police Record Checked', 'NADRA Verified'],
    isVisible: true,
    sortOrder: 14,
  },
  {
    id: 't15',
    language: 'English',
    clientName: 'Rehan Munir',
    initials: 'RM',
    avatarBg: 'bg-slate-950 text-emerald-400',
    area: 'Askari 5, Malir Cantt',
    zone: 'pechs-malir',
    serviceHired: 'Executive Driver & Helper',
    rating: 4,
    quoteHighlight: 'Prepared CNIC and police dossiers suited for gated societies.',
    reviewText:
      'Smooth coordination for Cantonment security pass requirements. Having complete CNIC copies and signed guarantor paperwork ready saved us days of follow-up.',
    verificationBadges: ['License Checked', 'NADRA Biometrics', 'Security File'],
    isVisible: true,
    sortOrder: 15,
  },
  {
    id: 't16',
    language: 'Roman English',
    clientName: 'Farzana Tariq Lari',
    initials: 'FL',
    avatarBg: 'bg-emerald-900 text-amber-200',
    area: 'KDA Scheme 1, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Full-Time Domestic Helper',
    rating: 5,
    quoteHighlight: '24 se 48 ghante mein interview arrange ho gaya, bohat tez service.',
    reviewText:
      'Hamari requirement share karne ke baad bohat jaldi verified candidates ke interviews arrange ho gaye. Price bhi market ke mutabiq affordable aur clear thi.',
    verificationBadges: ['Police Cleared', '3 Local Guarantors', 'Fast Dispatch'],
    isVisible: true,
    sortOrder: 16,
  },
  {
    id: 't17',
    language: 'English',
    clientName: 'Naveed Chughtai',
    initials: 'NC',
    avatarBg: 'bg-slate-800 text-white',
    area: 'North Nazimabad Block B',
    zone: 'bahria-nazimabad',
    serviceHired: 'Full-Time House Maid (Masi)',
    rating: 4,
    quoteHighlight: 'Trustworthy verification with 3 registered local guarantors.',
    reviewText:
      'Security is every family’s priority. Receiving original CNIC verification details and three local guarantor contacts gave our household complete confidence.',
    verificationBadges: ['NADRA Biometric Checked', 'Police Verified', '3 Guarantors'],
    isVisible: true,
    sortOrder: 17,
  },
  {
    id: 't18',
    language: 'Roman English',
    clientName: 'Kamran Siddique',
    initials: 'KS',
    avatarBg: 'bg-teal-950 text-emerald-300',
    area: 'DHA Phase 7 Ext, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Male Elderly Care Companion',
    rating: 5,
    quoteHighlight: 'Walid sahab ki care aur walking support ke liye behtareen staff.',
    reviewText:
      'Main overseas rehta hoon aur Karachi mein walid sahab ke liye WhatsApp par HDSP se attendant book kiya. Regular updates aur respectful behavior se bohat itminan mila.',
    verificationBadges: ['Elderly Care', 'Police Cleared', 'Overseas Booking'],
    isVisible: true,
    sortOrder: 18,
  },
  {
    id: 't19',
    language: 'English',
    clientName: 'Shazia Owais Lakhani',
    initials: 'OL',
    avatarBg: 'bg-emerald-700 text-white',
    area: 'Old Clifton, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Pakistani & Continental Cook',
    rating: 5,
    quoteHighlight: 'Trial cooking option helped us choose the right chef confidently.',
    reviewText:
      'We appreciated being able to schedule a trial cooking session before finalizing placement. Kitchen organization and food hygiene met our family expectations.',
    verificationBadges: ['Trial Cooking', 'Kitchen Hygiene', 'Guarantors Verified'],
    isVisible: true,
    sortOrder: 19,
  },
  {
    id: 't20',
    language: 'Roman English',
    clientName: 'Atif Memon',
    initials: 'AM',
    avatarBg: 'bg-slate-700 text-emerald-300',
    area: 'Federal B Area, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'House Maid & Laundry Helper',
    rating: 4,
    quoteHighlight: 'Joint family ke ghar ki safai aur kapron ka kaam asan ho gaya.',
    reviewText:
      'Hamare bare ghar ki safai, dusting aur laundry ke liye mehnati masi chahiye thi. HDSP ki team ne acha match bheja aur rates bhi munasib rakhe.',
    verificationBadges: ['Police Verified', 'Local Address', 'Signed Affidavit'],
    isVisible: true,
    sortOrder: 20,
  },
  {
    id: 't21',
    language: 'English',
    clientName: 'Mahnoor Daniyal Alavi',
    initials: 'DA',
    avatarBg: 'bg-emerald-800 text-white',
    area: 'DHA Phase 4, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Day Shift Babysitter',
    rating: 5,
    quoteHighlight: 'Attentive child supervision while parents work full-time.',
    reviewText:
      'Very polite customer service and helpful candidate screening. Our requirement for a daytime babysitter in DHA Phase 4 was fulfilled smoothly.',
    verificationBadges: ['Child Safety Vetted', 'NADRA Verified', 'Day Shift'],
    isVisible: true,
    sortOrder: 21,
  },
  {
    id: 't22',
    language: 'Roman English',
    clientName: 'Haroon Rasheed',
    initials: 'HR',
    avatarBg: 'bg-blue-950 text-white',
    area: 'Scheme 33, Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: '24/7 Senior Patient Care',
    rating: 4,
    quoteHighlight: 'Scheme 33 mein bhi verified live-in patient attendant mil gaya.',
    reviewText:
      'Scheme 33 mein 24 ghante rehne wala trained patient attendant milna mushkil tha, lekin HDSP ne 48 ghante ke andar interview karwa diya. Bohat shukriya!',
    verificationBadges: ['24/7 Care', '3 Guarantors', 'Police Verified'],
    isVisible: true,
    sortOrder: 22,
  },
  {
    id: 't23',
    language: 'English',
    clientName: 'Mrs. Tehmina Durrani',
    initials: 'TD',
    avatarBg: 'bg-teal-900 text-emerald-300',
    area: 'DHA Phase 1 (Defence Mall)',
    zone: 'dha-clifton',
    serviceHired: 'Deep Housekeeping Helper',
    rating: 5,
    quoteHighlight: 'Convenient Defence Mall office for face-to-face staff selection.',
    reviewText:
      'Being able to walk into their Defence Mall DHA Phase 1 office and review candidate paperwork personally sets HDSP apart from informal middlemen.',
    verificationBadges: ['Deep Cleaning', 'NADRA Biometrics', 'DHA Phase 1'],
    isVisible: true,
    sortOrder: 23,
  },
  {
    id: 't24',
    language: 'Roman English',
    clientName: 'Adnan Wahid',
    initials: 'AW',
    avatarBg: 'bg-slate-900 text-white',
    area: 'Clifton Block 8, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Office Boy & Tea Server',
    rating: 5,
    quoteHighlight: 'Office ke liye punctual aur tameezdar office boy mila.',
    reviewText:
      'Hamare Clifton office mein chai, safai aur bank errands ke liye verified office boy ki zaroorat thi. HDSP ne clean record wala smart candidate provide kiya.',
    verificationBadges: ['Corporate Office', 'Police Cleared', '3 Guarantors'],
    isVisible: true,
    sortOrder: 24,
  },
  {
    id: 't25',
    language: 'English',
    clientName: 'Saira Murtaza Hashwani',
    initials: 'SH',
    avatarBg: 'bg-emerald-950 text-amber-300',
    area: 'DHA Phase 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Live-In Maid & Breakfast Helper',
    rating: 4,
    quoteHighlight: 'Transparent salary expectations with zero hidden surprises.',
    reviewText:
      'HDSP explained monthly salary ranges, off-day terms, and replacement coverage upfront. Great professional communication throughout the hiring process.',
    verificationBadges: ['Transparent Terms', 'Police Verified', 'Guarantor Bond'],
    isVisible: true,
    sortOrder: 25,
  },
  {
    id: 't26',
    language: 'Roman English',
    clientName: 'Mrs. Afshan Junaid',
    initials: 'AJ',
    avatarBg: 'bg-slate-800 text-teal-200',
    area: 'Gulshan Block 7, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'Female Caregiver',
    rating: 5,
    quoteHighlight: 'Customer support follow-up aur behavior bohat pasand aya.',
    reviewText:
      'Hiring ke baad bhi HDSP ke coordinator ne call kar ke feedback liya. Itni zimmedar domestic staffing service Karachi mein kam dekhne ko milti hai.',
    verificationBadges: ['Follow-Up Support', 'Police Checked', 'Replacement Warranty'],
    isVisible: true,
    sortOrder: 26,
  },
  {
    id: 't27',
    language: 'English',
    clientName: 'Umair Khalid',
    initials: 'UK',
    avatarBg: 'bg-emerald-900 text-white',
    area: 'Bahria Town Karachi',
    zone: 'bahria-nazimabad',
    serviceHired: 'Highway Family Driver',
    rating: 4,
    quoteHighlight: 'Dependable driver vetting for daily Super Highway commutes.',
    reviewText:
      'We needed a calm, experienced driver for daily commutes between Bahria Town and the city center. The screening and verification checks were thorough.',
    verificationBadges: ['Highway Commute', 'Sindh License', 'NADRA Verified'],
    isVisible: true,
    sortOrder: 27,
  },
  {
    id: 't28',
    language: 'Roman English',
    clientName: 'Mrs. Rabia Basri',
    initials: 'RB',
    avatarBg: 'bg-teal-800 text-white',
    area: 'PECHS Block 3, Karachi',
    zone: 'pechs-malir',
    serviceHired: 'Night Shift Nanny',
    rating: 5,
    quoteHighlight: 'Working parents ke liye raat ki shift mein bari asani ho gayi.',
    reviewText:
      'Doctors aur working parents ke liye reliable night aya milna bohat zaroori hota hai. HDSP ki verification aur prompt service se hamara masla hal ho gaya.',
    verificationBadges: ['Night Shift', 'Police Record Checked', 'NADRA Biometrics'],
    isVisible: true,
    sortOrder: 28,
  },
  {
    id: 't29',
    language: 'English',
    clientName: 'Waseem Baig',
    initials: 'WB',
    avatarBg: 'bg-slate-900 text-emerald-400',
    area: 'Gulistan-e-Jauhar, Karachi',
    zone: 'gulshan-jauhar',
    serviceHired: 'All-Rounder Domestic Maid',
    rating: 5,
    quoteHighlight: 'Simple WhatsApp booking and well-vetted candidate options.',
    reviewText:
      'Reaching out on 0303 0230847 via WhatsApp made shortlisting quick and effortless. Great overall quality and trustworthy screening.',
    verificationBadges: ['WhatsApp Booking', '3 Guarantors', 'Police Cleared'],
    isVisible: true,
    sortOrder: 29,
  },
  {
    id: 't30',
    language: 'Roman English',
    clientName: 'Khurram Parvez',
    initials: 'KP',
    avatarBg: 'bg-emerald-950 text-white',
    area: 'DHA Phase 6, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Head Cook & Housekeeper',
    rating: 4,
    quoteHighlight: 'Ghar ke khane ka zaiqa aur kitchen ki safai dono top class.',
    reviewText:
      'Pakistani aur Continental dishes banane wala experienced bawarchi aur housekeeping staff aik hi jagah se mil gaya. Definitely recommended for DHA families!',
    verificationBadges: ['Bawarchi & Maid', 'Police Checked', '3 Guarantors'],
    isVisible: true,
    sortOrder: 30,
  },
  {
    id: 't31',
    language: 'English',
    clientName: 'Begum Parveen Akhtar',
    initials: 'PA',
    avatarBg: 'bg-teal-900 text-amber-200',
    area: 'North Nazimabad Block L',
    zone: 'bahria-nazimabad',
    serviceHired: 'Senior Vitals Caregiver',
    rating: 5,
    quoteHighlight: 'Helpful coordination for families arranging care from abroad.',
    reviewText:
      'WhatsApp video interviews allowed our family abroad to screen and speak with the elderly care attendant before placement in Karachi.',
    verificationBadges: ['Video Interview', 'Police Cleared', 'Overseas Coordination'],
    isVisible: true,
    sortOrder: 31,
  },
  {
    id: 't32',
    language: 'Roman English',
    clientName: 'Daniyal & Maria Sethi',
    initials: 'MS',
    avatarBg: 'bg-slate-800 text-white',
    area: 'Clifton Block 5, Karachi',
    zone: 'dha-clifton',
    serviceHired: 'Full-Time House Maid',
    rating: 5,
    quoteHighlight: 'Karachi mein verified domestic staff ke liye qabil-e-aitamad idara.',
    reviewText:
      'Karachi mein verified domestic staff hasil karne ka behtareen tareeqa HDSP hai. Safai, kapron ki press aur ghar ki dekh bhal mein bohat madad mili.',
    verificationBadges: ['NADRA Checked', 'Police Cleared', '3 Local Guarantors'],
    isVisible: true,
    sortOrder: 32,
  },
];
