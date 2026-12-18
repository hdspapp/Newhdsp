import React from 'react';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Eye,
  Clock,
  MessageCircle,
  Grid,
  HelpCircle
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { useCms } from '../context/CmsContext';
import { CategoryGroupKey, getCategoryUrl } from '../data/cmsDefaults';
import {
  CATEGORY_GROUPS,
  CategoryGroupId,
  PageTab,
} from '../utils/seo';

interface CategoryGroupPageProps {
  groupId: CategoryGroupId;
  onNavigate: (page: PageTab, param?: string | null) => void;
  onBookStaff: (serviceTitle?: string) => void;
}

const GROUP_ID_TO_KEY: Record<CategoryGroupId, CategoryGroupKey> = {
  'domestic-staff': 'domestic',
  'medical-home-care': 'medical',
  'office-janitorial-staff': 'commercial',
};

const GROUP_DETAILS: Record<
  CategoryGroupId,
  {
    overview: string;
    romanNote: string;
    standardsTitle: string;
    standards: string[];
    faqs: { q: string; a: string }[];
  }
> = {
  'domestic-staff': {
    overview:
      'Managing a modern household in Karachi requires dependable, honest support. HDSP’s Domestic Staff division connects homeowners in DHA, Clifton, PECHS, Gulshan-e-Iqbal, North Nazimabad, and Bahria Town Karachi with verified House Maids (Masi), Home Cooks (Bawarchi), Family Drivers, and Infant Nannies (Aya). Every candidate completes NADRA CNIC biometric checks, Sindh Police clearance, and 3 registered local guarantors before placement.',
    romanNote:
      'Agar aap ghar ke liye trusted masi, experienced bawarchi, licensed driver ya bachon ki aya dhoond rahe hain, toh apni zaroorat ke mutabiq neeche diye gaye subcategory pages dekhein.',
    standardsTitle: 'Why Families Choose HDSP Domestic Staffing',
    standards: [
      'Live-In (24/7), Full-Time Day (8–10 hours), and Part-Time shifts available',
      'Mandatory NADRA CNIC inspection & Sindh Police / CPLC criminal record clearance',
      'Minimum 3 local guarantors with signed legal liability affidavits',
      'Free candidate replacement guarantee within the placement agreement term',
    ],
    faqs: [
      {
        q: 'Karachi mein verified house maid ya cook kitni jaldi mil jata hai?',
        a: 'In DHA, Clifton, PECHS, and Gulshan, HDSP typically shortlists candidates and arranges face-to-face or WhatsApp interviews within 24 to 48 hours.',
      },
      {
        q: 'Can we hire multiple domestic staff (e.g. maid + cook) together?',
        a: 'Yes, many joint families in Karachi hire a dedicated cook and house maid together or a verified domestic couple through our Defence Mall recruitment desk.',
      },
    ],
  },
  'medical-home-care': {
    overview:
      'Post-hospital recovery, stroke rehabilitation, and senior care require patience, clinical discipline, and compassion. HDSP’s Medical & Elderly Care division supplies trained male and female Patient Attendants, Home Nurses, and Senior Companions across Karachi for 12-hour day/night shifts and 24/7 live-in care.',
    romanNote:
      'Ghar par mareez ya buzurg walidain ki dekh bhal ke liye trained aur verified patient attendant ya elderly caregiver hasil karne ke liye neeche relevant service select karein.',
    standardsTitle: 'Clinical & Caregiver Vetting Standards',
    standards: [
      'Experience tracking Blood Pressure (BP), Blood Sugar, Pulse & SpO2 charts',
      'Trained in sponge baths, bedsore turning, wheelchair transfers & feeding aid',
      'Both male attendants (for male patients) and female caregivers available',
      'Overseas Pakistani families can interview candidates via WhatsApp video call',
    ],
    faqs: [
      {
        q: 'Kya male aur female dono patient attendants mil sakte hain?',
        a: 'Ji haan. HDSP provides male attendants for male patients and female home nurses/attendants for female patients across Karachi.',
      },
      {
        q: 'Do your attendants assist with NG tube feeding and catheter hygiene?',
        a: 'Our trained patient attendants assist with routine hygiene, scheduled medication, vitals charting, and non-invasive care as instructed by your physician.',
      },
    ],
  },
  'office-janitorial-staff': {
    overview:
      'Corporate offices, medical clinics, law chambers, and retail showrooms across I.I. Chundrigar Road, Shahrah-e-Faisal, Clifton, and DHA Commercial rely on punctual support staff. HDSP places uniformed, background-checked Office Boys, Tea Servers, and Janitorial Staff trained in workplace hospitality and sanitation.',
    romanNote:
      'Apne corporate office, clinic ya showroom ke liye verified office boy, chai server aur safai staff hire karne ke liye neeche detailed page check karein.',
    standardsTitle: 'Corporate & Clinic Support Standards',
    standards: [
      'Executive tea, coffee & guest refreshment serving etiquette',
      'Workstation dusting, washroom hygiene & meeting room preparation',
      'Verified for local courier runs, bank deposits & photocopying errands',
      'Complete CNIC, Police clearance & 3 guarantor files submitted to HR',
    ],
    faqs: [
      {
        q: 'Can we hire office boys for evening clinic or consultancy hours?',
        a: 'Yes, we provide both standard 9 AM–6 PM corporate shifts and 2 PM–10 PM evening shifts for clinics and firms in Karachi.',
      },
    ],
  },
};

