import React from 'react';
import { Home as HomeIcon, Grid, PhoneCall, ArrowRight, Search } from 'lucide-react';
import { PageTab } from '../utils/seo';

interface NotFoundPageProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageTab,
    param: string | null = null
  ) => {
    e.preventDefault();
    onNavigate(page, param);
  };

  return (
    <div className="py-16 sm:py-24 bg-slate-50 min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xs space-y-5">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto">
          <Search className="w-7 h-7" />
        </div>
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Error 404 • Page Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Yeh Page Dastyab Nahi Hai
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            The requested URL could not be found on HDSP Karachi. Browse our verified domestic staff categories or return to the homepage.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a
            href="/"
            onClick={(e) => handleLink(e, 'home')}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2"
          >
            <HomeIcon className="w-4 h-4" />
            <span>Go to Home</span>
          </a>
          <a
            href="/categories"
            onClick={(e) => handleLink(e, 'categories')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2"
          >
            <Grid className="w-4 h-4" />
            <span>Browse All Categories</span>
          </a>
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
          Need help?{' '}
          <a
            href="/contact-us"
            onClick={(e) => handleLink(e, 'contact')}
            className="text-emerald-800 font-bold hover:underline inline-flex items-center gap-1"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Contact HDSP (0303 0230847)</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
