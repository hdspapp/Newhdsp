import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  MessageCircle,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Bot,
  User,
  Send,
  Calendar,
  Building,
  Check,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  FileCheck,
  Home as HomeIcon,
  Grid,
  Map,
  HelpCircle,
  Phone,
  Eye,
  Search,
  Mail,
  Award,
  Headphones,
  BookOpen,
  Lock
} from 'lucide-react';
import { HdspChatAssistant } from './components/HdspChatAssistant';
import { CategoryDetailPage } from './components/CategoryDetailPage';
import { CategoryGroupPage } from './components/CategoryGroupPage';
import { AboutUsPage } from './components/AboutUsPage';
import { SalaryGuidePage } from './components/SalaryGuidePage';
import { NotFoundPage } from './components/NotFoundPage';
import { FaqPage, FAQ_ITEMS } from './components/FaqPage';
import { CategoryCarousel } from './components/CategoryCarousel';
import { Hero } from './components/Hero';
import { TestimonialsSection } from './components/TestimonialsSection';
import { PakistanSeoGuide } from './components/PakistanSeoGuide';
import { Breadcrumbs } from './components/Breadcrumbs';
import { BlogsPage, BlogPostPage } from './components/BlogsPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { useCms } from './context/CmsContext';
import { CategoryGroupKey, CmsCategory, getCategoryUrl } from './data/cmsDefaults';
import {
  PageTab,
  CategoryGroupId,
  ServiceCategoryId,
  CATEGORY_GROUPS,
  getPathForRoute,
  parseRouteFromPath,
  PAGE_SEO_MAP,
  CATEGORY_SEO_MAP,
  applyRouteSeo,
} from './utils/seo';
import { hdspLogo } from './assets/images/index';

export type { PageTab };

const GROUP_ID_TO_KEY: Record<CategoryGroupId, CategoryGroupKey> = {
  'domestic-staff': 'domestic',
  'medical-home-care': 'medical',
  'office-janitorial-staff': 'commercial',
};

const GROUP_KEY_TO_ID: Record<CategoryGroupKey, CategoryGroupId> = {
  domestic: 'domestic-staff',
  medical: 'medical-home-care',
  commercial: 'office-janitorial-staff',
};