export const CategoryGroupPage: React.FC<CategoryGroupPageProps> = ({
  groupId,
  onNavigate,
  onBookStaff,
}) => {
  const { categories } = useCms();
  const group = CATEGORY_GROUPS[groupId];
  const detail = GROUP_DETAILS[groupId];
  const groupKey = GROUP_ID_TO_KEY[groupId];
  const services = categories.filter((c) => c.categoryGroup === groupKey);
  const otherGroups = (Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).filter(
    (g) => g.id !== groupId
  );

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageTab,
    param: string | null = null
  ) => {
    e.preventDefault();
    onNavigate(page, param);
  };

  return (
    <div className="py-10 sm:py-12 bg-slate-50 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: () => onNavigate('home') },
            { label: 'Staff Categories', href: '/categories', onClick: () => onNavigate('categories') },
            { label: group.shortName, href: group.path },
          ]}
        />

        {/* Hero / Category Intro */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
            Main Category Hub • {group.shortName}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 leading-tight">
            {group.title}
          </h1>
          <p className="text-sm font-semibold text-emerald-800 mt-1 urdu-font">{group.urduTitle}</p>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed max-w-4xl">
            {detail.overview}
          </p>
          <p className="text-xs sm:text-sm text-emerald-900 bg-emerald-50 border border-emerald-200/70 rounded-xl px-4 py-3 mt-4 font-medium">
            {detail.romanNote}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/contact-us"
              onClick={(e) => {
                e.preventDefault();
                onBookStaff(group.title);
              }}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 transition"
            >
              <span>Book {group.shortName}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/categories"
              onClick={(e) => handleLink(e, 'categories')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 transition"
            >
              <Grid className="w-4 h-4 text-slate-600" />
              <span>All Main Categories</span>
            </a>
          </div>
        </div>

        {/* Subcategory / Individual Service Pages Grid */}
        <div className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              {group.romanHeading} – Individual Service Pages
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Click any service below to open its dedicated page with full job duties, shift timings, and PKR salary details.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {services.map((svc) => {
              const svcUrl = getCategoryUrl(svc);
              return (
                <div
                  key={svc.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col sm:flex-row group"
                >
                  <a
                    href={svcUrl}
                    onClick={(e) => handleLink(e, 'service', svc.id)}
                    className="sm:w-48 shrink-0 bg-slate-100 overflow-hidden block"
                  >
                    <img
                      src={svc.image}
                      alt={`Verified ${svc.title} in Karachi by HDSP`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-48 sm:h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </a>

                  <div className="p-5 flex flex-col justify-between flex-1">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {svc.tag}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 mt-2 group-hover:text-emerald-800 transition">
                        <a href={svcUrl} onClick={(e) => handleLink(e, 'service', svc.id)}>
                          {svc.title}
                        </a>
                      </h3>
                      <p className="text-xs text-emerald-700 font-semibold urdu-font">{svc.urdu}</p>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">{svc.desc}</p>
                      <div className="mt-3 text-xs font-bold text-emerald-900">
                        Estimated: {svc.salary}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                      <a
                        href={svcUrl}
                        onClick={(e) => handleLink(e, 'service', svc.id)}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Full Page</span>
                      </a>
                      <a
                        href="/contact-us"
                        onClick={(e) => {
                          e.preventDefault();
                          onBookStaff(svc.title);
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1 transition"
                      >
                        <span>Hire</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verification & Category Standards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          <div className="lg:col-span-7 bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>HDSP Quality &amp; Safety</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">{detail.standardsTitle}</h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              {detail.standards.map((st, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{st}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-4 text-xs">
              <a
                href="/verification"
                onClick={(e) => handleLink(e, 'verification')}
                className="text-emerald-300 hover:text-emerald-200 underline font-semibold"
              >
                Explore 5-Step Verification →
              </a>
              <a
                href="/salary-guide"
                onClick={(e) => handleLink(e, 'salary-guide')}
                className="text-emerald-300 hover:text-emerald-200 underline font-semibold"
              >
                View 2026 Salary Guide →
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Category FAQs</span>
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Quick Questions &amp; Answers
            </h3>
            <div className="space-y-3">
              {detail.faqs.map((faq, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900">{faq.q}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Explore Other Main Categories */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-base font-extrabold text-slate-900 mb-3">
            Explore Other Domestic &amp; Care Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {otherGroups.map((og) => (
              <a
                key={og.id}
                href={og.path}
                onClick={(e) => handleLink(e, 'group', og.id)}
                className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">{og.shortName}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{og.title}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
