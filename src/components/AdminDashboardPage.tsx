import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  LogIn,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Grid,
  MessageSquareQuote,
  FileText,
  Coins,
  PhoneCall,
  RefreshCw,
  Database,
  Eye,
  EyeOff,
  Star,
  ArrowLeft,
  Save,
  X,
  ExternalLink,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  CmsBlogPost,
  CmsCategory,
  CmsPricingItem,
  CmsReview,
  CategoryGroupKey,
  ReviewZoneKey,
  computeInitials,
  getCategoryUrl,
  isSafeUrlOrPath,
  normalizePhoneNumbers,
  toSlug,
} from '../data/cmsDefaults';
import { ADMIN_EMAIL } from '../firebase';
import { PageTab } from '../utils/seo';
import { categoryImages } from '../assets/images/index';

type AdminTab = 'categories' | 'reviews' | 'blogs' | 'pricing' | 'settings';

interface AdminDashboardPageProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
}

const IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'House Maid Photo', url: categoryImages.maid },
  { label: 'Cook / Chef Photo', url: categoryImages.cook },
  { label: 'Family Driver Photo', url: categoryImages.driver },
  { label: 'Infant Nanny Photo', url: categoryImages.nanny },
  { label: 'Patient Nurse Photo', url: categoryImages.patient },
  { label: 'Elderly Care Photo', url: categoryImages.elderly },
  { label: 'Office Assistant Photo', url: categoryImages.office },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const {
    authReady,
    user,
    isAdmin,
    authError,
    loading,
    signInWithGoogle,
    signOutUser,
    refreshData,
    adminCategories,
    adminReviews,
    adminBlogs,
    adminPricing,
    settings,
    saveCategory,
    deleteCategory,
    saveReview,
    deleteReview,
    saveBlog,
    deleteBlog,
    savePricing,
    deletePricing,
    saveSiteSettings,
    seedAllDefaults,
  } = useCms();

  const [activeTab, setActiveTab] = useState<AdminTab>('categories');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Category Form State
  const [editingCat, setEditingCat] = useState<CmsCategory | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  // Review Form State
  const [editingReview, setEditingReview] = useState<CmsReview | null>(null);
  const [isNewReview, setIsNewReview] = useState(false);
  const [reviewSearch, setReviewSearch] = useState('');

  // Blog Form State
  const [editingBlog, setEditingBlog] = useState<CmsBlogPost | null>(null);
  const [isNewBlog, setIsNewBlog] = useState(false);

  // Pricing Form State
  const [editingPricing, setEditingPricing] = useState<CmsPricingItem | null>(null);
  const [isNewPricing, setIsNewPricing] = useState(false);

  // Site Contact Settings Form State
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay);
  const [phoneRaw, setPhoneRaw] = useState(settings.phoneRaw);
  const [whatsappIntl, setWhatsappIntl] = useState(settings.whatsappIntl);
  const [contactEmail, setContactEmail] = useState(settings.email);
  const [officeAddress, setOfficeAddress] = useState(settings.officeAddress);
  const [workingHours, setWorkingHours] = useState(settings.workingHours);

  useEffect(() => {
    setPhoneDisplay(settings.phoneDisplay);
    setPhoneRaw(settings.phoneRaw);
    setWhatsappIntl(settings.whatsappIntl);
    setContactEmail(settings.email);
    setOfficeAddress(settings.officeAddress);
    setWorkingHours(settings.workingHours);
  }, [settings]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      showToast('success', successText);
    } catch (err: any) {
      let msg = err?.message || 'Operation failed.';
      try {
        const parsed = JSON.parse(msg);
        if (parsed?.error) msg = parsed.error;
      } catch {
        // Keep raw message
      }
      showToast('error', msg);
    } finally {
      setBusy(false);
    }
  };

  // -------------------- Auth Gate --------------------
  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 p-6">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-700 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] bg-slate-50 py-12 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">HDSP Admin Control Panel</h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Manage domestic staff categories, customer reviews, SEO blog articles, 2026 salary pricing, and phone/WhatsApp contact numbers.
            </p>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          {user && !isAdmin ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-1">
                <p className="font-bold">Access Restricted</p>
                <p>
                  You are signed in as <strong>{user.email}</strong>. Admin dashboard access is restricted to <strong>{ADMIN_EMAIL}</strong> or authorized admin accounts.
                </p>
              </div>
              <button
                onClick={() => void signOutUser()}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out &amp; Switch Account</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                onClick={() => void signInWithGoogle()}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google ({ADMIN_EMAIL})</span>
              </button>
              <p className="text-[11px] text-slate-500 text-center">
                Protected by Firebase Authentication &amp; Cloud Firestore Security Rules.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 text-center">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // -------------------- Admin Workspace --------------------
  const filteredReviews = adminReviews.filter((r) => {
    const q = reviewSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.clientName.toLowerCase().includes(q) ||
      r.area.toLowerCase().includes(q) ||
      r.serviceHired.toLowerCase().includes(q) ||
      r.reviewText.toLowerCase().includes(q)
    );
  });

  const openNewCategory = () => {
    setIsNewCat(true);
    setEditingCat({
      id: '',
      slug: '',
      title: '',
      urdu: '',
      categoryGroup: 'domestic',
      timing: 'Full-Time / Live-In',
      salary: 'Rs. 25,000 – 40,000 / mo',
      desc: '',
      overview: '',
      duties: ['Daily household duties as instructed by employer'],
      qualifications: ['Verified original NADRA CNIC', 'Sindh Police clearance'],
      shifts: [
        {
          name: 'Full-Time Day Shift',
          hours: '8 to 10 Hours daily',
          salary: 'Rs. 25,000 – 35,000 / month',
          details: 'Standard daytime schedule.',
        },
      ],
      roleVerifications: ['NADRA Biometric CNIC', 'Sindh Police Clearance', '3 Local Guarantors'],
      faq: [],
      image: categoryImages.maid,
      tag: 'Verified Staff',
      isActive: true,
      sortOrder: adminCategories.length + 1,
    });
  };

  const openNewReview = () => {
    setIsNewReview(true);
    setEditingReview({
      id: '',
      language: 'English',
      clientName: '',
      initials: '',
      avatarBg: 'bg-emerald-700 text-white',
      area: 'DHA Phase 6, Karachi',
      zone: 'dha-clifton',
      serviceHired: 'House Maid (Masi)',
      rating: 5,
      quoteHighlight: '',
      reviewText: '',
      verificationBadges: ['NADRA Verified', 'Police Cleared', '3 Local Guarantors'],
      isVisible: true,
      sortOrder: adminReviews.length + 1,
    });
  };

  const openNewBlog = () => {
    setIsNewBlog(true);
    setEditingBlog({
      id: '',
      slug: '',
      title: '',
      urduTitle: '',
      excerpt: '',
      content: '',
      category: 'Hiring Guide',
      tags: ['Karachi Staffing', 'Verified Staff'],
      coverImage: categoryImages.maid,
      authorName: 'HDSP Editorial Desk',
      readTime: '4 min read',
      seoTitle: '',
      seoDescription: '',
      published: true,
    });
  };

  const openNewPricing = () => {
    setIsNewPricing(true);
    setEditingPricing({
      id: '',
      serviceId: 'maid',
      roleTitle: '',
      romanQuery: '',
      liveInRate: 'Rs. 25,000 – 40,000',
      fullTimeRate: 'Rs. 22,000 – 32,000',
      partTimeRate: 'Rs. 15,000 – 22,000',
      isVisible: true,
      sortOrder: adminPricing.length + 1,
    });
  };

  const unseededModulesCount = [
    settings.seededCategories,
    settings.seededReviews,
    settings.seededPricing,
    settings.seededBlogs,
  ].filter((x) => !x).length;

  return (
    <div className="bg-slate-50 min-h-[85vh] py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Admin Header Bar */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>HDSP Backend CMS • Authenticated Admin</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Website Content &amp; Operations Dashboard
            </h1>
            <p className="text-xs text-slate-300">
              Signed in as <strong>{user.email}</strong> • All changes sync directly to Cloud Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {unseededModulesCount > 0 && (
              <button
                disabled={busy}
                onClick={() =>
                  void runAction(
                    seedAllDefaults,
                    'Built-in categories, reviews, pricing, and blogs synced to Cloud Firestore!'
                  )
                }
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Sync Built-in Defaults ({unseededModulesCount})</span>
              </button>
            )}

            <button
              disabled={busy || loading}
              onClick={() => void refreshData()}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Site</span>
            </a>

            <button
              onClick={() => void signOutUser()}
              className="bg-slate-800 hover:bg-red-950 hover:text-red-200 text-slate-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {statusMsg && (
          <div
            className={`rounded-2xl p-4 border text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
              statusMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
            <button onClick={() => setStatusMsg(null)} className="text-slate-500 hover:text-slate-800 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
          {[
            { id: 'categories', label: `Categories (${adminCategories.length})`, icon: Grid },
            { id: 'reviews', label: `Reviews (${adminReviews.length})`, icon: MessageSquareQuote },
            { id: 'blogs', label: `Blogs (${adminBlogs.length})`, icon: FileText },
            { id: 'pricing', label: `Pricing (${adminPricing.length})`, icon: Coins },
            { id: 'settings', label: 'Phone & Contact No', icon: PhoneCall },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id as AdminTab);
                  setConfirmDeleteId(null);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: CATEGORIES ==================== */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Manage Staff Categories</h2>
                <p className="text-xs text-slate-500">
                  Add new services, edit salaries, descriptions, duties, Urdu titles, or hide/delete categories.
                </p>
              </div>
              <button
                onClick={openNewCategory}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Category</span>
              </button>
            </div>

            {editingCat && (
              <CategoryForm
                initial={editingCat}
                isNew={isNewCat}
                busy={busy}
                onCancel={() => setEditingCat(null)}
                onSubmit={(cat) => {
                  void runAction(async () => {
                    await saveCategory(cat, isNewCat);
                    setEditingCat(null);
                  }, `Category "${cat.title}" saved!`);
                }}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminCategories.map((cat) => (
                <div
                  key={cat.id}
                  className={`bg-white border rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between ${
                    cat.isActive ? 'border-slate-200' : 'border-amber-300 bg-amber-50/20'
                  }`}
                >
                  <div>
                    <div className="relative h-40 bg-slate-100">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={cat.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          No cover image
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 bg-slate-900/80 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                        {cat.categoryGroup}
                      </span>
                      <span
                        className={`absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          cat.isActive
                            ? 'bg-emerald-700 text-white'
                            : 'bg-amber-600 text-white'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <h3 className="font-extrabold text-slate-900 text-base">{cat.title}</h3>
                      <p className="text-xs text-emerald-700 font-semibold">{cat.urdu}</p>
                      <p className="text-xs text-slate-600 line-clamp-2">{cat.desc}</p>
                      <div className="pt-2 text-xs font-bold text-emerald-900 flex items-center justify-between">
                        <span>{cat.salary}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {getCategoryUrl(cat)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setIsNewCat(false);
                        setEditingCat(cat);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="flex-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 font-bold py-1.5 px-3 rounded-lg text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === `cat-${cat.id}` ? (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void runAction(async () => {
                            await deleteCategory(cat.id);
                            setConfirmDeleteId(null);
                          }, `Deleted category "${cat.title}".`)
                        }
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(`cat-${cat.id}`)}
                        className="bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold py-1.5 px-3 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: REVIEWS ==================== */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Manage Customer Reviews</h2>
                <p className="text-xs text-slate-500">
                  Add genuine English or Roman English reviews, adjust star ratings, or edit/remove existing cards.
                </p>
              </div>
              <button
                onClick={openNewReview}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Review</span>
              </button>
            </div>

            {editingReview && (
              <ReviewForm
                initial={editingReview}
                isNew={isNewReview}
                busy={busy}
                onCancel={() => setEditingReview(null)}
                onSubmit={(rev) => {
                  void runAction(async () => {
                    await saveReview(rev, isNewReview);
                    setEditingReview(null);
                  }, `Review from "${rev.clientName}" saved!`);
                }}
              />
            )}

            <div className="bg-white p-3 rounded-2xl border border-slate-200">
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder="Search reviews by client name, Karachi area, or service hired..."
                className="w-full text-xs sm:text-sm px-2 py-1 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className={`bg-white border rounded-2xl p-4 shadow-2xs flex flex-col justify-between gap-3 ${
                    rev.isVisible ? 'border-slate-200' : 'border-amber-300 bg-amber-50/20'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-slate-900 text-sm">{rev.clientName}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {rev.language}
                          </span>
                          {!rev.isVisible && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {rev.area} • {rev.serviceHired}
                        </p>
                      </div>

                      <div className="flex items-center gap-0.5 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3 h-3 ${
                              idx < rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-200 text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs font-semibold text-emerald-900 italic">
                      &ldquo;{rev.quoteHighlight}&rdquo;
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.reviewText}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setIsNewReview(false);
                        setEditingReview(rev);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1.5 px-3 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === `rev-${rev.id}` ? (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void runAction(async () => {
                            await deleteReview(rev.id);
                            setConfirmDeleteId(null);
                          }, `Deleted review by "${rev.clientName}".`)
                        }
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(`rev-${rev.id}`)}
                        className="bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold py-1.5 px-3 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: BLOGS ==================== */}
        {activeTab === 'blogs' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Manage SEO Blog Articles</h2>
                <p className="text-xs text-slate-500">
                  Write bilingual English &amp; Roman English guides published directly to /blogs and /blogs/:slug.
                </p>
              </div>
              <button
                onClick={openNewBlog}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Write New Blog Post</span>
              </button>
            </div>

            {editingBlog && (
              <BlogForm
                initial={editingBlog}
                isNew={isNewBlog}
                busy={busy}
                onCancel={() => setEditingBlog(null)}
                onSubmit={(post) => {
                  void runAction(async () => {
                    await saveBlog(post, isNewBlog);
                    setEditingBlog(null);
                  }, `Blog article "${post.title}" saved!`);
                }}
              />
            )}

            <div className="space-y-4">
              {adminBlogs.map((post) => (
                <div
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {post.coverImage && (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-24 h-20 object-cover rounded-xl bg-slate-100 shrink-0 hidden sm:block"
                      />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                          {post.category}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                            post.published
                              ? 'bg-emerald-700 text-white'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {post.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">/blogs/{post.slug}</span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-base">{post.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/blogs/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('blog-post', post.slug);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-3 rounded-xl text-xs inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </a>

                    <button
                      onClick={() => {
                        setIsNewBlog(false);
                        setEditingBlog(post);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold py-2 px-3 rounded-xl text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === `blog-${post.id}` ? (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void runAction(async () => {
                            await deleteBlog(post.id);
                            setConfirmDeleteId(null);
                          }, `Deleted blog post "${post.title}".`)
                        }
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-xl text-xs cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(`blog-${post.id}`)}
                        className="bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold py-2 px-3 rounded-xl text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PRICING ==================== */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Manage 2026 Salary &amp; Pricing Rates (PKR)
                </h2>
                <p className="text-xs text-slate-500">
                  Updates live in the Homepage Market Rate Table and the 2026 Salary Guide page.
                </p>
              </div>
              <button
                onClick={openNewPricing}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Pricing Row</span>
              </button>
            </div>

            {editingPricing && (
              <PricingForm
                initial={editingPricing}
                isNew={isNewPricing}
                busy={busy}
                onCancel={() => setEditingPricing(null)}
                onSubmit={(row) => {
                  void runAction(async () => {
                    await savePricing(row, isNewPricing);
                    setEditingPricing(null);
                  }, `Pricing rate for "${row.roleTitle}" saved!`);
                }}
              />
            )}

            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto shadow-2xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="py-3 px-4 font-bold">Role / Title</th>
                    <th className="py-3 px-4 font-bold">Live-In (24/7)</th>
                    <th className="py-3 px-4 font-bold">Full-Time Day</th>
                    <th className="py-3 px-4 font-bold">Part-Time / Shift</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adminPricing.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{row.roleTitle}</div>
                        <div className="text-[11px] text-slate-500">{row.romanQuery}</div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-emerald-800">{row.liveInRate}</td>
                      <td className="py-3 px-4 text-slate-700">{row.fullTimeRate}</td>
                      <td className="py-3 px-4 text-slate-600">{row.partTimeRate}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            row.isVisible
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {row.isVisible ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setIsNewPricing(false);
                            setEditingPricing(row);
                            window.scrollTo({ top: 180, behavior: 'smooth' });
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-1 px-2.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === `price-${row.id}` ? (
                          <button
                            disabled={busy}
                            onClick={() =>
                              void runAction(async () => {
                                await deletePricing(row.id);
                                setConfirmDeleteId(null);
                              }, `Deleted pricing row "${row.roleTitle}".`)
                            }
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-2.5 rounded-lg text-xs cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(`price-${row.id}`)}
                            className="bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold py-1 px-2.5 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PHONE & CONTACT SETTINGS ==================== */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runAction(async () => {
                  await saveSiteSettings({
                    phoneDisplay,
                    phoneRaw,
                    whatsappIntl,
                    email: contactEmail,
                    officeAddress,
                    workingHours,
                  });
                }, 'Contact numbers, WhatsApp, email, and office details updated across the website!');
              }}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4"
            >
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Update Phone Numbers &amp; Business Contact Info
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Editing your hotline or WhatsApp number here automatically updates Header, Hero, Footer, Contact Form, and all Call/WhatsApp buttons.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Display Phone Number *
                  </label>
                  <input
                    required
                    maxLength={30}
                    value={phoneDisplay}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhoneDisplay(val);
                      const normalized = normalizePhoneNumbers(val);
                      setPhoneRaw(normalized.phoneRaw);
                      setWhatsappIntl(normalized.whatsappIntl);
                    }}
                    placeholder="0303 0230847"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Direct Dial Digits (tel: link) *
                  </label>
                  <input
                    required
                    maxLength={25}
                    value={phoneRaw}
                    onChange={(e) => setPhoneRaw(e.target.value)}
                    placeholder="03030230847"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    WhatsApp International Number (no +) *
                  </label>
                  <input
                    required
                    maxLength={25}
                    value={whatsappIntl}
                    onChange={(e) => setWhatsappIntl(e.target.value)}
                    placeholder="923030230847"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={100}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="hdsp1285@gmail.com"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Karachi Office Address *
                </label>
                <input
                  required
                  maxLength={240}
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Working Hours *
                </label>
                <input
                  required
                  maxLength={160}
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <button
                disabled={busy}
                type="submit"
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{busy ? 'Saving...' : 'Save Contact & Phone Numbers'}</span>
              </button>
            </form>

            <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-6 space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Live Header &amp; Footer Preview
              </span>
              <h3 className="text-lg font-extrabold">HDSP Public Contact Details</h3>
              <div className="space-y-3 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
                <div>
                  <span className="text-slate-400 block">Hotline / Call Link:</span>
                  <span className="text-white font-bold text-sm">{phoneDisplay}</span>{' '}
                  <span className="text-slate-500 font-mono">(tel:{phoneRaw})</span>
                </div>
                <div>
                  <span className="text-slate-400 block">WhatsApp Link:</span>
                  <span className="text-emerald-300 font-mono">
                    https://wa.me/{whatsappIntl}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Email:</span>
                  <span className="text-white font-semibold">{contactEmail}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Office Address:</span>
                  <span className="text-white">{officeAddress}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Working Hours:</span>
                  <span className="text-white">{workingHours}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== SUB-FORMS ====================

const CategoryForm: React.FC<{
  initial: CmsCategory;
  isNew: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (cat: CmsCategory) => void;
}> = ({ initial, isNew, busy, onCancel, onSubmit }) => {
  const [form, setForm] = useState<CmsCategory>(initial);
  const [dutiesText, setDutiesText] = useState((initial.duties || []).join('\n'));
  const [qualText, setQualText] = useState((initial.qualifications || []).join('\n'));
  const [verifText, setVerifText] = useState((initial.roleVerifications || []).join('\n'));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initial);
    setDutiesText((initial.duties || []).join('\n'));
    setQualText((initial.qualifications || []).join('\n'));
    setVerifText((initial.roleVerifications || []).join('\n'));
  }, [initial]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.desc.trim()) {
      setError('Title and description are required.');
      return;
    }
    if (!isSafeUrlOrPath(form.image)) {
      setError('Image URL must start with https:// or /');
      return;
    }
    const slugVal = toSlug(form.slug || form.title, 80);
    const idVal = isNew ? toSlug(form.id || slugVal, 64) : form.id;
    onSubmit({
      ...form,
      id: idVal,
      slug: slugVal,
      duties: dutiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
      qualifications: qualText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
      roleVerifications: verifText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15),
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border-2 border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-lg font-extrabold text-slate-900">
          {isNew ? 'Add New Staff Category' : `Edit Category: ${initial.title}`}
        </h3>
        <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-800">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Category Title *</label>
          <input
            required
            maxLength={120}
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: isNew ? toSlug(title, 80) : prev.slug,
                id: isNew ? toSlug(title, 64) : prev.id,
              }));
            }}
            placeholder="e.g. Gardener (Maali)"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Urdu Title *</label>
          <input
            required
            maxLength={120}
            value={form.urdu}
            onChange={(e) => setForm({ ...form, urdu: e.target.value })}
            placeholder="e.g. مالی / باغبانی"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
          <input
            maxLength={80}
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value, 80) })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Category Group</label>
          <select
            value={form.categoryGroup}
            onChange={(e) => setForm({ ...form, categoryGroup: e.target.value as CategoryGroupKey })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="domestic">Domestic Staff</option>
            <option value="medical">Medical &amp; Senior Care</option>
            <option value="commercial">Office &amp; Commercial</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Salary Range *</label>
          <input
            required
            maxLength={80}
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            placeholder="Rs. 25,000 – 40,000 / mo"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Shift Timing *</label>
          <input
            required
            maxLength={100}
            value={form.timing}
            onChange={(e) => setForm({ ...form, timing: e.target.value })}
            placeholder="Live-In (24/7) or Full-Time"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Badge Tag *</label>
          <input
            required
            maxLength={60}
            value={form.tag}
            onChange={(e) => setForm({ ...form, tag: e.target.value })}
            placeholder="Most Requested"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Image URL (https:// or preset)</label>
          <input
            maxLength={500}
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="/assets/... or https://..."
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Or Choose Built-In Photo</label>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) setForm({ ...form, image: e.target.value });
            }}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
          >
            <option value="">Select preset photo...</option>
            {IMAGE_PRESETS.map((p) => (
              <option key={p.label} value={p.url}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Short Description *</label>
          <textarea
            required
            rows={3}
            maxLength={600}
            value={form.desc}
            onChange={(e) => setForm({ ...form, desc: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Overview (Page Body)</label>
          <textarea
            rows={3}
            maxLength={2000}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Duties (one per line)</label>
          <textarea
            rows={4}
            value={dutiesText}
            onChange={(e) => setDutiesText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Qualifications (one per line)</label>
          <textarea
            rows={4}
            value={qualText}
            onChange={(e) => setQualText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Verification Steps (one per line)</label>
          <textarea
            rows={4}
            value={verifText}
            onChange={(e) => setVerifText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="rounded border-slate-300"
            />
            <span>Active / Visible on Public Website</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Sort Order:</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })}
              className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Category'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};

const ReviewForm: React.FC<{
  initial: CmsReview;
  isNew: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (rev: CmsReview) => void;
}> = ({ initial, isNew, busy, onCancel, onSubmit }) => {
  const [form, setForm] = useState<CmsReview>(initial);
  const [badgesText, setBadgesText] = useState((initial.verificationBadges || []).join(', '));

  useEffect(() => {
    setForm(initial);
    setBadgesText((initial.verificationBadges || []).join(', '));
  }, [initial]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      initials: form.initials.trim() || computeInitials(form.clientName),
      verificationBadges: badgesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8),
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border-2 border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-lg font-extrabold text-slate-900">
          {isNew ? 'Add New Customer Review' : `Edit Review: ${initial.clientName}`}
        </h3>
        <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Client Name *</label>
          <input
            required
            maxLength={100}
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            placeholder="e.g. Mrs. Ayesha Tariq"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Karachi Area *</label>
          <input
            required
            maxLength={100}
            value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })}
            placeholder="DHA Phase 6, Karachi"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Karachi Zone Filter</label>
          <select
            value={form.zone}
            onChange={(e) => setForm({ ...form, zone: e.target.value as ReviewZoneKey })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="dha-clifton">DHA &amp; Clifton</option>
            <option value="gulshan-jauhar">Gulshan &amp; Jauhar</option>
            <option value="pechs-malir">PECHS, KDA &amp; Malir Cantt</option>
            <option value="bahria-nazimabad">Bahria, Nazimabad &amp; FB Area</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Service Hired *</label>
          <input
            required
            maxLength={100}
            value={form.serviceHired}
            onChange={(e) => setForm({ ...form, serviceHired: e.target.value })}
            placeholder="House Maid (Masi) & Cook"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Language Style</label>
          <select
            value={form.language}
            onChange={(e) =>
              setForm({ ...form, language: e.target.value as 'English' | 'Roman English' })
            }
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value="English">English</option>
            <option value="Roman English">Roman English</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Star Rating (1–5)</label>
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm bg-white"
          >
            <option value={5}>5 Stars</option>
            <option value={4}>4 Stars</option>
            <option value={3}>3 Stars</option>
            <option value={2}>2 Stars</option>
            <option value={1}>1 Star</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Quote Highlight *</label>
        <input
          required
          minLength={3}
          maxLength={200}
          value={form.quoteHighlight}
          onChange={(e) => setForm({ ...form, quoteHighlight: e.target.value })}
          placeholder="Short 1-line summary quote..."
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Full Review Text *</label>
        <textarea
          required
          minLength={10}
          maxLength={1200}
          rows={3}
          value={form.reviewText}
          onChange={(e) => setForm({ ...form, reviewText: e.target.value })}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Verification Badges (comma separated)
          </label>
          <input
            value={badgesText}
            onChange={(e) => setBadgesText(e.target.value)}
            placeholder="NADRA Verified, Police Cleared, 3 Local Guarantors"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-end gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pb-2">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
            />
            <span>Visible in Public Slider</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
        >
          Cancel
        </button>
        <button
          disabled={busy}
          type="submit"
          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{busy ? 'Saving...' : 'Save Review'}</span>
        </button>
      </div>
    </form>
  );
};

const BlogForm: React.FC<{
  initial: CmsBlogPost;
  isNew: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (post: CmsBlogPost) => void;
}> = ({ initial, isNew, busy, onCancel, onSubmit }) => {
  const [form, setForm] = useState<CmsBlogPost>(initial);
  const [tagsText, setTagsText] = useState((initial.tags || []).join(', '));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initial);
    setTagsText((initial.tags || []).join(', '));
  }, [initial]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSafeUrlOrPath(form.coverImage)) {
      setError('Cover image URL must start with https:// or /');
      return;
    }
    onSubmit({
      ...form,
      slug: toSlug(form.slug || form.title, 100),
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10),
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border-2 border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-lg font-extrabold text-slate-900">
          {isNew ? 'Write New SEO Blog Article' : `Edit Blog: ${initial.title}`}
        </h3>
        <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-800">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Article Title *</label>
          <input
            required
            minLength={3}
            maxLength={160}
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: isNew ? toSlug(title, 100) : prev.slug,
              }));
            }}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug *</label>
          <input
            required
            maxLength={100}
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: toSlug(e.target.value, 100) })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Urdu Title (Optional)</label>
          <input
            maxLength={160}
            value={form.urduTitle}
            onChange={(e) => setForm({ ...form, urduTitle: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Blog Category *</label>
          <input
            required
            maxLength={60}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Hiring Safety"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Author Name *</label>
          <input
            required
            maxLength={80}
            value={form.authorName}
            onChange={(e) => setForm({ ...form, authorName: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Read Time *</label>
          <input
            required
            maxLength={30}
            value={form.readTime}
            onChange={(e) => setForm({ ...form, readTime: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL / Preset</label>
          <div className="flex gap-2">
            <input
              maxLength={500}
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              className="flex-1 border border-slate-300 rounded-xl px-3 py-2 text-xs"
            />
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) setForm({ ...form, coverImage: e.target.value });
              }}
              className="border border-slate-300 rounded-xl px-2 py-2 text-xs bg-white"
            >
              <option value="">Preset</option>
              {IMAGE_PRESETS.map((p) => (
                <option key={p.label} value={p.url}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Summary Excerpt *</label>
        <textarea
          required
          minLength={10}
          maxLength={400}
          rows={2}
          value={form.excerpt}
          onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Full Article Content * (Separate paragraphs with a blank line)
        </label>
        <textarea
          required
          minLength={20}
          maxLength={20000}
          rows={9}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Tags (comma separated)</label>
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">SEO Title (Optional)</label>
          <input
            maxLength={120}
            value={form.seoTitle}
            onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">SEO Meta Description (Optional)</label>
          <input
            maxLength={260}
            value={form.seoDescription}
            onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          <span>Publish Publicly on /blogs</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Blog Post'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};

const PricingForm: React.FC<{
  initial: CmsPricingItem;
  isNew: boolean;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (item: CmsPricingItem) => void;
}> = ({ initial, isNew, busy, onCancel, onSubmit }) => {
  const [form, setForm] = useState<CmsPricingItem>(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      id: isNew ? toSlug(form.id || form.serviceId || form.roleTitle, 64) : form.id,
      serviceId: toSlug(form.serviceId || form.roleTitle, 64),
    });
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border-2 border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-lg font-extrabold text-slate-900">
          {isNew ? 'Add New Salary / Pricing Row' : `Edit Pricing: ${initial.roleTitle}`}
        </h3>
        <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Role / Service Title *</label>
          <input
            required
            maxLength={120}
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            placeholder="House Maid (Masi / Cleaner)"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Roman English Search Query *</label>
          <input
            required
            maxLength={140}
            value={form.romanQuery}
            onChange={(e) => setForm({ ...form, romanQuery: e.target.value })}
            placeholder="Karachi mein 24 ghante ki masi ki price"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Linked Category ID</label>
          <input
            maxLength={64}
            value={form.serviceId}
            onChange={(e) => setForm({ ...form, serviceId: toSlug(e.target.value, 64) })}
            placeholder="maid"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Live-In (24/7) Rate *</label>
          <input
            required
            maxLength={80}
            value={form.liveInRate}
            onChange={(e) => setForm({ ...form, liveInRate: e.target.value })}
            placeholder="Rs. 25,000 – 40,000"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Full-Time Day Rate *</label>
          <input
            required
            maxLength={80}
            value={form.fullTimeRate}
            onChange={(e) => setForm({ ...form, fullTimeRate: e.target.value })}
            placeholder="Rs. 22,000 – 32,000"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Part-Time / Alt Shift Rate *</label>
          <input
            required
            maxLength={80}
            value={form.partTimeRate}
            onChange={(e) => setForm({ ...form, partTimeRate: e.target.value })}
            placeholder="Rs. 15,000 – 22,000"
            className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <div className="flex items-center gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
            />
            <span>Visible in Public Tables</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">Sort Order:</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })}
              className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Saving...' : 'Save Pricing Row'}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