export default function App() {
  const { categories, settings } = useCms();

  const initialRoute = typeof window !== 'undefined'
    ? parseRouteFromPath(window.location.pathname)
    : { page: 'home' as PageTab, groupId: null, serviceId: null, blogSlug: null };

  const [currentPage, setCurrentPage] = useState<PageTab>(initialRoute.page);
  const [selectedGroupId, setSelectedGroupId] = useState<CategoryGroupId | null>(initialRoute.groupId);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(initialRoute.serviceId);
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(initialRoute.blogSlug || null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'domestic' | 'medical' | 'commercial'>('all');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    staffType: 'House Maid (Masi)',
    workType: 'Live-In (24/7)',
    area: 'DHA Phase 1-8',
    notes: '',
  });

  const [formSubmitted, setFormSubmitted] = useState(false);

  const phoneDisplay = settings.phoneDisplay;
  const phoneRaw = settings.phoneRaw;
  const phoneIntl = settings.whatsappIntl;
  const officeAddress = settings.officeAddress;
  const emailAddress = settings.email;
  const workingHours = settings.workingHours;

  // Sync browser back/forward buttons with SPA route state
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setCurrentPage(parsed.page);
      setSelectedGroupId(parsed.groupId);
      setSelectedServiceId(parsed.serviceId);
      setSelectedBlogSlug(parsed.blogSlug || null);
      setMobileMenuOpen(false);
      setCategoriesMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll to top & update SEO title, meta description, canonical URL, and JSON-LD schema
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (currentPage === 'blog-post') {
      // Handled dynamically by BlogPostPage once article resolves
      return;
    }

    if (currentPage === 'service' && selectedServiceId) {
      const detail = categories.find(
        (c) => c.id === selectedServiceId || c.slug === selectedServiceId
      );
      if (selectedServiceId in CATEGORY_SEO_MAP) {
        const seo = CATEGORY_SEO_MAP[selectedServiceId as ServiceCategoryId];
        applyRouteSeo(seo, detail ? {
          serviceData: {
            name: `${detail.title} Services in Karachi`,
            serviceType: detail.title,
            description: detail.desc,
            salaryRange: detail.salary,
            faqs: detail.faq,
          },
        } : undefined);
      } else if (detail) {
        const parentGroupId = GROUP_KEY_TO_ID[detail.categoryGroup] || 'domestic-staff';
        const parentGroup = CATEGORY_GROUPS[parentGroupId];
        const path = getCategoryUrl(detail);
        applyRouteSeo(
          {
            title: `${detail.title} Services in Karachi | HDSP`,
            description: detail.desc,
            keywords: `${detail.title}, ${detail.title} Karachi, HDSP domestic staff Pakistan`,
            path,
            priority: '0.85',
            changefreq: 'weekly',
            schemaType: 'Service',
            breadcrumbs: [
              { name: 'Home', path: '/' },
              { name: parentGroup.shortName, path: parentGroup.path },
              { name: detail.title, path },
            ],
          },
          {
            serviceData: {
              name: `${detail.title} Services in Karachi`,
              serviceType: detail.title,
              description: detail.desc,
              salaryRange: detail.salary,
              faqs: detail.faq,
            },
          }
        );
      } else {
        applyRouteSeo(PAGE_SEO_MAP.categories);
      }
    } else if (currentPage === 'group' && selectedGroupId) {
      applyRouteSeo(PAGE_SEO_MAP[selectedGroupId] || PAGE_SEO_MAP.categories);
    } else if (currentPage === 'faqs') {
      applyRouteSeo(PAGE_SEO_MAP.faqs, {
        faqsList: FAQ_ITEMS.map((item) => ({ q: item.question, a: item.answer })),
      });
    } else {
      applyRouteSeo(PAGE_SEO_MAP[currentPage] || PAGE_SEO_MAP.home);
    }
  }, [currentPage, selectedGroupId, selectedServiceId, selectedBlogSlug, categories]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    const text = `*New Hiring Request - HDSP Karachi*\n\n` +
      `*Client Name:* ${formData.name}\n` +
      `*Phone / WhatsApp:* ${formData.phone}\n` +
      `*Staff Needed:* ${formData.staffType}\n` +
      `*Work Type:* ${formData.workType}\n` +
      `*Location in Karachi:* ${formData.area}\n` +
      `*Special Requirements:* ${formData.notes || 'None'}\n\n` +
      `Assalam o Alaikum, please share verified candidate profiles for this requirement.`;

    const waUrl = `https://wa.me/${phoneIntl}?text=${encodeURIComponent(text)}`;
    setFormSubmitted(true);
    window.open(waUrl, '_blank');
  };

  const services: CmsCategory[] = categories;

  const verificationPoints = [
    {
      step: '1',
      title: 'CNIC & NADRA Biometric Verification',
      desc: 'Original National ID card check with NADRA biometric records, ensuring verified legal identity and permanent residential address.',
    },
    {
      step: '2',
      title: 'Sindh Police Clearance & CPLC Checks',
      desc: 'Background screening with Karachi Police station records and Citizens-Police Liaison Committee (CPLC) databases for a clean record.',
    },
    {
      step: '3',
      title: 'Minimum 3 Registered Local Guarantors',
      desc: 'Every applicant provides 3 credible local guarantors with valid CNIC copies, active phone numbers, and signed liability affidavits.',
    },
    {
      step: '4',
      title: 'In-Person HR Interview & Assessment',
      desc: 'Face-to-face evaluation of personal demeanor, communication, domestic skills, and cleanliness conducted at our Defence Mall office.',
    },
    {
      step: '5',
      title: '100% Replacement Warranty',
      desc: 'Prompt, hassle-free replacement if hired staff does not meet your household expectations within the agreed contract duration.',
    },
  ];

  const areas = [
    { name: 'DHA (Phases 1 to 8 & Extension)', dispatch: 'Within 2–4 Hours', tag: 'High Priority' },
    { name: 'Clifton (Blocks 1 to 9 & Sea View)', dispatch: 'Within 2–4 Hours', tag: 'High Priority' },
    { name: 'PECHS & Tariq Road Vicinity', dispatch: 'Within 3–5 Hours', tag: 'Fast Dispatch' },
    { name: 'Gulshan-e-Iqbal (Blocks 1 to 19)', dispatch: 'Within 3–5 Hours', tag: 'Fast Dispatch' },
    { name: 'Gulistan-e-Johar (Blocks 1 to 20)', dispatch: 'Within 4–6 Hours', tag: 'Available' },
    { name: 'North Nazimabad & FB Area', dispatch: 'Within 4–6 Hours', tag: 'Available' },
    { name: 'Bahria Town Karachi (All Precincts)', dispatch: 'Same Day / 24 Hours', tag: 'Gated Community' },
    { name: 'Scheme 33 & Saadi Town', dispatch: 'Within 4–6 Hours', tag: 'Available' },
    { name: 'Malir Cantt & Askari 4 & 5', dispatch: 'Within 3–5 Hours', tag: 'Fast Dispatch' },
    { name: 'Korangi & Defence View', dispatch: 'Within 4–6 Hours', tag: 'Available' },
  ];

  const pushHistoryUrl = (page: PageTab, param: string | null = null, explicitPath?: string) => {
    const targetPath = explicitPath || getPathForRoute(page, param);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page, param }, '', targetPath);
    }
  };

  const switchPage = (page: PageTab, param: string | null = null) => {
    setCurrentPage(page);
    if (page === 'group') {
      setSelectedGroupId(param as CategoryGroupId | null);
      setSelectedServiceId(null);
      setSelectedBlogSlug(null);
      pushHistoryUrl(page, param);
    } else if (page === 'service' && param) {
      const cat = categories.find((c) => c.id === param || c.slug === param);
      setSelectedServiceId(cat ? cat.id : param);
      setSelectedGroupId(cat ? GROUP_KEY_TO_ID[cat.categoryGroup] : null);
      setSelectedBlogSlug(null);
      pushHistoryUrl(page, param, cat ? getCategoryUrl(cat) : undefined);
    } else if (page === 'blog-post') {
      setSelectedBlogSlug(param);
      setSelectedGroupId(null);
      setSelectedServiceId(null);
      pushHistoryUrl(page, param);
    } else {
      setSelectedGroupId(null);
      setSelectedServiceId(null);
      setSelectedBlogSlug(null);
      pushHistoryUrl(page, param);
    }
    setMobileMenuOpen(false);
    setCategoriesMenuOpen(false);
  };

  const handleHireClick = (categoryTitle: string) => {
    setFormData((prev) => ({ ...prev, staffType: categoryTitle }));
    switchPage('contact', null);
  };

  const openServicePage = (catId: string) => {
    switchPage('service', catId);
  };

  const openGroupPage = (groupId: CategoryGroupId) => {
    switchPage('group', groupId);
  };

  const filteredServices =
    categoryFilter === 'all'
      ? services
      : services.filter((s) => s.categoryGroup === categoryFilter);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col justify-between">
      {/* Top Header Bar */}
      <div>
        <div className="bg-emerald-950 text-white text-xs py-2 px-4 border-b border-emerald-900">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-700 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                Karachi
              </span>
              <span className="font-medium">HDSP: Home Domestic Service Provider • 100% Verified Domestic Staff</span>
            </div>
            <div className="flex items-center gap-4 font-bold text-xs">
              <a href={`tel:${phoneRaw}`} className="text-emerald-300 hover:text-white flex items-center gap-1 group">
                <PhoneCall className="w-3.5 h-3.5 animate-icon-wiggle" />
                <span>{phoneDisplay}</span>
              </a>
              <span className="text-emerald-800">|</span>
              <a
                href={`https://wa.me/${phoneIntl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:text-white flex items-center gap-1.5 group"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <MessageCircle className="w-3.5 h-3.5 animate-pulse-glow" />
                <span>WhatsApp: {phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            {/* Brand */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                switchPage('home');
              }}
              className="flex items-center gap-3 text-left cursor-pointer group py-1"
            >
              <div className="flex flex-col items-center">
                <img
                  src={hdspLogo}
                  alt="HDSP - Home Domestic Service Provider Karachi Official Emblem"
                  className="w-14 h-14 sm:w-16 sm:h-16 object-contain rounded-full shadow-md border-2 border-emerald-600/30 bg-white p-0.5 group-hover:scale-105 transition shrink-0"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[9px] sm:text-[10px] font-bold text-emerald-950 uppercase tracking-tight text-center leading-tight mt-1 max-w-[115px] sm:max-w-[130px] hidden xs:block">
                  Home Domestic Service Provider
                </span>
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 leading-none">HDSP</span>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full uppercase">
                    Karachi
                  </span>
                </div>
                <span className="text-xs sm:text-sm text-slate-800 font-bold leading-tight mt-1">
                  Home Domestic Service Provider
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium">
                  100% Verified Domestic Staff
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links with Categories & Subcategories Dropdown */}
            <nav aria-label="Main Navigation" className="hidden md:flex items-center gap-1 text-xs font-bold text-slate-700">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('home');
                }}
                className={`px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'home'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <HomeIcon className="w-3.5 h-3.5" />
                <span>Home</span>
              </a>

              {/* Categories Dropdown Menu */}
              <div
                className="relative"
                onMouseEnter={() => setCategoriesMenuOpen(true)}
                onMouseLeave={() => setCategoriesMenuOpen(false)}
              >
                <a
                  href="/categories"
                  onClick={(e) => {
                    e.preventDefault();
                    switchPage('categories');
                  }}
                  aria-expanded={categoriesMenuOpen}
                  className={`px-3 py-2 rounded-xl transition cursor-pointer flex items-center gap-1 ${
                    currentPage === 'categories' || currentPage === 'group' || currentPage === 'service'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Categories</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </a>

                {categoriesMenuOpen && (
                  <div className="absolute left-0 top-full pt-2 w-[540px] z-50">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <a
                          href="/categories"
                          onClick={(e) => {
                            e.preventDefault();
                            switchPage('categories');
                          }}
                          className="text-xs font-extrabold text-emerald-800 hover:underline flex items-center gap-1"
                        >
                          <span>All Categories &amp; Services Directory</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href="/salary-guide"
                          onClick={(e) => {
                            e.preventDefault();
                            switchPage('salary-guide');
                          }}
                          className="text-[11px] font-bold text-slate-600 hover:text-emerald-800 underline"
                        >
                          2026 Salary Guide
                        </a>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((group) => {
                          const groupKey = GROUP_ID_TO_KEY[group.id];
                          const groupServices = services.filter((item) => item.categoryGroup === groupKey);
                          return (
                            <div key={group.id} className="space-y-1.5">
                              <a
                                href={group.path}
                                onClick={(e) => {
                                  e.preventDefault();
                                  openGroupPage(group.id);
                                }}
                                className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-900 hover:text-emerald-700 border-b border-slate-100 pb-1"
                              >
                                {group.shortName}
                              </a>
                              <ul className="space-y-1">
                                {groupServices.map((svcObj) => (
                                  <li key={svcObj.id}>
                                    <a
                                      href={getCategoryUrl(svcObj)}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        openServicePage(svcObj.id);
                                      }}
                                      className="block text-xs font-medium text-slate-700 hover:text-emerald-800 hover:bg-emerald-50 px-2 py-1 rounded-lg transition"
                                    >
                                      {svcObj.title}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <a
                href="/verification"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('verification');
                }}
                className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'verification'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verification</span>
              </a>

              <a
                href="/karachi-areas"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('areas');
                }}
                className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'areas'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>Areas</span>
              </a>

              <a
                href="/blogs"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('blogs');
                }}
                className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'blogs' || currentPage === 'blog-post'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Blogs</span>
              </a>

              <a
                href="/about-us"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('about');
                }}
                className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'about'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Building className="w-3.5 h-3.5 text-emerald-600" />
                <span>About Us</span>
              </a>

              <a
                href="/faqs"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('faqs');
                }}
                className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  currentPage === 'faqs'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>FAQs</span>
              </a>

              <a
                href="/contact-us"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('contact');
                }}
                className={`ml-1.5 px-4 py-2 rounded-xl text-white font-bold transition shadow-xs cursor-pointer ${
                  currentPage === 'contact'
                    ? 'bg-emerald-900 hover:bg-emerald-950'
                    : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                Book Staff
              </a>
            </nav>

            {/* Mobile Hamburger Trigger */}
            <div className="flex items-center gap-2 md:hidden">
              <a
                href="/contact-us"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('contact');
                }}
                className="bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
              >
                Book
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Menu"
                className="p-2 text-slate-700 hover:text-slate-900"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu (Crawlable HTML Links) */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 text-sm font-semibold text-slate-800">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('home');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'home' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <HomeIcon className="w-4 h-4 text-emerald-700" />
                <span>Home Page</span>
              </a>

              <a
                href="/categories"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('categories');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'categories' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <Grid className="w-4 h-4 text-emerald-700" />
                <span>All Staff Categories</span>
              </a>

              <div className="pl-6 space-y-1 pb-1">
                {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((g) => (
                  <a
                    key={g.id}
                    href={g.path}
                    onClick={(e) => {
                      e.preventDefault();
                      openGroupPage(g.id);
                    }}
                    className="block py-1.5 px-2.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    → {g.shortName}
                  </a>
                ))}
              </div>

              <a
                href="/verification"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('verification');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'verification' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Verification Standards (3 Guarantors)</span>
              </a>

              <a
                href="/karachi-areas"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('areas');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'areas' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <Map className="w-4 h-4 text-emerald-700" />
                <span>Karachi Locations Covered</span>
              </a>

              <a
                href="/salary-guide"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('salary-guide');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'salary-guide' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <FileCheck className="w-4 h-4 text-emerald-700" />
                <span>2026 Salary &amp; Hiring Guide</span>
              </a>

              <a
                href="/blogs"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('blogs');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'blogs' || currentPage === 'blog-post'
                    ? 'bg-emerald-50 text-emerald-800 font-bold'
                    : ''
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-700" />
                <span>Blogs &amp; Hiring Guides</span>
              </a>

              <a
                href="/about-us"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('about');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'about' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <Building className="w-4 h-4 text-emerald-700" />
                <span>About HDSP Karachi</span>
              </a>

              <a
                href="/faqs"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('faqs');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'faqs' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                <span>Frequently Asked Questions (FAQs)</span>
              </a>

              <a
                href="/assistant"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('assistant');
                }}
                className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2 ${
                  currentPage === 'assistant' ? 'bg-emerald-50 text-emerald-800 font-bold' : ''
                }`}
              >
                <Bot className="w-4 h-4 text-emerald-700" />
                <span>Ask HDSP Assistant (AI)</span>
              </a>

              <a
                href="/contact-us"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('contact');
                }}
                className="w-full text-center bg-emerald-700 text-white font-bold py-2.5 rounded-xl mt-2 block"
              >
                Contact &amp; Book Staff Online
              </a>
            </div>
          )}
        </header>

        {/* Main Content Render by Page */}
        <main>
          {/* ================= PAGE 1: HOME ================= */}
          {currentPage === 'home' && (
            <div>
              {/* Grand Hero Section */}
              <Hero
                onOpenBooking={(role) => {
                  if (role) setFormData((prev) => ({ ...prev, staffType: role }));
                  switchPage('contact');
                }}
                onOpenChatWithPrompt={(_prompt) => {
                  switchPage('assistant');
                }}
              />

              {/* Direct Quick Category & Main Hub Links */}
              <section className="py-6 bg-emerald-900 text-white text-xs">
                <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="font-bold text-emerald-300 mr-2 uppercase tracking-wider">
                    Category Pages:
                  </span>
                  {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((g) => (
                    <a
                      key={g.id}
                      href={g.path}
                      onClick={(e) => {
                        e.preventDefault();
                        openGroupPage(g.id);
                      }}
                      className="bg-emerald-950/70 hover:bg-emerald-800 text-emerald-200 font-bold px-3 py-1.5 rounded-lg border border-emerald-600/60 transition cursor-pointer"
                    >
                      {g.shortName}
                    </a>
                  ))}
                  {services.map((s) => (
                    <a
                      key={s.id}
                      href={getCategoryUrl(s)}
                      onClick={(e) => {
                        e.preventDefault();
                        openServicePage(s.id);
                      }}
                      className="bg-emerald-800/80 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg border border-emerald-700 transition cursor-pointer"
                    >
                      {s.title}
                    </a>
                  ))}
                </div>
              </section>

              {/* All Categories Carousel Section */}
              <section className="py-14 bg-white border-b border-slate-200">
                <div className="max-w-6xl mx-auto px-4">
                  <CategoryCarousel
                    services={services}
                    onViewDetails={openServicePage}
                    onHire={handleHireClick}
                  />
                </div>
              </section>

              {/* 3 Steps to Hire */}
              <section className="py-12 bg-slate-50 border-t border-slate-200">
                <div className="max-w-4xl mx-auto px-4 text-center">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
                    Verified Domestic Staff Hasil Karne Ka Behtareen Tareeqa (3 Easy Steps)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mb-8 max-w-2xl mx-auto">
                    24 se 48 ghante mein police-verified house maids (masi), cooks, drivers, aur caregivers ka interview apne ghar ya hamare DHA Phase 1 office mein karwayein.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-bold flex items-center justify-center text-sm mb-3">
                        1
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">Apni Requirement Share Karein</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Batayein ke aap ko maid (masi), cook, driver, nanny, ya patient attendant chahiye, shift timing aur Karachi ka ilaqa select karein.
                      </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-bold flex items-center justify-center text-sm mb-3">
                        2
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">Verified CVs &amp; Interviews</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Hum NADRA CNIC verification ke sath profiles share karte hain aur Defence Mall office ya aap ke ghar par interview arrange karte hain.
                      </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-bold flex items-center justify-center text-sm mb-3">
                        3
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">3 Guarantors &amp; Safe Placement</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Staff Sindh Police clearance, 3 registered local guarantors, aur HDSP ki replacement warranty ke sath join karta hai.
                      </p>
                    </div>
                  </div>

                  <div className="mt-8">
                    <a
                      href="/contact-us"
                      onClick={(e) => {
                        e.preventDefault();
                        switchPage('contact');
                      }}
                      className="inline-block bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 px-6 rounded-xl text-sm shadow-md transition cursor-pointer"
                    >
                      Abhi Staff Booking Start Karein
                    </a>
                  </div>
                </div>
              </section>

              {/* Pakistan & Karachi SEO Guide, Salary Benchmark Table & PAA */}
              <PakistanSeoGuide onNavigate={(page, param) => switchPage(page, param ?? null)} />

              {/* Customer Testimonials Section with Karachi Reviews & Star Ratings */}
              <TestimonialsSection
                onBookStaff={() => switchPage('contact')}
                phoneIntl={phoneIntl}
                phoneDisplay={phoneDisplay}
              />
            </div>
          )}

          {/* ================= PAGE 2: CATEGORIES DIRECTORY ================= */}
          {currentPage === 'categories' && (
            <div className="py-10 sm:py-12 bg-slate-50 min-h-[70vh]">
              <div className="max-w-6xl mx-auto px-4">
                <Breadcrumbs
                  items={[
                    { label: 'Home', href: '/', onClick: () => switchPage('home') },
                    { label: 'Staff Categories', href: '/categories' },
                  ]}
                />

                {/* Categories Page Heading Banner */}
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                    Best Quality at Affordable Prices
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                    Apni Requirement Ke Mutabiq Verified Domestic Staff Choose Karein
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    Browse our 3 main category hubs or select any individual role page below for full job duties, shift timings, Karachi salary rates, and 5-step police &amp; NADRA verification standards.
                  </p>
                </div>

                {/* 3 Main Category Hub Pages */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                  {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((g) => (
                    <a
                      key={g.id}
                      href={g.path}
                      onClick={(e) => {
                        e.preventDefault();
                        openGroupPage(g.id);
                      }}
                      className="bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-5 shadow-2xs transition flex flex-col justify-between group"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          Main Category ({g.serviceIds.length})
                        </span>
                        <h2 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-800 mt-2">
                          {g.shortName}
                        </h2>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{g.tagline}</p>
                      </div>
                      <div className="mt-4 pt-2 border-t border-slate-100 text-xs font-bold text-emerald-800 flex items-center justify-between">
                        <span>Explore {g.shortName} Hub</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </a>
                  ))}
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                  {[
                    { id: 'all', label: `All Roles (${services.length})` },
                    { id: 'domestic', label: 'Domestic Staff' },
                    { id: 'medical', label: 'Patient & Senior Care' },
                    { id: 'commercial', label: 'Commercial' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setCategoryFilter(f.id as any)}
                      className={`text-xs font-bold px-3.5 py-1.5 rounded-xl transition cursor-pointer ${
                        categoryFilter === f.id
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredServices.map((s) => {
                    const serviceHref = getCategoryUrl(s);
                    return (
                      <div
                        key={s.id}
                        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                      >
                        <div>
                          {/* Photo clicking opens dedicated service page */}
                          <a
                            href={serviceHref}
                            onClick={(e) => {
                              e.preventDefault();
                              openServicePage(s.id);
                            }}
                            className="relative aspect-4/3 w-full overflow-hidden bg-slate-100 cursor-pointer block"
                          >
                            <img
                              src={s.image}
                              alt={`Verified ${s.title} staffing in Karachi`}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            />
                            <div className="absolute top-2.5 right-2.5 bg-emerald-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                              {s.tag}
                            </div>
                          </a>

                          <div className="p-4">
                            <h2 className="font-bold text-slate-900 text-base group-hover:text-emerald-800 transition">
                              <a
                                href={serviceHref}
                                onClick={(e) => {
                                  e.preventDefault();
                                  openServicePage(s.id);
                                }}
                              >
                                {s.title}
                              </a>
                            </h2>
                            <p className="text-xs text-emerald-700 font-semibold mb-2">{s.urdu}</p>
                            <p className="text-xs text-slate-600 leading-relaxed mb-3">{s.desc}</p>
                          </div>
                        </div>

                        <div className="p-4 pt-0">
                          <div className="pt-3 border-t border-slate-100 space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400 font-medium">Estimated:</span>
                              <span className="font-bold text-emerald-800">{s.salary}</span>
                            </div>
                            <div className="text-[11px] text-slate-500">{s.timing}</div>

                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <a
                                href={serviceHref}
                                onClick={(e) => {
                                  e.preventDefault();
                                  openServicePage(s.id);
                                }}
                                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-600" />
                                <span>View Page</span>
                              </a>
                              <button
                                onClick={() => handleHireClick(s.title)}
                                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer shadow-xs"
                              >
                                <span>Hire</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= PAGE 2B: MAIN CATEGORY HUB ================= */}
          {currentPage === 'group' && selectedGroupId && (
            <CategoryGroupPage
              groupId={selectedGroupId}
              onNavigate={(page, param) => switchPage(page, param ?? null)}
              onBookStaff={(title) => handleHireClick(title || 'House Maid (Masi)')}
            />
          )}

          {/* ================= PAGE 2C: INDIVIDUAL SERVICE PAGE ================= */}
          {currentPage === 'service' && selectedServiceId && (
            <CategoryDetailPage
              categoryId={selectedServiceId}
              onBack={() => switchPage('categories', null)}
              onBookNow={handleHireClick}
              onNavigate={(page, param) => switchPage(page, param ?? null)}
            />
          )}

          {/* ================= PAGE 3: VERIFICATION ================= */}
          {currentPage === 'verification' && (
            <div className="py-10 sm:py-12 bg-white min-h-[70vh]">
              <div className="max-w-4xl mx-auto px-4">
                <Breadcrumbs
                  items={[
                    { label: 'Home', href: '/', onClick: () => switchPage('home') },
                    { label: 'Verification Protocol', href: '/verification' },
                  ]}
                />

                {/* Verification Page Heading Banner */}
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                    Why Customers Trust Us?
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                    Hamari Services Kyun Choose Karein? (5-Step Police &amp; NADRA Verification)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    Aap ke ghar aur family ki safety sab se pehle hai. Dekhein ke HDSP hiring se pehle NADRA CNIC check, Sindh Police clearance aur 3 local guarantors ki tasdeeq kaise karta hai.
                  </p>
                </div>

                <div className="space-y-4">
                  {verificationPoints.map((p) => (
                    <div
                      key={p.step}
                      className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white font-extrabold flex items-center justify-center shrink-0 text-base shadow-xs">
                        {p.step}
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900 text-base">{p.title}</h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{p.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* What You Receive Dossier */}
                <div className="mt-8 bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FileCheck className="w-5 h-5 text-emerald-700" />
                    <h3 className="font-bold text-slate-900 text-base">Employer Legal Dossier Provided to You</h3>
                  </div>
                  <p className="text-xs text-slate-600 mb-4">
                    Upon candidate hiring, you receive a complete verified physical and digital record folder:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-800">
                    <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Original CNIC photocopy & NADRA verification report</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Sindh Police station clearance & CPLC record slip</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>3 Guarantor signed affidavits with CNIC copies</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Official HDSP replacement agreement & warranty</span>
                    </div>
                  </div>
                </div>

                {/* Replacement Warranty Card */}
                <div className="mt-8 bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                  <div>
                    <h3 className="font-bold text-base text-emerald-300">Replacement Guarantee Policy</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      If staff leaves or does not suit your household, HDSP coordinates an immediate replacement candidate without hassle.
                    </p>
                  </div>
                  <a
                    href="/contact-us"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('contact');
                    }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-5 py-2.5 rounded-xl text-xs shrink-0 cursor-pointer"
                  >
                    Hire with Warranty
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ================= PAGE 4: KARACHI AREAS ================= */}
          {currentPage === 'areas' && (
            <div className="py-10 sm:py-12 bg-slate-50 min-h-[70vh]">
              <div className="max-w-4xl mx-auto px-4">
                <Breadcrumbs
                  items={[
                    { label: 'Home', href: '/', onClick: () => switchPage('home') },
                    { label: 'Karachi Service Areas', href: '/karachi-areas' },
                  ]}
                />

                {/* Karachi Areas Heading Banner */}
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                    Karachi Coverage &amp; Dispatch
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
                    Karachi Mein Verified Staff Kahan Milega? All Areas Covered
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    Hum DHA, Clifton, PECHS, Gulshan-e-Iqbal, Jauhar, North Nazimabad aur Bahria Town Karachi mein pre-screened maids, cooks, drivers aur caregivers fast dispatch karte hain.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {areas.map((a, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between shadow-2xs hover:border-emerald-400 transition"
                    >
                      <div>
                        <h2 className="font-bold text-sm text-slate-900">{a.name}</h2>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Interview setup: {a.dispatch}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                        {a.tag}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Office Box */}
                <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <Building className="w-4 h-4 text-emerald-700" />
                      <span>Visit HDSP Head Office for In-Person Interviews</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong>Address:</strong> {officeAddress}
                    </p>
                    <p className="text-xs text-slate-500">
                      Timings: {workingHours} • WhatsApp: {phoneDisplay}
                    </p>
                  </div>
                  <a
                    href={`https://wa.me/${phoneIntl}?text=${encodeURIComponent('Assalam o Alaikum, I would like to visit your Defence Mall office for candidate interviews.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs shrink-0 flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Schedule Office Visit</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* ================= PAGE 5: FAQS PAGE ================= */}
          {currentPage === 'faqs' && (
            <FaqPage
              onBookStaff={() => switchPage('contact')}
              onNavigate={(page, param) => switchPage(page, param ?? null)}
            />
          )}

          {/* ================= PAGE 5B: ABOUT US ================= */}
          {currentPage === 'about' && (
            <AboutUsPage onNavigate={(page, param) => switchPage(page, param ?? null)} />
          )}

          {/* ================= PAGE 5C: 2026 SALARY GUIDE ================= */}
          {currentPage === 'salary-guide' && (
            <SalaryGuidePage onNavigate={(page, param) => switchPage(page, param ?? null)} />
          )}

          {/* ================= PAGE 5D: BLOGS LIST & ARTICLE DETAIL ================= */}
          {currentPage === 'blogs' && (
            <BlogsPage
              onNavigate={(page, param) => switchPage(page, param ?? null)}
              onBookStaff={(title) => handleHireClick(title || 'House Maid (Masi)')}
            />
          )}

          {currentPage === 'blog-post' && selectedBlogSlug && (
            <BlogPostPage
              slug={selectedBlogSlug}
              onNavigate={(page, param) => switchPage(page, param ?? null)}
              onBookStaff={(title) => handleHireClick(title || 'House Maid (Masi)')}
            />
          )}

          {/* ================= PAGE 5E: ADMIN CMS PANEL ================= */}
          {currentPage === 'admin' && (
            <AdminDashboardPage onNavigate={(page, param) => switchPage(page, param ?? null)} />
          )}

          {/* ================= PAGE 6: CONTACT US & BOOK STAFF ================= */}
          {currentPage === 'contact' && (
            <div className="py-10 sm:py-12 bg-white min-h-[70vh]">
              <div className="max-w-4xl mx-auto px-4">
                <Breadcrumbs
                  items={[
                    { label: 'Home', href: '/', onClick: () => switchPage('home') },
                    { label: 'Contact & Book Staff', href: '/contact-us' },
                  ]}
                />

                {/* Direct Office Info Bar for Contact Page */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 text-xs">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Karachi Head Office</div>
                      <div className="text-slate-600">{officeAddress}</div>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5">
                    <PhoneCall className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Phone &amp; WhatsApp</div>
                      <a href={`tel:${phoneRaw}`} className="text-emerald-800 font-bold hover:underline">
                        {phoneDisplay}
                      </a>
                      <span className="text-slate-500 block">{emailAddress}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">Office Hours</div>
                      <div className="text-slate-600">{workingHours}</div>
                      <div className="text-emerald-700 font-semibold">WhatsApp Active 24/7</div>
                    </div>
                  </div>
                </div>

                {/* Booking Page Heading Banner */}
                <div className="border-2 border-emerald-600/30 bg-emerald-50/20 rounded-2xl p-6 sm:p-8 shadow-sm">
                  <div className="text-center mb-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                      Contact Us &amp; Staff Booking
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                      Contact Us for Verified Maid, Cook, Driver or Caregiver in Karachi
                    </h1>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Apni requirement submit karein — hum aap ko 3 registered guarantors aur police verification ke sath CVs WhatsApp par bhej denge.
                    </p>
                  </div>

                  {formSubmitted ? (
                    <div className="bg-emerald-100/70 border border-emerald-300 rounded-xl p-6 text-center space-y-3">
                      <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                      <h3 className="font-bold text-emerald-950 text-base">Request Prepared for WhatsApp!</h3>
                      <p className="text-xs text-emerald-800 leading-relaxed">
                        Your hiring request is ready for HDSP coordinator at <strong>{phoneDisplay}</strong>. Click below to initiate WhatsApp chat:
                      </p>
                      <div className="pt-2 flex flex-col gap-2">
                        <a
                          href={`https://wa.me/${phoneIntl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl text-sm inline-flex items-center justify-center gap-2 shadow-sm"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Open WhatsApp Chat ({phoneDisplay})</span>
                        </a>
                        <button
                          onClick={() => setFormSubmitted(false)}
                          className="text-slate-600 text-xs hover:underline cursor-pointer"
                        >
                          Submit another requirement
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            1. Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Tariq Siddiqui"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            2. WhatsApp / Phone *
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. 0300 1234567"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            3. Staff Needed *
                          </label>
                          <select
                            value={formData.staffType}
                            onChange={(e) => setFormData({ ...formData, staffType: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-emerald-600 focus:outline-none"
                          >
                            {services.map((s) => (
                              <option key={s.id} value={s.title}>
                                {s.title} ({s.urdu})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            4. Work Arrangement *
                          </label>
                          <select
                            value={formData.workType}
                            onChange={(e) => setFormData({ ...formData, workType: e.target.value })}
                            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-emerald-600 focus:outline-none"
                          >
                            <option value="Live-In (24/7)">Live-In (24/7)</option>
                            <option value="Full-Time (8–10 Hours)">Full-Time (8–10 Hours)</option>
                            <option value="Part-Time (Morning or Evening)">Part-Time (Few hours)</option>
                            <option value="Urgent (Today / Tomorrow)">Urgent (Same-Day)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          5. Preferred Area in Karachi *
                        </label>
                        <select
                          value={formData.area}
                          onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-emerald-600 focus:outline-none"
                        >
                          {areas.map((a, idx) => (
                            <option key={idx} value={a.name}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          6. Specific Requirements or Duties (Optional)
                        </label>
                        <textarea
                          rows={3}
                          placeholder="e.g. Need experienced Sindhi/Pakistani cook in Clifton, Sunday off, family of 4."
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 px-4 rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send Request to WhatsApp ({phoneDisplay})</span>
                      </button>

                      <p className="text-center text-[11px] text-slate-500 pt-1">
                        Direct helpline: <strong>{phoneDisplay}</strong> • Free consultation &amp; candidate shortlisting
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= PAGE 7: AI ASSISTANT ================= */}
          {currentPage === 'assistant' && (
            <div className="py-10 bg-slate-50 min-h-[75vh]">
              <div className="max-w-3xl mx-auto px-4">
                <Breadcrumbs
                  items={[
                    { label: 'Home', href: '/', onClick: () => switchPage('home') },
                    { label: 'AI Assistant', href: '/assistant' },
                  ]}
                />

                {/* AI Assistant Heading Banner */}
                <div className="text-center mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                    Official AI Representative
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                    Consult HDSP Assistant (English & Urdu)
                  </h1>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Ask any question in English, Urdu (اردو), or Roman Urdu regarding staff salaries, verification standards, or booking.
                  </p>
                </div>

                <HdspChatAssistant
                  className="w-full h-[600px] shadow-lg rounded-2xl"
                  onOpenBookingModal={(role) => {
                    if (role) setFormData((prev) => ({ ...prev, staffType: role }));
                    switchPage('contact');
                  }}
                />
              </div>
            </div>
          )}

          {/* ================= PAGE 8: 404 NOT FOUND ================= */}
          {currentPage === 'not-found' && (
            <NotFoundPage onNavigate={(page, param) => switchPage(page, param ?? null)} />
          )}
        </main>
      </div>

      {/* Floating Quick Action Buttons */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
        {currentPage !== 'assistant' && (
          <a
            href="/assistant"
            onClick={(e) => {
              e.preventDefault();
              switchPage('assistant');
            }}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-3.5 rounded-full shadow-lg text-xs flex items-center gap-2 border border-slate-700 cursor-pointer transition transform hover:scale-105"
          >
            <Bot className="w-4 h-4 text-emerald-400 animate-icon-wiggle" />
            <span>Ask AI Assistant</span>
          </a>
        )}

        <a
          href={`https://wa.me/${phoneIntl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-full shadow-lg text-xs flex items-center gap-2 transition transform hover:scale-105"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
          <MessageCircle className="w-4 h-4 animate-icon-wiggle" />
          <span>WhatsApp: {phoneDisplay}</span>
        </a>
      </div>

      {/* Pre-Footer Quick Hiring Banner */}
      <section className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white border-t border-b border-emerald-900/60 py-10 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 text-center lg:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <span>Fast 24 to 48 Hour Dispatch Across Karachi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Mazeed Maloomat Ya Verified Staff Booking Ke Liye Rabta Karein
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every maid (masi), cook (bawarchi), patient attendant, and driver is biometrically verified with NADRA CNIC checks, police clearance, and 3 guarantors.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href={`tel:${phoneRaw}`}
              className="bg-white hover:bg-slate-100 text-slate-900 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md transition transform hover:-translate-y-0.5"
            >
              <PhoneCall className="w-4 h-4 text-emerald-700 animate-icon-wiggle" />
              <span>Call: {phoneDisplay}</span>
            </a>

            <a
              href={`https://wa.me/${phoneIntl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md transition transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4 animate-icon-wiggle" />
              <span>WhatsApp Us 24/7</span>
            </a>

            <a
              href="/contact-us"
              onClick={(e) => {
                e.preventDefault();
                switchPage('contact');
              }}
              className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer"
            >
              <span>Book Online</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Main Multi-Column Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Column 1: Brand & Credibility (Span 4) */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src={hdspLogo}
                  alt="Home Domestic Service Provider Logo"
                  className="w-16 h-16 object-contain rounded-full bg-white p-1 shadow-lg border-2 border-emerald-500/40 animate-pulse-glow shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-400 block">
                    Government Registered Agency
                  </span>
                  <h3 className="text-xl font-extrabold text-white tracking-tight leading-tight">
                    HDSP Karachi
                  </h3>
                  <p className="text-xs font-semibold text-emerald-200">
                    Home Domestic Service Provider
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Karachi&apos;s trusted verification-first domestic staffing agency. Ghar ke liye verified house maids (masi), cooks (bawarchi), patient attendants, babysitters (aya), drivers aur office assistants 3 registered guarantors ke sath hasil karein.
              </p>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 mx-auto mb-1 animate-pulse-glow" />
                  <span className="text-[10px] font-bold text-slate-200 block leading-tight">100% Police</span>
                  <span className="text-[9px] text-slate-400">& NADRA Cleared</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                  <Award className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] font-bold text-slate-200 block leading-tight">3 Registered</span>
                  <span className="text-[9px] text-slate-400">Guarantors</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-center">
                  <Clock className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] font-bold text-slate-200 block leading-tight">Replacement</span>
                  <span className="text-[9px] text-slate-400">Warranty</span>
                </div>
              </div>

              {/* Direct Contact Details */}
              <div className="space-y-2 pt-2 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{officeAddress}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Direct Hotline: <a href={`tel:${phoneRaw}`} className="text-white font-bold hover:underline">{phoneDisplay}</a></span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Email: <a href={`mailto:${emailAddress}`} className="text-white hover:underline">{emailAddress}</a></span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Hours: {workingHours}</span>
                </div>
              </div>
            </div>

            {/* Column 2: Staff Services (Span 3) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="border-b border-slate-800 pb-2">
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                  Domestic Staff
                </h4>
                <p className="text-[11px] text-slate-400">Click to view role &amp; salary rates</p>
              </div>

              <ul className="space-y-2 text-xs">
                {services.map((svc) => (
                  <li key={svc.id}>
                    <a
                      href={getCategoryUrl(svc)}
                      onClick={(e) => {
                        e.preventDefault();
                        openServicePage(svc.id);
                      }}
                      className="group flex items-center justify-between w-full py-1 text-slate-300 hover:text-emerald-400 transition cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 opacity-60 group-hover:opacity-100 group-hover:scale-125 transition"></span>
                        <span className="font-medium group-hover:translate-x-1 transition-transform">{svc.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-500 group-hover:text-slate-400 font-mono">
                        {svc.salary.split('–')[0].replace('Rs. ', '')}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="pt-2 space-y-1.5 border-t border-slate-800/70">
                {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((g) => (
                  <a
                    key={g.id}
                    href={g.path}
                    onClick={(e) => {
                      e.preventDefault();
                      openGroupPage(g.id);
                    }}
                    className="block text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition"
                  >
                    → {g.shortName} Hub
                  </a>
                ))}
                <a
                  href="/categories"
                  onClick={(e) => {
                    e.preventDefault();
                    switchPage('categories');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-emerald-300 pt-1 transition cursor-pointer"
                >
                  <span>Browse All Categories</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Column 3: Karachi Areas (Span 3) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="border-b border-slate-800 pb-2">
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                  Karachi Coverage
                </h4>
                <p className="text-[11px] text-slate-400">Active candidate dispatch zones</p>
              </div>

              <ul className="space-y-2 text-xs">
                {areas.slice(0, 8).map((area, idx) => (
                  <li key={idx}>
                    <a
                      href="/karachi-areas"
                      onClick={(e) => {
                        e.preventDefault();
                        switchPage('areas');
                      }}
                      className="group flex items-center justify-between w-full py-1 text-slate-300 hover:text-emerald-400 transition cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition shrink-0" />
                        <span className="group-hover:translate-x-1 transition-transform truncate">{area.name}</span>
                      </span>
                      <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                        {area.dispatch.replace('Within ', '')}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <a
                href="/karachi-areas"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('areas');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 pt-2 transition cursor-pointer"
              >
                <span>Check Karachi Dispatch Times</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Column 4: Quick Links & Support (Span 2) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="border-b border-slate-800 pb-2">
                <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                  Rabta &amp; Quick Links
                </h4>
                <p className="text-[11px] text-slate-400">Navigation &amp; maloomat</p>
              </div>

              <ul className="space-y-2.5 text-xs">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('home');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <HomeIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span>Home Page</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/about-us"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('about');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Building className="w-3.5 h-3.5 text-slate-500" />
                    <span>About HDSP</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/salary-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('salary-guide');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Award className="w-3.5 h-3.5 text-slate-500" />
                    <span>2026 Salary Guide</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/verification"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('verification');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Verification Standards</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/faqs"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('faqs');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                    <span>FAQs</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/blogs"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('blogs');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                    <span>Blogs &amp; Hiring Guides</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/contact-us"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('contact');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <FileCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Contact &amp; Book Staff</span>
                  </a>
                </li>
                <li>
                  <a
                    href="/assistant"
                    onClick={(e) => {
                      e.preventDefault();
                      switchPage('assistant');
                    }}
                    className="hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Bot className="w-3.5 h-3.5 text-emerald-400 animate-icon-wiggle" />
                    <span>AI Assistant (Urdu/Eng)</span>
                  </a>
                </li>
              </ul>

              {/* WhatsApp Live Status Card */}
              <div className="bg-emerald-950/60 border border-emerald-800/60 rounded-xl p-3 space-y-1.5 mt-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-[11px] font-bold text-emerald-300">WhatsApp Active</span>
                </div>
                <p className="text-[10px] text-slate-300 leading-tight">
                  Typical response time under 15 minutes for candidate dossiers.
                </p>
                <a
                  href={`https://wa.me/${phoneIntl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 rounded-lg text-[11px] mt-2 transition"
                >
                  Chat: {phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Disclaimer Bar */}
          <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
            <div className="flex items-center gap-2 text-center md:text-left flex-wrap">
              <span>© {new Date().getFullYear()} HDSP (Home Domestic Service Provider) Karachi.</span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span>All rights reserved.</span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span className="text-slate-400">{officeAddress}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
              <a
                href="/verification"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('verification');
                }}
                className="hover:text-white transition cursor-pointer"
              >
                Privacy &amp; Verification Policy
              </a>
              <span>•</span>
              <a
                href="/faqs"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('faqs');
                }}
                className="hover:text-white transition cursor-pointer"
              >
                Replacement Terms
              </a>
              <span>•</span>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  switchPage('admin');
                }}
                className="hover:text-emerald-300 transition cursor-pointer inline-flex items-center gap-1"
              >
                <Lock className="w-3 h-3" />
                <span>Admin Panel</span>
              </a>
              <span>•</span>
              <a href={`tel:${phoneRaw}`} className="text-emerald-400 hover:text-emerald-300 font-bold">
                {phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
