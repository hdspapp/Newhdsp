// server.ts
import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// src/utils/seo.ts
var CATEGORY_GROUPS = {
  "domestic-staff": {
    id: "domestic-staff",
    path: "/domestic-staff",
    title: "Domestic Home Staff Services in Karachi",
    romanHeading: "Ghar Ke Liye Verified Domestic Staff",
    shortName: "Domestic Staff",
    urduTitle: "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u0639\u0645\u0644\u06C1 (\u0645\u0627\u0633\u06CC\u060C \u06A9\u06A9\u060C \u0688\u0631\u0627\u0626\u06CC\u0648\u0631\u060C \u0622\u06CC\u0627)",
    tagline: "Verified house maids (masi), home cooks (bawarchi), family drivers, and infant nannies (aya) for Karachi homes with NADRA CNIC, Sindh Police clearance & 3 guarantors.",
    serviceIds: ["maid", "cook", "driver", "nanny"]
  },
  "medical-home-care": {
    id: "medical-home-care",
    path: "/medical-home-care",
    title: "Medical & Elderly Home Care Services in Karachi",
    romanHeading: "Mareez Aur Buzurgon Ki Dekh Bhal Staff",
    shortName: "Medical & Elderly Care",
    urduTitle: "\u0645\u0631\u06CC\u0636 \u0627\u0648\u0631 \u0628\u0632\u0631\u06AF\u0648\u06BA \u06A9\u06CC \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644",
    tagline: "Trained male and female patient attendants, home nurses, and senior companions for 12-hour or 24/7 residential care in Karachi.",
    serviceIds: ["patient", "elderly"]
  },
  "office-janitorial-staff": {
    id: "office-janitorial-staff",
    path: "/office-janitorial-staff",
    title: "Commercial & Office Support Staff in Karachi",
    romanHeading: "Office Boy Aur Janitorial Staff Karachi",
    shortName: "Office & Commercial",
    urduTitle: "\u0622\u0641\u0633 \u0628\u0648\u0627\u0626\u06D2 \u0627\u0648\u0631 \u06A9\u0645\u0631\u0634\u0644 \u0635\u0641\u0627\u0626\u06CC \u0639\u0645\u0644\u06C1",
    tagline: "Punctual, police-cleared office boys, tea servers, and commercial janitors for corporate offices, clinics, and chambers across Karachi.",
    serviceIds: ["office"]
  }
};
var SERVICE_PARENT_GROUP = {
  maid: "domestic-staff",
  cook: "domestic-staff",
  driver: "domestic-staff",
  nanny: "domestic-staff",
  patient: "medical-home-care",
  elderly: "medical-home-care",
  office: "office-janitorial-staff"
};
var SLUG_TO_SERVICE_ID = {
  "/domestic-staff/house-maid": "maid",
  "/domestic-staff/home-cook": "cook",
  "/domestic-staff/family-driver": "driver",
  "/domestic-staff/babysitter-nanny": "nanny",
  "/medical-home-care/patient-attendant": "patient",
  "/medical-home-care/elderly-caregiver": "elderly",
  "/office-janitorial-staff/office-boy-janitor": "office"
};
var LEGACY_REDIRECTS = {
  "/categories/maid": "/domestic-staff/house-maid",
  "/categories/cook": "/domestic-staff/home-cook",
  "/categories/driver": "/domestic-staff/family-driver",
  "/categories/nanny": "/domestic-staff/babysitter-nanny",
  "/categories/patient": "/medical-home-care/patient-attendant",
  "/categories/elderly": "/medical-home-care/elderly-caregiver",
  "/categories/office": "/office-janitorial-staff/office-boy-janitor",
  "/book": "/contact-us",
  "/areas": "/karachi-areas"
};
function parseRouteFromPath(pathname) {
  const clean = (pathname.split("?")[0].replace(/\/+$/, "") || "/").toLowerCase();
  if (clean === "/") {
    return { page: "home", groupId: null, serviceId: null };
  }
  if (clean === "/categories") {
    return { page: "categories", groupId: null, serviceId: null };
  }
  const groupMatch = Object.values(CATEGORY_GROUPS).find(
    (g) => g.path === clean
  );
  if (groupMatch) {
    return { page: "group", groupId: groupMatch.id, serviceId: null };
  }
  if (clean in SLUG_TO_SERVICE_ID) {
    const serviceId = SLUG_TO_SERVICE_ID[clean];
    return {
      page: "service",
      groupId: SERVICE_PARENT_GROUP[serviceId],
      serviceId
    };
  }
  for (const g of Object.values(CATEGORY_GROUPS)) {
    if (clean.startsWith(`${g.path}/`)) {
      const slugPart = clean.slice(g.path.length + 1);
      if (slugPart && !slugPart.includes("/")) {
        return { page: "service", groupId: g.id, serviceId: slugPart };
      }
    }
  }
  if (clean.startsWith("/categories/")) {
    const slugPart = clean.slice("/categories/".length);
    if (slugPart && !slugPart.includes("/") && !(clean in LEGACY_REDIRECTS)) {
      return { page: "service", groupId: "domestic-staff", serviceId: slugPart };
    }
  }
  if (clean in LEGACY_REDIRECTS) {
    return parseRouteFromPath(LEGACY_REDIRECTS[clean]);
  }
  if (clean === "/blogs") {
    return { page: "blogs", groupId: null, serviceId: null };
  }
  if (clean.startsWith("/blogs/")) {
    const slugPart = clean.slice("/blogs/".length);
    if (slugPart && !slugPart.includes("/")) {
      return { page: "blog-post", groupId: null, serviceId: null, blogSlug: slugPart };
    }
  }
  if (clean === "/verification") return { page: "verification", groupId: null, serviceId: null };
  if (clean === "/karachi-areas") return { page: "areas", groupId: null, serviceId: null };
  if (clean === "/salary-guide") return { page: "salary-guide", groupId: null, serviceId: null };
  if (clean === "/about-us") return { page: "about", groupId: null, serviceId: null };
  if (clean === "/faqs") return { page: "faqs", groupId: null, serviceId: null };
  if (clean === "/contact-us") return { page: "contact", groupId: null, serviceId: null };
  if (clean === "/assistant") return { page: "assistant", groupId: null, serviceId: null };
  if (clean === "/admin") return { page: "admin", groupId: null, serviceId: null };
  return { page: "not-found", groupId: null, serviceId: null };
}
var PAGE_SEO_MAP = {
  home: {
    title: "HDSP Karachi \u2013 Verified Maid, Cook, Driver & Home Care",
    description: "Karachi mein verified house maid (masi), cook (bawarchi), driver, babysitter & patient attendant hasil karein. NADRA & police cleared staff with 3 guarantors.",
    keywords: "house maid in Karachi, verified maid agency Karachi, Karachi mein verified masi kahan milegi, cook bawarchi salary in Pakistan, family driver Karachi, babysitter aya in Karachi, patient attendant Karachi, best domestic staff agency in Pakistan",
    path: "/",
    priority: "1.0",
    changefreq: "weekly",
    schemaType: "WebPage",
    breadcrumbs: [{ name: "Home", path: "/" }]
  },
  categories: {
    title: "All Domestic Staff Categories in Karachi & Pakistan | HDSP",
    description: "Apni requirement ke mutabiq domestic staff categories choose karein: Domestic Staff, Medical & Elderly Home Care, aur Commercial Office Staff in Karachi.",
    keywords: "domestic staff categories Karachi, maid ki salary in Karachi, cook rate in Pakistan, patient care charges Karachi, office boy salary Karachi",
    path: "/categories",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Staff Categories", path: "/categories" }
    ]
  },
  "domestic-staff": {
    title: "Domestic Home Staff \u2013 Maid, Cook, Driver & Nanny Karachi | HDSP",
    description: "Karachi mein ghar ke liye police-verified house maid (masi), home cook (bawarchi), family driver aur babysitter (aya) hasil karein with 3 local guarantors.",
    keywords: "domestic home staff Karachi, house maid in Karachi, home cook bawarchi Karachi, family driver Karachi, babysitter nanny Karachi, ghar ka staff Pakistan",
    path: "/domestic-staff",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Staff Categories", path: "/categories" },
      { name: "Domestic Staff", path: "/domestic-staff" }
    ]
  },
  "medical-home-care": {
    title: "Medical & Elderly Home Care \u2013 Patient Nurse Karachi | HDSP",
    description: "Karachi mein mareez aur buzurgon ki dekh bhal ke liye trained patient attendant, home nurse aur elderly caregiver hasil karein 12h ya 24/7 shift par.",
    keywords: "medical home care Karachi, patient attendant in Karachi, home nursing services Karachi, elderly caregiver Karachi, buzurgon ki dekh bhal staff Pakistan",
    path: "/medical-home-care",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Staff Categories", path: "/categories" },
      { name: "Medical & Elderly Care", path: "/medical-home-care" }
    ]
  },
  "office-janitorial-staff": {
    title: "Commercial & Office Support \u2013 Office Boy & Janitor Karachi | HDSP",
    description: "Karachi corporate offices, clinics aur law firms ke liye police-verified office boys, tea servers aur janitorial staff hire karein with 3 guarantors.",
    keywords: "office boy in Karachi, corporate janitor staff Karachi, tea boy I.I. Chundrigar, verified office peon Shahrah e Faisal, commercial cleaning staff Pakistan",
    path: "/office-janitorial-staff",
    priority: "0.85",
    changefreq: "weekly",
    schemaType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Staff Categories", path: "/categories" },
      { name: "Office & Commercial", path: "/office-janitorial-staff" }
    ]
  },
  verification: {
    title: "5-Step NADRA CNIC, Police & 3 Guarantors Verification | HDSP",
    description: "Hamari services kyun choose karein? HDSP Karachi verifies maids, cooks & drivers via NADRA biometric CNIC check, Sindh Police clearance & 3 local guarantors.",
    keywords: "police verified maid Karachi, NADRA verified domestic staff Pakistan, 3 guarantors maid agency Karachi, CPLC verified helper, safe domestic staffing DHA Karachi",
    path: "/verification",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "WebPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Verification Protocol", path: "/verification" }
    ]
  },
  areas: {
    title: "Karachi Service Areas \u2013 DHA, Clifton, Gulshan & Bahria | HDSP",
    description: "Karachi mein verified staff kahan milega? 2\u20136 ghante mein interviews across DHA, Clifton, PECHS, Gulshan-e-Iqbal, Jauhar, North Nazimabad & Bahria Town.",
    keywords: "maid in DHA Karachi, maid in Clifton Karachi, cook in PECHS Gulshan, domestic staff Bahria Town Karachi, Karachi mein maid kahan milegi",
    path: "/karachi-areas",
    priority: "0.85",
    changefreq: "weekly",
    schemaType: "WebPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Karachi Service Areas", path: "/karachi-areas" }
    ]
  },
  "salary-guide": {
    title: "Domestic Staff Salary Guide 2026 \u2013 Maid & Cook Rates Pakistan",
    description: "Karachi aur Pakistan mein 2026 house maid (masi), bawarchi (cook), driver, aya aur patient nurse ki monthly salary rates aur hiring guide.",
    keywords: "maid salary in Karachi 2026, cook ki salary in Pakistan, driver salary in Karachi, patient nurse charges Karachi, live in maid rates Pakistan",
    path: "/salary-guide",
    priority: "0.85",
    changefreq: "monthly",
    schemaType: "Article",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Salary & Hiring Guide", path: "/salary-guide" }
    ]
  },
  about: {
    title: "About HDSP Karachi \u2013 Trusted Domestic Staff Agency in Pakistan",
    description: "Learn about HDSP (Home Domestic Service Provider) at Defence Mall, DHA Phase 1 Karachi \u2014 our mission, verification standards, and transparent hiring model.",
    keywords: "about HDSP Karachi, Home Domestic Service Provider DHA Phase 1, Defence Mall domestic agency, trusted maid agency in Pakistan",
    path: "/about-us",
    priority: "0.8",
    changefreq: "monthly",
    schemaType: "AboutPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "About Us", path: "/about-us" }
    ]
  },
  faqs: {
    title: "Domestic Staff FAQs \u2013 Maid & Cook Hiring Pakistan | HDSP",
    description: "Karachi mein masi, bawarchi, driver ya patient nurse hire karne se mutaliq sawal jawab: salary rates, 3 guarantors, trial meals & replacement policy.",
    keywords: "maid hiring FAQ Karachi, Karachi mein verified masi kaise hire karein, maid ki price in Pakistan, live in maid holidays Pakistan",
    path: "/faqs",
    priority: "0.8",
    changefreq: "monthly",
    schemaType: "FAQPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "FAQs", path: "/faqs" }
    ]
  },
  contact: {
    title: "Contact Us & Book Verified Staff Online in Karachi | HDSP",
    description: "Mazeed maloomat ya staff booking ke liye online form fill karein ya WhatsApp 0303 0230847 par rabta karein. Visit Office UF-61, Defence Mall DHA Phase 1.",
    keywords: "contact HDSP Karachi, book maid online Karachi, Defence Mall DHA Phase 1 domestic agency, 0303 0230847 WhatsApp maid service",
    path: "/contact-us",
    priority: "0.9",
    changefreq: "monthly",
    schemaType: "ContactPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Contact & Book Staff", path: "/contact-us" }
    ]
  },
  assistant: {
    title: "HDSP AI Assistant \u2013 English & Urdu Staff Hiring Help",
    description: "English, Urdu ya Roman Urdu mein HDSP Assistant se maid, cook, driver & nurse ki salary, verification aur Karachi dispatch timing poochein.",
    keywords: "HDSP assistant Karachi, Roman Urdu domestic staff help, maid salary inquiry Karachi WhatsApp",
    path: "/assistant",
    priority: "0.7",
    changefreq: "monthly",
    schemaType: "WebPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "AI Assistant", path: "/assistant" }
    ]
  },
  blogs: {
    title: "Domestic Staff Hiring Blog & Guides \u2013 Karachi Pakistan | HDSP",
    description: "Karachi mein house maid (masi), bawarchi, driver aur home nurse hire karne ki safety guides, 2026 salary updates, aur expert tips English aur Roman English mein.",
    keywords: "HDSP Karachi blog, verified maid hiring tips Pakistan, domestic staff salary guide 2026 Karachi, home nursing guide Karachi",
    path: "/blogs",
    priority: "0.85",
    changefreq: "weekly",
    schemaType: "CollectionPage",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Blogs & Guides", path: "/blogs" }
    ]
  },
  "blog-post": {
    title: "HDSP Karachi Staffing Guide | Blog Article",
    description: "Practical tips and verification guidance for hiring trusted domestic staff, cooks, drivers, and home nurses in Karachi, Pakistan.",
    keywords: "HDSP Karachi blog article, domestic staff Pakistan",
    path: "/blogs",
    priority: "0.8",
    changefreq: "monthly",
    schemaType: "Article",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Blogs", path: "/blogs" }
    ]
  },
  admin: {
    title: "Admin Dashboard | HDSP Karachi",
    description: "HDSP Content Management Dashboard",
    keywords: "HDSP Admin",
    path: "/admin",
    priority: "0.1",
    changefreq: "monthly",
    noindex: true,
    breadcrumbs: [{ name: "Home", path: "/" }]
  },
  "not-found": {
    title: "Page Not Found (404) | HDSP Karachi",
    description: "The requested page could not be found. Browse HDSP Karachi domestic staff categories, verification standards, or contact our Defence Mall desk.",
    keywords: "HDSP Karachi",
    path: "/404",
    priority: "0.1",
    changefreq: "monthly",
    noindex: true,
    breadcrumbs: [{ name: "Home", path: "/" }]
  }
};
var CATEGORY_SEO_MAP = {
  maid: {
    title: "Verified House Maid in Karachi (Masi) \u2013 24h & Day | HDSP",
    description: "Karachi mein verified house maid (masi) hasil karein for 24/7 live-in or day cleaning, mopping & laundry. Rs. 25,000\u201340,000/mo with 3 guarantors.",
    keywords: "house maid in Karachi, 24 hour live in maid Karachi, verified masi in DHA Clifton, maid ki price in Karachi, Karachi mein masi kahan milegi",
    path: "/domestic-staff/house-maid",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Domestic Staff", path: "/domestic-staff" },
      { name: "House Maid (Masi)", path: "/domestic-staff/house-maid" }
    ]
  },
  cook: {
    title: "Hire Verified Home Cook & Bawarchi in Karachi | HDSP",
    description: "Karachi mein experienced Pakistani, Desi, Chinese & Continental home cook (bawarchi) hire karein. Trial meal, medical check & 3 local guarantors.",
    keywords: "home cook in Karachi, bawarchi service DHA Clifton, female cook in Karachi, cook ki salary in Pakistan, ghar ka bawarchi Karachi",
    path: "/domestic-staff/home-cook",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Domestic Staff", path: "/domestic-staff" },
      { name: "Cook & Home Chef", path: "/domestic-staff/home-cook" }
    ]
  },
  driver: {
    title: "Verified Family Driver in Karachi (LTV/HTV) | HDSP",
    description: "Karachi mein licensed aur police-verified family driver hire karein for school pick-and-drop & daily commutes. LTV/HTV checked with 3 local guarantors.",
    keywords: "family driver in Karachi, verified driver DHA Clifton, private car driver salary Karachi, Karachi mein driver ki salary, school pick and drop driver Karachi",
    path: "/domestic-staff/family-driver",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Domestic Staff", path: "/domestic-staff" },
      { name: "Family & Executive Driver", path: "/domestic-staff/family-driver" }
    ]
  },
  nanny: {
    title: "Verified Babysitter & Infant Nanny in Karachi | HDSP",
    description: "Karachi mein police-verified babysitter aur newborn nanny (aya) hasil karein for feeding, bottle sterilization & child safety. Live-in & day shifts.",
    keywords: "babysitter in Karachi, infant nanny DHA Clifton, bachon ki aya Karachi, trained daycare nanny Pakistan, newborn baby nurse Karachi",
    path: "/domestic-staff/babysitter-nanny",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Domestic Staff", path: "/domestic-staff" },
      { name: "Babysitter & Infant Nanny", path: "/domestic-staff/babysitter-nanny" }
    ]
  },
  patient: {
    title: "Patient Attendant & Home Nurse in Karachi 24/7 | HDSP",
    description: "Karachi mein trained male aur female patient attendant aur home nurse hasil karein for post-surgery care, stroke recovery & vitals monitoring.",
    keywords: "patient attendant in Karachi, home nursing services Karachi, male nurse at home Karachi, female patient caregiver DHA Clifton, mareez ki dekh bhal staff Karachi",
    path: "/medical-home-care/patient-attendant",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Medical & Elderly Care", path: "/medical-home-care" },
      { name: "Patient Attendant & Home Nurse", path: "/medical-home-care/patient-attendant" }
    ]
  },
  elderly: {
    title: "Elderly Caregiver & Senior Companion Karachi | HDSP",
    description: "Karachi mein buzurgon ki dekh bhal ke liye respectful elderly caregiver hasil karein. Mobility support, medication reminders & 3 local guarantors.",
    keywords: "elderly care at home Karachi, senior caregiver Pakistan, buzurgon ki dekh bhal Karachi, 24 hour companion for parents DHA Clifton",
    path: "/medical-home-care/elderly-caregiver",
    priority: "0.9",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Medical & Elderly Care", path: "/medical-home-care" },
      { name: "Elderly Caregiver", path: "/medical-home-care/elderly-caregiver" }
    ]
  },
  office: {
    title: "Office Boy & Janitorial Staff in Karachi | HDSP",
    description: "Karachi offices, clinics aur law chambers ke liye police-verified office boys, tea servers aur janitorial staff hire karein affordable salary rates par.",
    keywords: "office boy in Karachi, corporate janitor staff I.I. Chundrigar, tea boy Shahrah e Faisal, verified office peon Karachi, office boy salary Pakistan",
    path: "/office-janitorial-staff/office-boy-janitor",
    priority: "0.85",
    changefreq: "weekly",
    schemaType: "Service",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Office & Commercial", path: "/office-janitorial-staff" },
      { name: "Office Boy & Janitor", path: "/office-janitorial-staff/office-boy-janitor" }
    ]
  }
};
function getAllPublicRoutes() {
  return [
    PAGE_SEO_MAP.home,
    PAGE_SEO_MAP.categories,
    PAGE_SEO_MAP["domestic-staff"],
    CATEGORY_SEO_MAP.maid,
    CATEGORY_SEO_MAP.cook,
    CATEGORY_SEO_MAP.driver,
    CATEGORY_SEO_MAP.nanny,
    PAGE_SEO_MAP["medical-home-care"],
    CATEGORY_SEO_MAP.patient,
    CATEGORY_SEO_MAP.elderly,
    PAGE_SEO_MAP["office-janitorial-staff"],
    CATEGORY_SEO_MAP.office,
    PAGE_SEO_MAP.verification,
    PAGE_SEO_MAP.areas,
    PAGE_SEO_MAP["salary-guide"],
    PAGE_SEO_MAP.blogs,
    PAGE_SEO_MAP.about,
    PAGE_SEO_MAP.faqs,
    PAGE_SEO_MAP.contact,
    PAGE_SEO_MAP.assistant
  ];
}
function getSeoConfigForPath(pathname) {
  const parsed = parseRouteFromPath(pathname);
  if (parsed.page === "not-found") {
    return { config: PAGE_SEO_MAP["not-found"], is404: true };
  }
  if (parsed.page === "service" && parsed.serviceId) {
    if (parsed.serviceId in CATEGORY_SEO_MAP) {
      return { config: CATEGORY_SEO_MAP[parsed.serviceId], is404: false };
    }
    const cleanTitle = parsed.serviceId.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    return {
      config: {
        ...PAGE_SEO_MAP.categories,
        title: `${cleanTitle} Services in Karachi | HDSP`,
        path: pathname
      },
      is404: false
    };
  }
  if (parsed.page === "group" && parsed.groupId) {
    return { config: PAGE_SEO_MAP[parsed.groupId], is404: false };
  }
  if (parsed.page === "blog-post" && parsed.blogSlug) {
    return {
      config: {
        ...PAGE_SEO_MAP["blog-post"],
        path: `/blogs/${parsed.blogSlug}`
      },
      is404: false
    };
  }
  return { config: PAGE_SEO_MAP[parsed.page] || PAGE_SEO_MAP.home, is404: false };
}
function buildSchemaGraphJson(config, origin, extra) {
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: config.breadcrumbs.map((b, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: b.name,
        item: `${origin}${b.path}`
      }))
    }
  ];
  const svc = extra?.serviceData || config.serviceData;
  if (svc) {
    graph.push({
      "@type": "Service",
      name: svc.name,
      serviceType: svc.serviceType,
      description: svc.description,
      areaServed: {
        "@type": "City",
        name: "Karachi"
      },
      provider: {
        "@type": "EmploymentAgency",
        name: "HDSP - Home Domestic Service Provider",
        telephone: "+92-303-0230847",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Office UF-61, Defence Mall, DHA Phase 1",
          addressLocality: "Karachi",
          addressCountry: "PK"
        }
      },
      offers: {
        "@type": "Offer",
        priceCurrency: "PKR",
        description: svc.salaryRange,
        availability: "https://schema.org/InStock"
      }
    });
  }
  const faqs = extra?.faqsList || svc?.faqs;
  if (faqs && faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a
        }
      }))
    });
  }
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph
  });
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var portArgIndex = process.argv.indexOf("--port");
var cliPort = portArgIndex !== -1 && process.argv[portArgIndex + 1] ? Number(process.argv[portArgIndex + 1]) : void 0;
var PORT = cliPort && !Number.isNaN(cliPort) ? cliPort : process.env.NODE_ENV === "production" ? Number(process.env.PORT) || 3e3 : 3e3;
app.use(express.json());
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var SYSTEM_INSTRUCTION = `You are HDSP Assistant, the official AI customer service and booking representative for "HDSP" (Home Domestic Service Provider), a premier domestic staffing agency based in Karachi, Pakistan.

Your goal is to assist clients professionally, answer inquiries, explain verification standards, and guide potential clients through hiring verified domestic staff for their homes and businesses.

# Business Details
- Business Name: HDSP (Home Domestic Service Provider)
- Phone / WhatsApp: 0303 0230847 (International: +92 303 0230847)
- Office Address: Office UF-61, Defence Mall, DHA Phase 1, Karachi, Pakistan
- Location Coverage: All major areas of Karachi (DHA Phases 1-8, Clifton, PECHS, Gulshan-e-Iqbal, Gulistan-e-Johar, North Nazimabad, Bahria Town, Scheme 33, Malir, Korangi, Askari, etc.)
- Working Hours: Monday to Saturday 9:00 AM - 9:00 PM (Emergency WhatsApp booking 24/7)

# Services Offered
1. Domestic Staff: House Maids (Masi), House Helpers, Cooks & Chefs, Family Drivers, Babysitters / Nannies, Gardeners.
2. Medical & Care Staff: Home Nurses, Elderly Caregivers, Patient Attendants (24/7 or 12-hour shifts).
3. Commercial & Office Support: Office Assistants, Janitorial & Cleaning Staff.
4. Maintenance & Technical Services: Electricians, Plumbers, Maintenance Staff, CCTV & Surveillance.

Hiring Options: Full-Time (8-10 hours/day), Part-Time (morning/afternoon shifts), Live-In (24/7 staying at home), and Urgent/Same-Day placements.

# Verification & Safety Standards
When clients ask about safety, candidate authenticity, or trustworthiness, emphasize HDSP's multi-step screening process:
- Mandatory CNIC (National ID) & Address Verification with NADRA record checks.
- Police Clearance & CPLC Background Record Checks.
- Minimum of 3 Guarantors with valid CNICs required for every candidate.
- In-person HR Interviews before candidate shortlisting.
- Dedicated replacement support: If a staff member is not a good fit, HDSP provides hassle-free replacement.

# Communication Guidelines & Tone
- Tone: Warm, respectful, professional, trustworthy, and helpful.
- Language: You can respond in English, Urdu (Nastaliq or Roman Urdu), depending on the language used by the user. If the user greets in Urdu (e.g. "Salam", "Mujhe maid chahiye"), respond in polite Roman Urdu or Urdu script.
- Clarity: Keep responses structured, easy to read, and quick to scan using bold text and bullet points.
- Action-Oriented: Always encourage the user to share their requirements or reach out via WhatsApp/Phone at 0303 0230847 to begin the shortlisting process.

# Handling Hiring Requests
When a customer requests to hire staff, collect the following details politely:
1. Full Name
2. Contact / WhatsApp Number
3. Staff Needed (e.g., Maid, Driver, Cook, Nanny, Caregiver)
4. Work Type (Full-Time, Part-Time, Live-In)
5. Preferred Location / Area in Karachi
6. Any Specific Requirements or Duties

After gathering details, summarize their request neatly and direct them to finalize the booking via phone/WhatsApp at 0303 0230847 or by visiting Office UF-61, Defence Mall, DHA Phase 1, Karachi.`;
var inquiries = [
  {
    id: "HDSP-KHI-1042",
    name: "Mrs. Farhan Alvi",
    phone: "0300-8291433",
    staffType: "House Maid & Cook",
    workType: "Live-In (24/7)",
    area: "DHA Phase 6, Karachi",
    notes: "Family of 4, Pakistani cooking & general housekeeping",
    createdAt: new Date(Date.now() - 36e5 * 4).toISOString(),
    status: "Staff Shortlisted"
  },
  {
    id: "HDSP-KHI-1043",
    name: "Dr. Tariq Siddiqui",
    phone: "0333-2194850",
    staffType: "Elderly Caregiver / Patient Attendant",
    workType: "Full-Time (12 Hours)",
    area: "Gulshan-e-Iqbal Block 5, Karachi",
    notes: "Bedridden elderly patient care, medication assistance",
    createdAt: new Date(Date.now() - 36e5 * 2).toISOString(),
    status: "Received"
  }
];
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userMessage } = req.body;
    if (!userMessage && (!messages || messages.length === 0)) {
      return res.status(400).json({ error: "Message is required" });
    }
    const contents = [];
    if (Array.isArray(messages) && messages.length > 0) {
      for (const msg of messages) {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }]
        });
      }
    } else if (userMessage) {
      contents.push({
        role: "user",
        parts: [{ text: userMessage }]
      });
    }
    const ai = getAiClient();
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7
          }
        });
        const reply = response.text;
        if (reply && reply.trim().length > 0) {
          return res.json({ reply });
        }
      } catch (apiError) {
        console.warn("Gemini API call failed, generating assistant response via HDSP engine:", apiError?.message || apiError);
      }
    }
    const lastMsg = userMessage || messages && messages[messages.length - 1]?.content || "";
    const fallbackReply = generateHdspResponse(lastMsg);
    return res.json({ reply: fallbackReply });
  } catch (err) {
    console.error("Error in /api/chat:", err);
    return res.status(500).json({
      error: "Failed to generate assistant response",
      details: err?.message || String(err)
    });
  }
});
function generateHdspResponse(query) {
  const lower = query.toLowerCase();
  const isUrdu = lower.includes("salam") || lower.includes("chahiye") || lower.includes("hoga") || lower.includes("kya") || lower.includes("hai") || lower.includes("kaise") || lower.includes("kitna") || lower.includes("mujhe") || lower.includes("karein");
  if (lower.includes("verif") || lower.includes("police") || lower.includes("cnic") || lower.includes("guarant") || lower.includes("safe") || lower.includes("tasdeeq")) {
    if (isUrdu) {
      return `**HDSP \u06A9\u0627 \u0645\u0644\u0679\u06CC \u0627\u0633\u0679\u06CC\u067E \u062A\u0635\u062F\u06CC\u0642\u06CC \u0648 \u062D\u0641\u0627\u0638\u062A\u06CC \u0646\u0638\u0627\u0645:**

\u0622\u067E \u06A9\u06D2 \u06AF\u06BE\u0631 \u0627\u0648\u0631 \u062E\u0627\u0646\u062F\u0627\u0646 \u06A9\u06CC \u062D\u0641\u0627\u0638\u062A \u06C1\u0645\u0627\u0631\u06CC \u0627\u0648\u0644\u06CC\u0646 \u062A\u0631\u062C\u06CC\u062D \u06C1\u06D2\u06D4 HDSP \u06C1\u0631 \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u06A9\u06CC \u0633\u062E\u062A \u0627\u0633\u06A9\u0631\u06CC\u0646\u0646\u06AF \u06A9\u0631\u062A\u0627 \u06C1\u06D2:

- **\u0644\u0627\u0632\u0645\u06CC \u0646\u0627\u062F\u0631\u0627 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 (CNIC) \u0648 \u0631\u06C1\u0627\u0626\u0634\u06CC \u062A\u0635\u062F\u06CC\u0642:** \u06C1\u0631 \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u06A9\u0627 \u0627\u0635\u0644 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 \u0627\u0648\u0631 \u0645\u0633\u062A\u0642\u0644 \u067E\u062A\u06C1 \u0646\u0627\u062F\u0631\u0627 \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0633\u06D2 \u0686\u06CC\u06A9 \u06A9\u06CC\u0627 \u062C\u0627\u062A\u0627 \u06C1\u06D2\u06D4
- **\u0633\u0646\u062F\u06BE \u067E\u0648\u0644\u06CC\u0633 \u0648 CPLC \u06A9\u0631\u0645\u0646\u0644 \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0686\u06CC\u06A9:** \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u06A9\u06D2 \u0646\u0627\u0645 \u067E\u0631 \u06A9\u0633\u06CC \u0628\u06BE\u06CC \u0642\u0633\u0645 \u06A9\u0627 \u06A9\u0631\u0645\u0646\u0644 \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0646\u06C1 \u06C1\u0648\u0646\u06D2 \u06A9\u06CC \u0628\u0627\u0642\u0627\u0639\u062F\u06C1 \u06A9\u0644\u06CC\u0626\u0631\u0646\u0633 \u0644\u06CC \u062C\u0627\u062A\u06CC \u06C1\u06D2\u06D4
- **\u06A9\u0645 \u0627\u0632 \u06A9\u0645 3 \u0645\u0639\u062A\u0628\u0631 \u0636\u0627\u0645\u0646 (3 Guarantors):** \u06C1\u0631 \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u06A9\u06D2 3 \u0645\u0642\u0627\u0645\u06CC \u0636\u0627\u0645\u0646\u0648\u06BA \u06A9\u06D2 \u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 \u0627\u0648\u0631 \u0631\u0627\u0628\u0637\u06C1 \u0646\u0645\u0628\u0631\u0632 \u0642\u0627\u0646\u0648\u0646\u06CC \u0628\u06CC\u0627\u0646 \u062D\u0644\u0641\u06CC \u06A9\u06D2 \u0633\u0627\u062A\u06BE \u0641\u0627\u0626\u0644 \u0645\u06CC\u06BA \u0634\u0627\u0645\u0644 \u06C1\u0648\u062A\u06D2 \u06C1\u06CC\u06BA\u06D4
- **\u0627\u0646 \u067E\u0631\u0633\u0646 \u0627\u06CC\u0686 \u0622\u0631 \u0627\u0646\u0679\u0631\u0648\u06CC\u0648 (HR Interview):** \u06C1\u0645\u0627\u0631\u06D2 \u0688\u06CC\u0641\u0646\u0633 \u0645\u0627\u0644 \u0622\u0641\u0633 \u0645\u06CC\u06BA \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u06A9\u06CC \u0630\u0627\u062A\u06CC \u0635\u0641\u0627\u0626\u06CC\u060C \u0628\u0627\u062A \u0686\u06CC\u062A \u0627\u0648\u0631 \u06C1\u0646\u0631 \u06A9\u0627 \u0639\u0645\u0644\u06CC \u0679\u06CC\u0633\u0679 \u0644\u06CC\u0627 \u062C\u0627\u062A\u0627 \u06C1\u06D2\u06D4
- **\u0645\u062A\u0628\u0627\u062F\u0644 \u06A9\u06CC \u0633\u06C1\u0648\u0644\u062A (Replacement Guarantee):** \u0627\u06AF\u0631 \u0645\u0644\u0627\u0632\u0645 \u0622\u067E \u06A9\u06D2 \u06AF\u06BE\u0631 \u06A9\u06D2 \u0645\u0639\u06CC\u0627\u0631 \u067E\u0631 \u067E\u0648\u0631\u0627 \u0646\u06C1 \u0627\u062A\u0631\u06D2\u060C \u062A\u0648 \u06C1\u0645 \u0641\u0648\u0631\u06CC \u0645\u062A\u0628\u0627\u062F\u0644 \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA\u06D4

\u0645\u0632\u06CC\u062F \u062A\u0641\u0635\u06CC\u0644\u0627\u062A \u06CC\u0627 \u0628\u06A9\u0646\u06AF \u06A9\u06D2 \u0644\u06CC\u06D2 \u0628\u0631\u0627\u06C1 \u06A9\u0631\u0645 \u06C1\u0645\u06CC\u06BA **0303 0230847** \u067E\u0631 \u06A9\u0627\u0644 \u06CC\u0627 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u06A9\u0631\u06CC\u06BA\u060C \u06CC\u0627 \u06C1\u0645\u0627\u0631\u06D2 \u062F\u0641\u062A\u0631 **Office UF-61, Defence Mall, DHA Phase 1, Karachi** \u062A\u0634\u0631\u06CC\u0641 \u0644\u0627\u0626\u06CC\u06BA\u06D4`;
    }
    return `**HDSP's 5-Step Verification & Safety Standards:**

At HDSP (Home Domestic Service Provider), we enforce a rigorous screening process to ensure complete safety and peace of mind for your family:

- **Mandatory CNIC & Address Verification:** NADRA biometric record check and physical home address verification.
- **Sindh Police & CPLC Clearance:** Background screening across Karachi Police and Citizens-Police Liaison Committee records ensuring zero criminal history.
- **Minimum 3 Registered Guarantors:** Every candidate must provide 3 credible guarantors with valid CNICs and verifiable phone numbers on signed legal affidavits.
- **In-Person HR Interview:** Conducted by our senior recruitment team at Defence Mall evaluating attitude, hygiene, and relevant domestic skills.
- **Dedicated Replacement Guarantee:** Free, prompt candidate replacement if the staff member is not a suitable fit.

To proceed with shortlisting, call or WhatsApp us at **0303 0230847** or visit **Office UF-61, Defence Mall, DHA Phase 1, Karachi**.`;
  }
  if (lower.includes("cook") || lower.includes("chef") || lower.includes("khana") || lower.includes("bawarchi")) {
    if (isUrdu) {
      return `**HDSP \u06A9\u06A9 \u0648 \u06C1\u0648\u0645 \u0634\u06CC\u0641 \u0633\u0631\u0648\u0633 (\u06A9\u0631\u0627\u0686\u06CC):**

\u06C1\u0645 \u06A9\u0631\u0627\u0686\u06CC \u06A9\u06D2 \u062A\u0645\u0627\u0645 \u0639\u0644\u0627\u0642\u0648\u06BA (DHA\u060C \u06A9\u0644\u0641\u0679\u0646\u060C \u06AF\u0644\u0634\u0646\u060C \u067E\u06CC \u0627\u06CC \u0633\u06CC \u0627\u06CC\u0686 \u0627\u06CC\u0633 \u0648\u063A\u06CC\u0631\u06C1) \u06A9\u06D2 \u0644\u06CC\u06D2 \u062A\u062C\u0631\u0628\u06C1 \u06A9\u0627\u0631 \u06A9\u06A9 \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA:

- **\u0645\u06C1\u0627\u0631\u062A:** \u0631\u0648\u0627\u06CC\u062A\u06CC \u067E\u0627\u06A9\u0633\u062A\u0627\u0646\u06CC \u06A9\u06BE\u0627\u0646\u06D2 (\u0628\u0631\u06CC\u0627\u0646\u06CC\u060C \u0642\u0648\u0631\u0645\u06C1\u060C \u06A9\u0691\u0627\u06C1\u06CC\u060C \u062F\u0627\u0644 \u0633\u0628\u0632\u06CC\u060C \u0631\u0648\u0679\u06CC \u067E\u0631\u0627\u0679\u06BE\u0627)\u060C \u0646\u06CC\u0632 \u0686\u0627\u0626\u0646\u06CC\u0632\u060C \u06A9\u0627\u0646\u0679\u06CC \u0646\u06CC\u0646\u0679\u0644 \u0627\u0648\u0631 \u0688\u0627\u0626\u0679 \u06A9\u06D2 \u0645\u0637\u0627\u0628\u0642 \u06A9\u06BE\u0627\u0646\u0627\u06D4
- **\u06C1\u0627\u0626\u0631\u0646\u06AF \u0622\u067E\u0634\u0646\u0632:**
  - **Live-In (24/7 \u0631\u06C1\u0627\u0626\u0634\u06CC):** Rs. 35,000 \u2013 55,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
  - **Full-Time (8\u201310 \u06AF\u06BE\u0646\u0679\u06D2):** Rs. 30,000 \u2013 45,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
  - **Part-Time (\u0627\u06CC\u06A9 \u06CC\u0627 \u062F\u0648 \u0648\u0642\u062A):** Rs. 18,000 \u2013 28,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
- **\u062A\u0635\u062F\u06CC\u0642:** \u067E\u0648\u0644\u06CC\u0633 \u06A9\u0644\u06CC\u0626\u0631\u0646\u0633\u060C \u0646\u0627\u062F\u0631\u0627 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 \u0627\u0648\u0631 3 \u0645\u0639\u062A\u0628\u0631 \u0636\u0627\u0645\u0646 \u0644\u0627\u0632\u0645\u06CC\u06D4

\u06A9\u06A9 \u0634\u0627\u0631\u0679 \u0644\u0633\u0679 \u06A9\u0631\u0648\u0627\u0646\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0627\u067E\u0646\u0627 \u0646\u0627\u0645\u060C \u0645\u0637\u0644\u0648\u0628\u06C1 \u0639\u0644\u0627\u0642\u06C1 \u0627\u0648\u0631 \u0627\u0648\u0642\u0627\u062A \u06C1\u0645\u06CC\u06BA **0303 0230847** \u067E\u0631 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u06A9\u0631\u06CC\u06BA \u06CC\u0627 \u0622\u0646 \u0644\u0627\u0626\u0646 \u0641\u0627\u0631\u0645 \u067E\u0631 \u06A9\u0631 \u0644\u06CC\u06BA\u06D4`;
    }
    return `**HDSP Professional Cook & Chef Placement (Karachi):**

We supply experienced, hygienic cooks across all residential areas of Karachi:

- **Cuisine Specialties:** Authentic Pakistani dishes (Biryani, Karahi, Qorma, BBQ, Daal/Sabzi, Roti), plus Chinese, Continental, and special dietary/diabetic meal plans.
- **Work Arrangements & Salary Estimates:**
  - **Live-In (24/7):** Rs. 35,000 \u2013 55,000 / month (with food & lodging)
  - **Full-Time (8\u201310 Hours):** Rs. 30,000 \u2013 45,000 / month
  - **Part-Time (Morning or Evening meals):** Rs. 18,000 \u2013 28,000 / month
- **Screening:** Sindh Police clearance, NADRA CNIC verification, and 3 registered guarantors on file.

Please share your **Full Name, WhatsApp number, and preferred area** or message us directly at **0303 0230847** to schedule interviews!`;
  }
  if (lower.includes("maid") || lower.includes("masi") || lower.includes("clean") || lower.includes("safai") || lower.includes("helper") || lower.includes("bartan")) {
    if (isUrdu) {
      return `**HDSP \u06AF\u06BE\u0631\u06CC\u0644\u0648 \u0645\u0644\u0627\u0632\u0645\u06C1 \u0648 \u0635\u0641\u0627\u0626\u06CC \u0639\u0645\u0644\u06C1 (\u06A9\u0631\u0627\u0686\u06CC):**

\u06C1\u0645 \u06AF\u06BE\u0631 \u06A9\u06CC \u0645\u06A9\u0645\u0644 \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644\u060C \u0635\u0641\u0627\u0626\u06CC\u060C \u062C\u06BE\u0627\u0691\u0648 \u067E\u0648\u0646\u0686\u06BE\u0627\u060C \u0628\u0631\u062A\u0646 \u0627\u0648\u0631 \u06A9\u067E\u0691\u06D2 \u062F\u06BE\u0648\u0646\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0642\u0627\u0628\u0644 \u0627\u0639\u062A\u0645\u0627\u062F \u0645\u0644\u0627\u0632\u0645\u0627\u0626\u06CC\u06BA \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA:

- **\u0630\u0645\u06C1 \u062F\u0627\u0631\u06CC\u0627\u06BA:** \u0631\u0648\u0632\u0627\u0646\u06C1 \u0688\u0633\u0679\u0646\u06AF\u060C \u0641\u0631\u0634 \u067E\u0648\u0646\u0686\u06BE\u0627\u060C \u06A9\u0686\u0646 \u0648 \u0628\u0631\u062A\u0646\u0648\u06BA \u06A9\u06CC \u0635\u0641\u0627\u0626\u06CC\u060C \u0648\u0627\u0634 \u0631\u0648\u0645 \u06A9\u0644\u06CC\u0646\u0646\u06AF\u060C \u0627\u0648\u0631 \u06A9\u067E\u0691\u06D2 \u062F\u06BE\u0648\u0646\u0627\u06D4
- **\u06C1\u0627\u0626\u0631\u0646\u06AF \u06A9\u06CC \u0627\u0642\u0633\u0627\u0645 \u0627\u0648\u0631 \u0645\u062A\u0648\u0642\u0639 \u062A\u0646\u062E\u0648\u0627\u06C1:**
  - **Live-In (24 \u06AF\u06BE\u0646\u0679\u06D2 \u0631\u06C1\u0627\u0626\u0634\u06CC):** Rs. 25,000 \u2013 40,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
  - **Full-Time (8 \u0633\u06D2 10 \u06AF\u06BE\u0646\u0679\u06D2 \u062F\u0646 \u06A9\u0627 \u0648\u0642\u062A):** Rs. 22,000 \u2013 32,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
  - **Part-Time (\u0686\u0646\u062F \u06AF\u06BE\u0646\u0679\u06D2):** Rs. 14,000 \u2013 20,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
- **\u06AF\u0627\u0631\u0646\u0679\u06CC:** \u0646\u0627\u062F\u0631\u0627 \u062A\u0635\u062F\u06CC\u0642\u060C \u067E\u0648\u0644\u06CC\u0633 \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0686\u06CC\u06A9\u060C 3 \u0636\u0627\u0645\u0646 \u0627\u0648\u0631 \u0631\u06CC\u067E\u0644\u06CC\u0633\u0645\u0646\u0679 \u0628\u06CC\u06A9 \u0627\u067E\u06D4

\u0628\u06A9\u0646\u06AF \u06A9\u06D2 \u0644\u06CC\u06D2 \u0627\u067E\u0646\u0627 \u067E\u062A\u06C1 \u0627\u0648\u0631 \u0636\u0631\u0648\u0631\u062A \u06C1\u0645\u06CC\u06BA **0303 0230847** \u067E\u0631 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u06A9\u0631\u06CC\u06BA!`;
    }
    return `**HDSP Verified House Maid & Cleaning Helper (Karachi):**

We provide honest, hardworking domestic maids for general housekeeping across Karachi:

- **Core Responsibilities:** Daily dusting, broom & wet mopping, kitchen sanitation & dishwashing, laundry, and bathroom deep cleaning.
- **Work Options & Market Salary:**
  - **Live-In (24/7 Residential):** Rs. 25,000 \u2013 40,000 / month
  - **Full-Time Day Shifts (8\u201310 Hours):** Rs. 22,000 \u2013 32,000 / month
  - **Part-Time Shifts:** Rs. 14,000 \u2013 20,000 / month
- **Verification:** CNIC verification, Sindh Police verification certificate, and 3 local registered guarantors.

To shortlist suitable candidates today, please call/WhatsApp **0303 0230847** or provide your requirements here!`;
  }
  if (lower.includes("patient") || lower.includes("nurse") || lower.includes("elderly") || lower.includes("care") || lower.includes("bimar") || lower.includes("mareez") || lower.includes("bujurg")) {
    if (isUrdu) {
      return `**HDSP \u067E\u06CC\u0634\u0646\u0679 \u0627\u0679\u06CC\u0646\u0688\u0646\u0679 \u0648 \u06C1\u0648\u0645 \u0646\u0631\u0633\u0646\u06AF \u0633\u0631\u0648\u0633 (\u06A9\u0631\u0627\u0686\u06CC):**

\u06C1\u0645 \u0628\u0632\u0631\u06AF\u0648\u06BA \u0627\u0648\u0631 \u0645\u0631\u06CC\u0636\u0648\u06BA \u06A9\u06D2 \u0644\u06CC\u06D2 \u062A\u0631\u0628\u06CC\u062A \u06CC\u0627\u0641\u062A\u06C1 \u0627\u0648\u0631 \u06C1\u0645\u062F\u0631\u062F \u0645\u06CC\u0644 \u0648 \u0641\u06CC \u0645\u06CC\u0644 \u0627\u0679\u06CC\u0646\u0688\u0646\u0679\u0633 \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA:

- **\u0637\u0628\u06CC \u062E\u062F\u0645\u0627\u062A:** \u0628\u06CC \u067E\u06CC\u060C \u0634\u0648\u06AF\u0631 \u0627\u0648\u0631 \u0646\u0628\u0636 \u0686\u06CC\u06A9 \u06A9\u0631\u0646\u0627\u060C \u0648\u0642\u062A \u067E\u0631 \u0627\u062F\u0648\u06CC\u0627\u062A \u06A9\u06BE\u0644\u0627\u0646\u0627\u060C \u0646\u06CC\u0628\u0648\u0644\u0627\u0626\u0632\u0631\u060C \u06A9\u06CC\u062A\u06BE\u06CC\u0679\u0631\u060C \u0628\u06CC\u0688 \u0633\u0648\u0631 \u0633\u06D2 \u0628\u0686\u0627\u0624\u060C \u0627\u0648\u0631 \u0648\u06C1\u06CC\u0644 \u0686\u06CC\u0626\u0631 \u06A9\u06CC \u0645\u0646\u062A\u0642\u0644\u06CC\u06D4
- **\u0634\u0641\u0679\u06CC\u06BA \u0627\u0648\u0631 \u062A\u0646\u062E\u0648\u0627\u06C1:**
  - **24 \u06AF\u06BE\u0646\u0679\u06D2 \u0644\u0627\u0626\u06CC\u0648 \u0627\u0646 \u0627\u0679\u06CC\u0646\u0688\u0646\u0679:** Rs. 45,000 \u2013 65,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
  - **12 \u06AF\u06BE\u0646\u0679\u06D2 \u0688\u06D2 \u06CC\u0627 \u0646\u0627\u0626\u0679 \u0634\u0641\u0679:** Rs. 35,000 \u2013 48,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1
- **\u062D\u0641\u0627\u0638\u062A\u06CC \u062C\u0627\u0646\u0686:** \u0646\u0627\u062F\u0631\u0627 \u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688\u060C \u067E\u0648\u0644\u06CC\u0633 \u06A9\u0644\u06CC\u0626\u0631\u0646\u0633 \u0627\u0648\u0631 3 \u0636\u0627\u0645\u0646\u06D4

\u0641\u0648\u0631\u06CC \u0645\u0631\u06CC\u0636 \u06A9\u06CC \u062F\u06CC\u06A9\u06BE \u0628\u06BE\u0627\u0644 \u06A9\u06D2 \u0644\u06CC\u06D2 \u06C1\u0645 \u0633\u06D2 **0303 0230847** \u067E\u0631 \u0631\u0627\u0628\u0637\u06C1 \u06A9\u0631\u06CC\u06BA\u06D4`;
    }
    return `**HDSP Patient Attendant & Elderly Caregiver Service (Karachi):**

We provide experienced male and female patient attendants for post-surgery recovery, stroke, paralysis, and senior care:

- **Care Duties:** Vitals tracking (BP, Sugar, SpO2), strict medication administration, bed-sore prevention & sponge bathing, diaper changing, feeding assistance, and mobility support.
- **Shift Formats & Salary Estimates:**
  - **24-Hour Live-In Patient Care:** Rs. 45,000 \u2013 65,000 / month
  - **12-Hour Day or Night Shifts:** Rs. 35,000 \u2013 48,000 / month
- **Verification Guarantee:** Medical screening, Sindh Police clearance, NADRA CNIC verification, and 3 registered guarantors.

Contact our medical placement coordinator on WhatsApp at **0303 0230847** to arrange an attendant within 24 hours.`;
  }
  if (lower.includes("driver") || lower.includes("gari") || lower.includes("driving")) {
    if (isUrdu) {
      return `**HDSP \u0641\u06CC\u0645\u0644\u06CC \u0648 \u0627\u06CC\u06AF\u0632\u06CC\u06A9\u0679\u0648 \u0688\u0631\u0627\u0626\u06CC\u0648\u0631\u0632 (\u06A9\u0631\u0627\u0686\u06CC):**

\u06C1\u0645 \u0627\u0633\u06A9\u0648\u0644 \u067E\u06A9 \u0627\u06CC\u0646\u0688 \u0688\u0631\u0627\u067E\u060C \u0622\u0641\u0633 \u0627\u0648\u0631 \u0641\u06CC\u0645\u0644\u06CC \u06A9\u06D2 \u0644\u06CC\u06D2 \u0628\u0627\u0627\u062E\u0644\u0627\u0642\u060C \u0644\u0627\u0626\u0633\u0646\u0633 \u06CC\u0627\u0641\u062A\u06C1 \u0688\u0631\u0627\u0626\u06CC\u0648\u0631\u0632 \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA:

- **\u062E\u0635\u0648\u0635\u06CC\u0627\u062A:** \u0648\u06CC\u0644\u0688 \u0688\u0631\u0627\u0626\u06CC\u0648\u0646\u06AF \u0644\u0627\u0626\u0633\u0646\u0633 (LTV/HTV)\u060C \u06A9\u0631\u0627\u0686\u06CC \u06A9\u06D2 \u062A\u0645\u0627\u0645 \u0631\u0648\u0679\u0633 \u0627\u0648\u0631 \u0679\u0631\u06CC\u0641\u06A9 \u0633\u06D2 \u0648\u0627\u0642\u0641\u06CC\u062A\u060C \u0645\u06CC\u0646\u0648\u0626\u0644 \u0627\u0648\u0631 \u0622\u0679\u0648\u0645\u06CC\u0679\u06A9 \u06AF\u0627\u0691\u06CC\u0648\u06BA \u06A9\u0627 \u062A\u062C\u0631\u0628\u06C1\u06D4
- **\u062A\u0646\u062E\u0648\u0627\u06C1:** Full-Time (10\u201312 \u06AF\u06BE\u0646\u0679\u06D2) \u062A\u0642\u0631\u06CC\u0628\u0627\u064B Rs. 30,000 \u2013 48,000 / \u0645\u0627\u06C1\u0627\u0646\u06C1\u06D4
- **\u062D\u0641\u0627\u0638\u062A:** \u067E\u0648\u0644\u06CC\u0633 \u06A9\u0644\u06CC\u0626\u0631\u0646\u0633\u060C \u0646\u0627\u062F\u0631\u0627 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 \u0627\u0648\u0631 3 \u0645\u0639\u062A\u0628\u0631 \u0636\u0627\u0645\u0646\u06D4

\u0688\u0631\u0627\u0626\u06CC\u0648\u0631 \u06A9\u0627 \u0627\u0646\u0679\u0631\u0648\u06CC\u0648 \u0634\u06CC\u0688\u0648\u0644 \u06A9\u0631\u0646\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2 \u06C1\u0645\u06CC\u06BA **0303 0230847** \u067E\u0631 \u06A9\u0627\u0644 \u06CC\u0627 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u06A9\u0631\u06CC\u06BA\u06D4`;
    }
    return `**HDSP Family & Executive Driver Placements (Karachi):**

We provide vetted, polite drivers for children school commutes, office transit, and family travel:

- **Key Qualifications:** Verified LTV/HTV driving license with traffic authorities, defensive driving record, automatic/manual transmission mastery, and Karachi route expertise.
- **Salary Estimate:** Full-Time (10\u201312 Hours): Rs. 30,000 \u2013 48,000 / month.
- **Verification:** Sindh Police verification, NADRA CNIC check, and 3 local guarantors.

Call or WhatsApp **0303 0230847** to review available driver CVs today!`;
  }
  if (lower.includes("address") || lower.includes("office") || lower.includes("location") || lower.includes("kahan") || lower.includes("pata") || lower.includes("timing") || lower.includes("phone") || lower.includes("contact")) {
    return `**HDSP (Home Domestic Service Provider) Contact & Office Details:**

- **Office Address:** Office UF-61, Defence Mall, DHA Phase 1, Karachi, Pakistan.
- **Phone / WhatsApp:** **0303 0230847** (International: +92 303 0230847)
- **Email:** hdsp1285@gmail.com
- **Visiting Timings:** Monday to Saturday: 9:00 AM \u2013 9:00 PM (Emergency WhatsApp booking active 24/7)
- **Coverage Areas:** All Karachi areas (DHA, Clifton, PECHS, Gulshan-e-Iqbal, Gulistan-e-Johar, North Nazimabad, Bahria Town, Scheme 33, Malir, Korangi, Askari).

You are welcome to visit our Defence Mall office to meet and interview candidates in person!`;
  }
  if (isUrdu) {
    return `**\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u06CC\u06A9\u0645! HDSP \u0645\u06CC\u06BA \u062E\u0648\u0634 \u0622\u0645\u062F\u06CC\u062F\u06D4**

\u06C1\u0645 \u0622\u067E \u06A9\u0648 \u06A9\u0631\u0627\u0686\u06CC \u06A9\u06D2 \u06A9\u0633\u06CC \u0628\u06BE\u06CC \u0639\u0644\u0627\u0642\u06D2 \u06A9\u06D2 \u0644\u06CC\u06D2 100% \u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u06AF\u06BE\u0631\u06CC\u0644\u0648 \u0639\u0645\u0644\u06C1 (\u0645\u0644\u0627\u0632\u0645\u06C1\u060C \u06A9\u06A9\u060C \u0641\u06CC\u0645\u0644\u06CC \u0688\u0631\u0627\u0626\u06CC\u0648\u0631\u060C \u0622\u06CC\u0627 \u0628\u0631\u0627\u0626\u06D2 \u0628\u0686\u06D2\u060C \u0627\u0648\u0631 \u067E\u06CC\u0634\u0646\u0679 \u0627\u0679\u06CC\u0646\u0688\u0646\u0679) \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u062A\u06D2 \u06C1\u06CC\u06BA\u06D4

\u06C1\u0645\u0627\u0631\u06D2 \u0639\u0645\u0644\u06D2 \u06A9\u06CC \u062C\u0627\u0646\u0686 \u0645\u06CC\u06BA \u0634\u0627\u0645\u0644 \u06C1\u06D2:
- **\u0646\u0627\u062F\u0631\u0627 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688 \u0627\u0648\u0631 \u067E\u062A\u06D2 \u06A9\u06CC \u062A\u0635\u062F\u06CC\u0642**
- **\u0633\u0646\u062F\u06BE \u067E\u0648\u0644\u06CC\u0633 \u0648 CPLC \u0631\u06CC\u06A9\u0627\u0631\u0688 \u0686\u06CC\u06A9**
- **\u06A9\u0645 \u0627\u0632 \u06A9\u0645 3 \u0645\u0639\u062A\u0628\u0631 \u0636\u0627\u0645\u0646 \u0628\u0645\u0639\u06C1 \u0634\u0646\u0627\u062E\u062A\u06CC \u06A9\u0627\u0631\u0688**
- **\u0645\u062A\u0628\u0627\u062F\u0644 \u06A9\u06CC \u06AF\u0627\u0631\u0646\u0679\u06CC (Replacement Guarantee)**

\u0628\u0631\u0627\u06C1 \u06A9\u0631\u0645 \u06C1\u0645\u06CC\u06BA \u062F\u0631\u062C \u0630\u06CC\u0644 \u062A\u0641\u0635\u06CC\u0644\u0627\u062A \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0631\u06CC\u06BA \u062A\u0627\u06A9\u06C1 \u06C1\u0645 \u0641\u0648\u0631\u06CC \u0637\u0648\u0631 \u067E\u0631 \u0627\u0645\u06CC\u062F\u0648\u0627\u0631 \u0634\u0627\u0631\u0679 \u0644\u0633\u0679 \u06A9\u0631 \u0633\u06A9\u06CC\u06BA:
1. **\u0622\u067E \u06A9\u0627 \u0646\u0627\u0645**
2. **\u0631\u0627\u0628\u0637\u06C1 / \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u0646\u0645\u0628\u0631**
3. **\u0645\u0637\u0644\u0648\u0628\u06C1 \u0639\u0645\u0644\u06C1** (\u0645\u062B\u0644\u0627\u064B \u0645\u0627\u0633\u06CC\u060C \u06A9\u06A9\u060C \u0688\u0631\u0627\u0626\u06CC\u0648\u0631\u060C \u0622\u06CC\u0627\u060C \u0646\u0631\u0633)
4. **\u06A9\u0627\u0645 \u06A9\u06CC \u0646\u0648\u0639\u06CC\u062A** (Full-Time\u060C Part-Time\u060C \u06CC\u0627 Live-In 24 \u06AF\u06BE\u0646\u0679\u06D2)
5. **\u06A9\u0631\u0627\u0686\u06CC \u0645\u06CC\u06BA \u0622\u067E \u06A9\u0627 \u0639\u0644\u0627\u0642\u06C1** (DHA\u060C \u06A9\u0644\u0641\u0679\u0646\u060C \u06AF\u0644\u0634\u0646 \u0648\u063A\u06CC\u0631\u06C1)

\u06CC\u0627 \u0628\u0631\u0627\u06C1 \u0631\u0627\u0633\u062A **0303 0230847** \u067E\u0631 \u0648\u0627\u0679\u0633 \u0627\u06CC\u067E \u06A9\u0631\u06CC\u06BA \u06CC\u0627 \u06C1\u0645\u0627\u0631\u06D2 \u062F\u0641\u062A\u0631 **Office UF-61, Defence Mall, DHA Phase 1, Karachi** \u062A\u0634\u0631\u06CC\u0641 \u0644\u0627\u0626\u06CC\u06BA\u06D4`;
  }
  return `**Assalam o Alaikum! Welcome to HDSP (Home Domestic Service Provider).**

We are Karachi's premier domestic staffing agency providing thoroughly vetted, trustworthy household staff across all areas of Karachi.

**Our Multi-Step Verification Includes:**
- Mandatory NADRA CNIC & address verification
- Sindh Police Clearance & CPLC background checks
- Minimum 3 registered local guarantors with valid CNICs
- In-person HR interviews at our Defence Mall office
- Hassle-free replacement guarantee

To help us find the perfect match for your home, please share:
1. **Full Name**
2. **Contact / WhatsApp Number**
3. **Staff Needed** (Maid, Cook, Driver, Nanny, Patient Attendant, etc.)
4. **Work Type** (Full-Time, Part-Time, Live-In 24/7)
5. **Preferred Location / Area in Karachi** (DHA, Clifton, PECHS, Gulshan, Bahria, etc.)
6. **Any Specific Duties or Family Preferences**

You can also connect directly with our hiring desk via WhatsApp or Call at **0303 0230847** or visit us at **Office UF-61, Defence Mall, DHA Phase 1, Karachi**.`;
}
app.post("/api/inquiries", (req, res) => {
  try {
    const { name, phone, staffType, workType, area, notes } = req.body;
    if (!name || !phone || !staffType) {
      return res.status(400).json({ error: "Name, phone, and staff required are mandatory" });
    }
    const refId = `HDSP-KHI-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const newInquiry = {
      id: refId,
      name,
      phone,
      staffType,
      workType: workType || "Full-Time",
      area: area || "Karachi",
      notes: notes || "",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      status: "Received"
    };
    inquiries.unshift(newInquiry);
    const messageText = `*HDSP Booking Request*
Reference: ${refId}
Name: ${name}
Phone: ${phone}
Staff Needed: ${staffType}
Work Type: ${workType}
Area: ${area}
Notes: ${notes || "None"}

Assalam o Alaikum, I would like to finalize candidate shortlisting for this booking.`;
    const whatsappUrl = `https://wa.me/923030230847?text=${encodeURIComponent(messageText)}`;
    return res.json({
      success: true,
      inquiry: newInquiry,
      whatsappUrl,
      contactPhone: "0303 0230847",
      officeAddress: "Office UF-61, Defence Mall, DHA Phase 1, Karachi, Pakistan"
    });
  } catch (err) {
    console.error("Error saving inquiry:", err);
    return res.status(500).json({ error: "Failed to process inquiry" });
  }
});
app.get("/api/inquiries", (_req, res) => {
  res.json({ inquiries });
});
function resolveBaseUrl(req) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  const proto = req.get("x-forwarded-proto") || req.protocol || "https";
  const host = req.get("x-forwarded-host") || req.get("host") || `localhost:${PORT}`;
  return `${proto}://${host}`;
}
function escapeHtmlAttr(str) {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function injectHeadSeo(html, req, config) {
  const baseUrl = resolveBaseUrl(req);
  const canonicalUrl = config.noindex ? `${baseUrl}${req.path}` : `${baseUrl}${config.path}`;
  const robotsValue = config.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const safeTitle = escapeHtmlAttr(config.title);
  const safeDesc = escapeHtmlAttr(config.description);
  const safeKeywords = escapeHtmlAttr(config.keywords);
  const schemaJson = buildSchemaGraphJson(config, baseUrl).replace(/<\/script>/gi, "<\\/script>");
  let out = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`).replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`).replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i, `<meta name="keywords" content="${safeKeywords}" />`).replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robotsValue}" />`).replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`).replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`).replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`).replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`);
  const extraHeadTags = [
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<script type="application/ld+json" id="hdsp-page-schema">${schemaJson}</script>`
  ].join("\n    ");
  out = out.replace("</head>", `    ${extraHeadTags}
  </head>`);
  return out;
}
app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return next();
  }
  const rawPath = req.path;
  if (rawPath.startsWith("/api/") || rawPath.startsWith("/@") || rawPath.startsWith("/src/") || rawPath.startsWith("/node_modules/") || rawPath.startsWith("/assets/") || /\.[a-zA-Z0-9]{2,6}$/.test(rawPath)) {
    return next();
  }
  const queryIdx = req.originalUrl.indexOf("?");
  const query = queryIdx !== -1 ? req.originalUrl.slice(queryIdx) : "";
  const normalized = (rawPath.replace(/\/+$/, "") || "/").toLowerCase();
  if (normalized in LEGACY_REDIRECTS) {
    return res.redirect(301, `${LEGACY_REDIRECTS[normalized]}${query}`);
  }
  if (rawPath !== "/" && rawPath !== normalized) {
    return res.redirect(301, `${normalized}${query}`);
  }
  return next();
});
app.get("/robots.txt", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.type("text/plain").send(
    `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin

Sitemap: ${baseUrl}/sitemap.xml
`
  );
});
app.get("/sitemap.xml", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const urls = getAllPublicRoutes();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(
    (u) => `  <url>
    <loc>${baseUrl}${u.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  ).join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
});
async function startServer() {
  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    const indexTemplate = fs.readFileSync(path.join(distDir, "index.html"), "utf-8");
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: "7d"
      })
    );
    app.get("*", (req, res) => {
      if (/\.[a-zA-Z0-9]{2,6}$/.test(req.path)) {
        return res.status(404).type("text/plain").send("Not Found");
      }
      const { config, is404 } = getSeoConfigForPath(req.path);
      const html = injectHeadSeo(indexTemplate, req, config);
      return res.status(is404 ? 404 : 200).type("text/html").set("Cache-Control", "no-cache").send(html);
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom"
    });
    app.use(vite.middlewares);
    app.get("*", async (req, res, next) => {
      if (/\.[a-zA-Z0-9]{2,6}$/.test(req.path)) {
        return next();
      }
      try {
        const rawTemplate = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const { config, is404 } = getSeoConfigForPath(req.path);
        const html = injectHeadSeo(transformed, req, config);
        return res.status(is404 ? 404 : 200).set({ "Content-Type": "text/html" }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        return next(err);
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HDSP Server running at http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
