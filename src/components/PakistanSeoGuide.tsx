import React from 'react';
import {
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  MapPin,
  HelpCircle,
  ArrowRight,
  Coins,
  Building2,
  Sparkles
} from 'lucide-react';
import {
  PageTab,
  SERVICE_SLUGS,
  ServiceCategoryId
} from '../utils/seo';

interface PakistanSeoGuideProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
}

export const PakistanSeoGuide: React.FC<PakistanSeoGuideProps> = ({ onNavigate }) => {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageTab,
    param: string | null = null
  ) => {
    e.preventDefault();
    onNavigate(page, param);
  };

  const salaryTable: {
    id: ServiceCategoryId;
    role: string;
    romanQuery: string;
    liveIn: string;
    fullTime: string;
    href: string;
  }[] = [
    {
      id: 'maid',
      role: 'House Maid (Masi / Domestic Helper)',
      romanQuery: 'Karachi mein 24 ghante ki masi',
      liveIn: 'Rs. 25,000 – 40,000',
      fullTime: 'Rs. 22,000 – 32,000',
      href: SERVICE_SLUGS.maid,
    },
    {
      id: 'cook',
      role: 'Home Cook & Chef (Bawarchi)',
      romanQuery: 'Ghar ka bawarchi / cook ki salary',
      liveIn: 'Rs. 35,000 – 55,000',
      fullTime: 'Rs. 30,000 – 45,000',
      href: SERVICE_SLUGS.cook,
    },
    {
      id: 'driver',
      role: 'Family & Executive Driver (LTV/HTV)',
      romanQuery: 'Verified driver ki price in Karachi',
      liveIn: 'Rs. 32,000 – 48,000',
      fullTime: 'Rs. 30,000 – 45,000',
      href: SERVICE_SLUGS.driver,
    },
    {
      id: 'nanny',
      role: 'Babysitter & Infant Nanny (Aya)',
      romanQuery: 'Bachon ki aya / baby nanny Karachi',
      liveIn: 'Rs. 32,000 – 45,000',
      fullTime: 'Rs. 28,000 – 38,000',
      href: SERVICE_SLUGS.nanny,
    },
    {
      id: 'patient',
      role: 'Patient Attendant & Home Nurse',
      romanQuery: '24 hour mareez ki dekh bhal nurse',
      liveIn: 'Rs. 45,000 – 65,000',
      fullTime: 'Rs. 35,000 – 48,000 (12h)',
      href: SERVICE_SLUGS.patient,
    },
    {
      id: 'elderly',
      role: 'Elderly Caregiver & Companion',
      romanQuery: 'Buzurgon ki dekh bhal caregiver',
      liveIn: 'Rs. 38,000 – 55,000',
      fullTime: 'Rs. 30,000 – 42,000',
      href: SERVICE_SLUGS.elderly,
    },
    {
      id: 'office',
      role: 'Office Boy & Janitorial Staff',
      romanQuery: 'Office boy & tea server Karachi',
      liveIn: 'N/A (Business Hours)',
      fullTime: 'Rs. 28,000 – 38,000',
      href: SERVICE_SLUGS.office,
    },
  ];

  const peopleAlsoAsk = [
    {
      q: 'Karachi mein verified house maid (masi) kahan milegi?',
      a: 'Karachi mein 100% police-cleared aur NADRA CNIC-verified masi hasil karne ke liye HDSP ke Defence Mall DHA Phase 1 office visit karein ya WhatsApp 0303 0230847 par rabta karein. Har candidate ke sath 3 registered guarantors aur replacement warranty milti hai.',
      linkLabel: 'View House Maid Services',
      page: 'service' as PageTab,
      categoryId: 'maid',
      href: SERVICE_SLUGS.maid,
    },
    {
      q: 'What is the safest way to hire a domestic helper or cook in Pakistan?',
      a: 'Unverified street referrals se bachein. Always verify the original NADRA CNIC, obtain Sindh Police & CPLC criminal clearance, record at least 3 local guarantors with signed affidavits, and conduct an office or home interview before final deployment.',
      linkLabel: 'See HDSP 5-Step Verification',
      page: 'verification' as PageTab,
      categoryId: null,
      href: '/verification',
    },
    {
      q: 'Can families in Lahore, Islamabad, Rawalpindi, or overseas book staff for parents in Karachi?',
      a: 'Yes. While HDSP’s physical recruitment office and deployment hub operate in Karachi (DHA, Clifton, PECHS, Gulshan, Jauhar, North Nazimabad, Malir Cantt & Bahria Town), overseas Pakistanis and families in Lahore, Islamabad, Rawalpindi, Faisalabad, or Multan regularly book verified elderly caregivers and nurses for their parents living in Karachi via WhatsApp video interviews.',
      linkLabel: 'Check Karachi Coverage Areas',
      page: 'areas' as PageTab,
      categoryId: null,
      href: '/karachi-areas',
    },
    {
      q: 'Karachi mein maid aur cook ki monthly price / salary kya chal rahi hai?',
      a: 'Full-time day maid Rs. 22,000–32,000, live-in house maid Rs. 25,000–40,000, experienced home cook (bawarchi) Rs. 32,000–55,000, aur 24/7 patient attendant Rs. 45,000–65,000 per month hoti hai, jo kaam aur experience ke mutabiq tay hoti hai.',
      linkLabel: 'View Full 2026 Salary Guide',
      page: 'salary-guide' as PageTab,
      categoryId: null,
      href: '/salary-guide',
    },
  ];

  return (
    <section className="py-14 bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Intro Heading & Topical Authority Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-full">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Karachi &amp; Pakistan Domestic Staffing Guide (2026)</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Pakistan Mein Best Verified Domestic Services Kahan Milti Hain?
            </h2>

            <p className="text-sm text-slate-600 leading-relaxed">
              Agar aap soch rahe hain ke <strong>Karachi mein verified house maid (masi) kahan milegi</strong>, ya ek hygienic <strong>ghar ka bawarchi (cook)</strong> aur <strong>licensed family driver</strong> kaise hire kiya jaye, toh HDSP ek trusted legal solution faraham karta hai. Located at Defence Mall, DHA Phase 1, Karachi, har candidate ka complete <a href="/verification" onClick={(e) => handleLinkClick(e, 'verification')} className="text-emerald-800 font-semibold underline hover:text-emerald-950">NADRA biometric, Sindh Police clearance</a>, aur 3 local guarantors ka record check kiya jata hai.
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">
              Whether your family needs a <a href={SERVICE_SLUGS.maid} onClick={(e) => handleLinkClick(e, 'service', 'maid')} className="text-emerald-800 font-semibold underline hover:text-emerald-950">24-hour live-in house maid</a>, a <a href={SERVICE_SLUGS.nanny} onClick={(e) => handleLinkClick(e, 'service', 'nanny')} className="text-emerald-800 font-semibold underline hover:text-emerald-950">trained infant nanny (bachon ki aya)</a>, or a <a href={SERVICE_SLUGS.patient} onClick={(e) => handleLinkClick(e, 'service', 'patient')} className="text-emerald-800 font-semibold underline hover:text-emerald-950">24/7 hospital-trained patient attendant</a>, we provide affordable monthly salary packages across <a href="/karachi-areas" onClick={(e) => handleLinkClick(e, 'areas')} className="text-emerald-800 font-semibold underline hover:text-emerald-950">DHA, Clifton, PECHS, Gulshan-e-Iqbal, North Nazimabad, and Bahria Town Karachi</a>.
            </p>
          </div>

          {/* E-E-A-T & Local Office Card */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Why Customers Trust Us?</span>
            </div>
            <h3 className="text-lg font-extrabold text-white">
              Hamari Services Kyun Choose Karein?
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Physical Karachi Office:</strong> Walk into Office UF-61, Defence Mall, DHA Phase 1 for face-to-face staff interviews.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Mukammal Legal Dossier:</strong> Original CNIC copy, Sindh Police / CPLC check, aur 3 guarantors ke signed affidavits.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Affordable Prices in Pakistan:</strong> Clear PKR monthly salary guidance with replacement coverage and zero hidden charges.</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href="/contact-us"
                onClick={(e) => handleLinkClick(e, 'contact')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition"
              >
                <span>Candidate CVs Hasil Karein</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/about-us"
                onClick={(e) => handleLinkClick(e, 'about')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition border border-slate-700"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>About HDSP</span>
              </a>
            </div>
          </div>
        </div>

        {/* 2026 Domestic Staff Salary Table (Featured Snippet Optimized) */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
                <Coins className="w-3.5 h-3.5" />
                <span>Affordable Prices in Pakistan • 2026 Market Rate</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                Maid, Cook &amp; Driver Ki Monthly Salary Price in Karachi (PKR)
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/salary-guide"
                onClick={(e) => handleLinkClick(e, 'salary-guide')}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 underline"
              >
                <span>2026 Salary Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/categories"
                onClick={(e) => handleLinkClick(e, 'categories')}
                className="text-xs font-bold text-slate-700 hover:text-emerald-900 inline-flex items-center gap-1"
              >
                <span>Tamam Categories Dekhein</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-3 px-4 font-bold">Staff Category</th>
                  <th className="py-3 px-4 font-bold hidden md:table-cell">Roman English Search Query</th>
                  <th className="py-3 px-4 font-bold">Live-In (24/7)</th>
                  <th className="py-3 px-4 font-bold">Full-Time Day Shift</th>
                  <th className="py-3 px-4 font-bold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salaryTable.map((row) => (
                  <tr key={row.id} className="hover:bg-emerald-50/40 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <a
                        href={row.href}
                        onClick={(e) => handleLinkClick(e, 'service', row.id)}
                        className="hover:text-emerald-800 hover:underline"
                      >
                        {row.role}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-xs hidden md:table-cell">{row.romanQuery}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-800">{row.liveIn}</td>
                    <td className="py-3 px-4 text-slate-700">{row.fullTime}</td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={row.href}
                        onClick={(e) => handleLinkClick(e, 'service', row.id)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline inline-flex items-center gap-1"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 mt-3">
            Note: Salary rates reflect prevailing 2026 Karachi domestic market standards (comparable across major Pakistani cities like Lahore and Islamabad) and depend on experience, household size, and job duties.
          </p>
        </div>

        {/* People Also Ask (PAA) Section */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <h3 className="text-xl font-extrabold text-slate-900">
              Aam Sawal Jawab – Hiring Domestic Staff in Karachi &amp; Pakistan
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {peopleAlsoAsk.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-emerald-400 transition"
              >
                <div>
                  <h4 className="font-bold text-slate-900 text-sm mb-2">{item.q}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
                </div>
                <div className="pt-3 mt-3 border-t border-slate-200/70">
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.page, item.categoryId)}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"
                  >
                    <span>{item.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
