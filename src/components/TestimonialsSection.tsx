import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  MessageCircle,
  Users,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';

interface TestimonialsSectionProps {
  onBookStaff: () => void;
  phoneIntl?: string;
  phoneDisplay?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onBookStaff,
  phoneIntl,
  phoneDisplay,
}) => {
  const { reviews, settings } = useCms();
  const activePhoneIntl = phoneIntl || settings.whatsappIntl;
  const activePhoneDisplay = phoneDisplay || settings.phoneDisplay;

  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredTestimonials =
    selectedZone === 'all'
      ? reviews
      : reviews.filter((t) => t.zone === selectedZone);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setCurrentIndex(0);
  }, [selectedZone, filteredTestimonials.length]);

  const maxIndex = Math.max(0, filteredTestimonials.length - visibleCount);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isHoveredRef.current && maxIndex > 0) {
        setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <section className="py-16 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-t border-b border-slate-200 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 border border-emerald-300/60 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-2xs mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>Karachi Client Feedback</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Hamare Customers Kya Kehte Hain?
          </h2>

          <p className="text-xs sm:text-sm text-emerald-800 font-semibold mt-1.5 urdu-font">
            کراچی کے باوقار خاندانوں کا قابلِ اعتماد اور مصدقہ گھریلو عملہ
          </p>

          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Feedback across DHA, Clifton, PECHS, Gulshan, Malir Cantt &amp; Bahria Town Karachi for police-cleared, background-verified domestic staff.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl px-4 py-2 text-[11px] sm:text-xs font-medium text-left">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Sample Review Placeholders (For Demonstration Only):</strong> Genuine customer reviews and ratings are added here only after obtaining real client permission.
            </span>
          </div>
        </div>

        {/* Karachi Area Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {[
            { id: 'all', label: `All Karachi Zones (${reviews.length})` },
            {
              id: 'dha-clifton',
              label: `DHA & Clifton (${reviews.filter((t) => t.zone === 'dha-clifton').length})`,
            },
            {
              id: 'gulshan-jauhar',
              label: `Gulshan & Jauhar (${reviews.filter((t) => t.zone === 'gulshan-jauhar').length})`,
            },
            {
              id: 'pechs-malir',
              label: `PECHS, KDA & Malir Cantt (${reviews.filter((t) => t.zone === 'pechs-malir').length})`,
            },
            {
              id: 'bahria-nazimabad',
              label: `Bahria, Nazimabad & FB Area (${reviews.filter((t) => t.zone === 'bahria-nazimabad').length})`,
            },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setSelectedZone(btn.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                selectedZone === btn.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{btn.label}</span>
            </button>
          ))}
        </div>

        {/* Carousel Header Bar with Navigation Arrows */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 bg-slate-100/80 p-3.5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider bg-white px-3 py-1 rounded-full shadow-2xs border border-slate-200">
              {filteredTestimonials.length} Client Reviews in this View
            </span>
            <span className="text-xs text-slate-500 hidden md:inline">
              Hover over any card to pause slider
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              title="Previous reviews"
              className="p-2 text-slate-700 hover:text-emerald-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-slate-700 px-2 min-w-[70px] text-center font-mono">
              {filteredTestimonials.length === 0
                ? '0 / 0'
                : `${currentIndex + 1}–${Math.min(currentIndex + visibleCount, filteredTestimonials.length)} / ${filteredTestimonials.length}`}
            </span>

            <button
              onClick={handleNext}
              title="Next reviews"
              className="p-2 text-slate-700 hover:text-emerald-900 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Testimonials Slider Track Container */}
        <div
          className="overflow-hidden rounded-2xl py-2"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          ref={containerRef}
        >
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
            }}
          >
            {filteredTestimonials.map((t) => (
              <div
                key={t.id}
                className="shrink-0 px-2.5"
                style={{ width: `${100 / visibleCount}%` }}
              >
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full group hover:border-emerald-500/50 relative">
                  <div className="absolute top-0 left-6 right-6 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-t-full opacity-80" />

                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-sm shadow-inner shrink-0 relative ${t.avatarBg}`}
                        >
                          {t.initials}
                          <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          </span>
                        </div>

                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight group-hover:text-emerald-900 transition">
                            {t.clientName}
                          </h3>
                          <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                            <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="font-medium text-emerald-950">{t.area}</span>
                          </div>
                        </div>
                      </div>

                      <div
                        title={`${t.rating} out of 5 stars`}
                        className="flex items-center gap-1 shrink-0 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200/60"
                      >
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < t.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-200 text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-amber-900 ml-0.5">
                          {t.rating}.0
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
                      <span className="text-[11px] font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80">
                        {t.serviceHired}
                      </span>
                    </div>

                    <div className="bg-slate-50/80 rounded-xl p-3 border-l-3 border-emerald-600 mb-3.5">
                      <p className="text-xs font-semibold text-slate-800 italic leading-snug">
                        &ldquo;{t.quoteHighlight}&rdquo;
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-4 group-hover:line-clamp-none transition-all">
                      {t.reviewText}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {t.verificationBadges.map((badge, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                      >
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {maxIndex > 0 && (
          <div className="flex items-center justify-center gap-1.5 mt-6 mb-10 overflow-x-auto max-w-full py-1">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                title={`Slide to review ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'w-7 bg-emerald-700'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}

        {/* Bottom Trust Action Bar */}
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 hidden sm:flex">
              <Users className="w-6 h-6 text-emerald-700" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                Mazeed Maloomat Ya Verified Staff Booking Ke Liye Rabta Karein
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                24 se 48 ghante mein NADRA verified aur police-cleared candidates ke CVs WhatsApp par hasil karein.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              onClick={onBookStaff}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <span>Abhi Staff Book Karein</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={`https://wa.me/${activePhoneIntl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-900 hover:bg-slate-800 text-emerald-300 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 border border-slate-700 transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400 animate-icon-wiggle" />
              <span>WhatsApp: {activePhoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
