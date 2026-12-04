import React from 'react';
import {
  Coins,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  HelpCircle
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { PageTab, SERVICE_SLUGS, ServiceCategoryId } from '../utils/seo';

interface SalaryGuidePageProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
}

export const SalaryGuidePage: React.FC<SalaryGuidePageProps> = ({ onNavigate }) => {
  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageTab,
    param: string | null = null
  ) => {
    e.preventDefault();
    onNavigate(page, param);
  };

  const rows: {
    id: ServiceCategoryId;
    title: string;
    roman: string;
    liveIn: string;
    fullTime: string;
    partTime: string;
  }[] = [
    {
      id: 'maid',
      title: 'House Maid (Masi / Cleaner)',
      roman: 'Karachi mein 24 ghante ki masi ki price',
      liveIn: 'Rs. 25,000 – 40,000',
      fullTime: 'Rs. 22,000 – 32,000',
      partTime: 'Rs. 15,000 – 22,000',
    },
    {
      id: 'cook',
      title: 'Home Cook & Chef (Bawarchi)',
      roman: 'Experienced bawarchi / cook salary in Pakistan',
      liveIn: 'Rs. 35,000 – 55,000',
      fullTime: 'Rs. 30,000 – 45,000',
      partTime: 'Rs. 18,000 – 28,000',
    },
    {
      id: 'driver',
      title: 'Family & Executive Driver',
      roman: 'Verified driver ki monthly salary in Karachi',
      liveIn: 'Rs. 32,000 – 48,000',
      fullTime: 'Rs. 30,000 – 45,000',
      partTime: 'Hourly / Overtime terms',
    },
    {
      id: 'nanny',
      title: 'Babysitter & Infant Nanny (Aya)',
      roman: 'Bachon ki aya / baby nanny rate Karachi',
      liveIn: 'Rs. 32,000 – 45,000',
      fullTime: 'Rs. 28,000 – 38,000',
      partTime: 'Event / Daily rates',
    },
    {
      id: 'patient',
      title: 'Patient Attendant & Home Nurse',
      roman: '24 hour mareez ki dekh bhal nurse charges',
      liveIn: 'Rs. 45,000 – 65,000',
      fullTime: 'Rs. 35,000 – 48,000 (12h)',
      partTime: 'Rs. 38,000 – 50,000 (Night)',
    },
    {
      id: 'elderly',
      title: 'Elderly Caregiver & Companion',
      roman: 'Buzurgon ki dekh bhal staff ki salary',
      liveIn: 'Rs. 38,000 – 55,000',
      fullTime: 'Rs. 30,000 – 42,000',
      partTime: 'Custom day schedule',
    },
    {
      id: 'office',
      title: 'Office Boy & Janitorial Staff',
      roman: 'Office boy salary in Karachi commercial areas',
      liveIn: 'N/A (Business Hours)',
      fullTime: 'Rs. 28,000 – 38,000',
      partTime: 'Rs. 26,000 – 34,000 (Evening)',
    },
  ];

  return (
    <div className="py-10 sm:py-12 bg-slate-50 min-h-[75vh]">
      <div className="max-w-5xl mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: () => onNavigate('home') },
            { label: '2026 Salary & Hiring Guide', href: '/salary-guide' },
          ]}
        />

        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-xs mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
            <Coins className="w-3.5 h-3.5" />
            <span>2026 Pakistan Market Benchmark</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 leading-tight">
            Domestic Staff Salary Guide 2026 – Maid, Cook &amp; Driver Rates in Karachi, Pakistan
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
            Karachi aur Pakistan mein verified house maid (masi), bawarchi (cook), driver, aya aur patient attendant ki monthly salary kya honi chahiye? Below is HDSP&apos;s transparent 2026 market guide covering DHA, Clifton, PECHS, Gulshan-e-Iqbal, North Nazimabad, and Bahria Town Karachi.
          </p>

          <div className="mt-6 overflow-x-auto bg-white rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-3 px-4 font-bold">Service Category</th>
                  <th className="py-3 px-4 font-bold hidden lg:table-cell">Common Query</th>
                  <th className="py-3 px-4 font-bold">Live-In (24/7)</th>
                  <th className="py-3 px-4 font-bold">Full-Time Day</th>
                  <th className="py-3 px-4 font-bold hidden sm:table-cell">Part-Time / Alt Shift</th>
                  <th className="py-3 px-4 font-bold text-right">Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const href = SERVICE_SLUGS[r.id];
                  return (
                    <tr key={r.id} className="hover:bg-emerald-50/40 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <a
                          href={href}
                          onClick={(e) => handleLink(e, 'service', r.id)}
                          className="hover:text-emerald-800 hover:underline"
                        >
                          {r.title}
                        </a>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 hidden lg:table-cell">{r.roman}</td>
                      <td className="py-3 px-4 font-semibold text-emerald-800">{r.liveIn}</td>
                      <td className="py-3 px-4 text-slate-700">{r.fullTime}</td>
                      <td className="py-3 px-4 text-slate-600 hidden sm:table-cell">{r.partTime}</td>
                      <td className="py-3 px-4 text-right">
                        <a
                          href={href}
                          onClick={(e) => handleLink(e, 'service', r.id)}
                          className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Hiring Norms & Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-700" />
              <span>Live-In (24/7) vs Full-Time Day Shift Rules</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Live-In Staff:</strong> Employer provides safe sleeping space, 3 fresh daily meals, and 2–4 off-days per month.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Full-Time Day Staff:</strong> Standard 8–10 hour shift (drivers 10–12 hours) with daily commute.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Driver Overtime:</strong> Customary Karachi overtime rate past 12 hours is Rs. 100–150/hr plus late dinner allowance.</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Karachi vs Lahore &amp; Islamabad Salary Comparison</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Karachi ke posh areas (DHA, Clifton, PECHS, Bahria Town) mein domestic staff salaries Lahore aur Islamabad ke barabar hoti hain. Verified, police-cleared candidates informal street staff ke muqable mein zyada dependable aur long-term stable sabit hote hain.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="/contact-us"
                onClick={(e) => handleLink(e, 'contact')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                <span>Request Exact Quote</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/faqs"
                onClick={(e) => handleLink(e, 'faqs')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 border border-slate-700"
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Read Hiring FAQs</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
