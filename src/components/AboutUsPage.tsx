import React from 'react';
import {
  Building,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  PhoneCall,
  MessageCircle,
  ArrowRight,
  Award,
  Users
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { PageTab, CATEGORY_GROUPS, CategoryGroupId } from '../utils/seo';
import { useCms } from '../context/CmsContext';

interface AboutUsPageProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
}

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ onNavigate }) => {
  const { settings } = useCms();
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
      <div className="max-w-5xl mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: () => onNavigate('home') },
            { label: 'About Us', href: '/about-us' },
          ]}
        />

        {/* Main About Hero Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
            About HDSP Karachi • Pakistan
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 leading-tight">
            About HDSP – Home Domestic Service Provider in Karachi
          </h1>
          <p className="text-sm text-emerald-800 font-semibold mt-1 urdu-font">
            کراچی میں تصدیق شدہ اور قابلِ اعتماد گھریلو عملے کی فراہمی کا معتبر ادارہ
          </p>

          <div className="mt-5 space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              <strong>HDSP (Home Domestic Service Provider)</strong> was established to replace unsafe, unverified street referrals with a transparent, legally accountable recruitment standard for Karachi households and corporate offices. Operating from our physical recruitment desk at <strong>Office UF-61, Defence Mall, DHA Phase 1, Karachi</strong>, we connect families with thoroughly screened domestic professionals.
            </p>
            <p>
              Pakistan mein ghar ke liye trustworthy <strong>house maid (masi)</strong>, <strong>home cook (bawarchi)</strong>, <strong>licensed family driver</strong>, <strong>babysitter (aya)</strong>, ya <strong>patient attendant</strong> dhoondna hamesha aik sensitive zimmedari rahi hai. HDSP har placement se pehle candidate ka NADRA CNIC biometric check, Sindh Police / CPLC criminal record verification, aur kam az kam 3 local guarantors ka legal affidavit mukammal karta hai.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
              <ShieldCheck className="w-6 h-6 text-emerald-700 mb-2" />
              <h2 className="font-bold text-sm text-slate-900">Verification-First Agency</h2>
              <p className="text-xs text-slate-600 mt-1">
                Every candidate undergoes 5 mandatory screening steps before entering your home.
              </p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
              <Building className="w-6 h-6 text-emerald-700 mb-2" />
              <h2 className="font-bold text-sm text-slate-900">Physical DHA Phase 1 Office</h2>
              <p className="text-xs text-slate-600 mt-1">
                Visit Office UF-61, Defence Mall for face-to-face interviews or request WhatsApp video screening.
              </p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
              <Award className="w-6 h-6 text-emerald-700 mb-2" />
              <h2 className="font-bold text-sm text-slate-900">Replacement Warranty</h2>
              <p className="text-xs text-slate-600 mt-1">
                Clear contract terms with prompt replacement support if expectations are not met.
              </p>
            </div>
          </div>
        </div>

        {/* Why Customers Trust Us & Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold">
              Hamari Services Kyun Choose Karein? (Why Families Trust Us)
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Original NADRA CNIC copy &amp; permanent home address record shared with employers.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Sindh Police station &amp; CPLC clearance checks for clean background assurance.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Three registered local Karachi guarantors with signed liability affidavits.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Transparent PKR salary guidance across all domestic and patient care roles.</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href="/verification"
                onClick={(e) => handleLink(e, 'verification')}
                className="text-xs font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 underline"
              >
                <span>Read Full 5-Step Verification Protocol</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Core Staff Categories We Provide
            </h2>
            <div className="space-y-2.5">
              {(Object.values(CATEGORY_GROUPS) as typeof CATEGORY_GROUPS[CategoryGroupId][]).map((g) => (
                <a
                  key={g.id}
                  href={g.path}
                  onClick={(e) => handleLink(e, 'group', g.id)}
                  className="block p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition"
                >
                  <div className="flex items-center justify-between font-bold text-sm text-slate-900">
                    <span>{g.title}</span>
                    <ArrowRight className="w-4 h-4 text-emerald-700" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{g.tagline}</p>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Office Contact Box */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-xl font-extrabold">
              Mazeed Maloomat Ya Staff Booking Ke Liye Rabta Karein
            </h3>
            <p className="text-xs text-emerald-100 flex items-center justify-center sm:justify-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>{settings.officeAddress} • {settings.workingHours}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={`tel:${settings.phoneRaw}`}
              className="bg-white text-emerald-950 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-emerald-700" />
              <span>{settings.phoneDisplay}</span>
            </a>
            <a
              href="/contact-us"
              onClick={(e) => handleLink(e, 'contact')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Contact / Book Staff</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
