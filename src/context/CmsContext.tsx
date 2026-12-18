import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  CmsBlogPost,
  CmsCategory,
  CmsPricingItem,
  CmsReview,
  CmsSiteSettings,
  DEFAULT_BLOGS,
  DEFAULT_CATEGORIES,
  DEFAULT_PRICING,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_SETTINGS,
  computeInitials,
  normalizePhoneNumbers,
  sanitizeImageUrl,
  toSlug,
} from '../data/cmsDefaults';

export type CmsModuleKey = 'categories' | 'reviews' | 'blogs' | 'pricing';

interface CmsContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshData: () => Promise<void>;

  // Live merged data for public storefront (respects visibility/published flags)
  categories: CmsCategory[];
  reviews: CmsReview[];
  blogs: CmsBlogPost[];
  pricing: CmsPricingItem[];
  settings: CmsSiteSettings;

  // Full unfiltered lists for Admin Dashboard (includes drafts/inactive/hidden + defaults preview)
  adminCategories: CmsCategory[];
  adminReviews: CmsReview[];
  adminBlogs: CmsBlogPost[];
  adminPricing: CmsPricingItem[];

  // Admin CRUD actions
  saveCategory: (item: CmsCategory, isNew?: boolean) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  saveReview: (item: CmsReview, isNew?: boolean) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  saveBlog: (item: CmsBlogPost, isNew?: boolean) => Promise<void>;
  deleteBlog: (id: string) => Promise<void>;

  savePricing: (item: CmsPricingItem, isNew?: boolean) => Promise<void>;
  deletePricing: (id: string) => Promise<void>;

  saveSiteSettings: (next: Partial<CmsSiteSettings>) => Promise<void>;
  seedModuleDefaults: (mod: CmsModuleKey) => Promise<void>;
  seedAllDefaults: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function sanitizeCategoryPayload(cat: CmsCategory) {
  const safeId = toSlug(cat.id || cat.slug || cat.title, 64);
  const safeSlug = toSlug(cat.slug || safeId, 80);
  const duties = (cat.duties || [])
    .map((d) => d.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 20);
  const qualifications = (cat.qualifications || [])
    .map((q) => q.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 20);
  const roleVerifications = (cat.roleVerifications || [])
    .map((r) => r.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 15);
  const shifts = (cat.shifts || []).slice(0, 8).map((s) => ({
    name: String(s.name || '').trim().slice(0, 100),
    hours: String(s.hours || '').trim().slice(0, 120),
    salary: String(s.salary || '').trim().slice(0, 80),
    details: String(s.details || '').trim().slice(0, 240),
  }));
  const faq = (cat.faq || []).slice(0, 12).map((f) => ({
    q: String(f.q || '').trim().slice(0, 200),
    a: String(f.a || '').trim().slice(0, 600),
  }));

  return {
    id: safeId,
    slug: safeSlug,
    title: cat.title.trim().slice(0, 120),
    urdu: (cat.urdu.trim() || cat.title.trim()).slice(0, 120),
    categoryGroup: (['domestic', 'medical', 'commercial'].includes(cat.categoryGroup)
      ? cat.categoryGroup
      : 'domestic') as 'domestic' | 'medical' | 'commercial',
    timing: (cat.timing.trim() || 'Full-Time / Live-In').slice(0, 100),
    salary: (cat.salary.trim() || 'Negotiable').slice(0, 80),
    desc: cat.desc.trim().slice(0, 600),
    overview: (cat.overview || cat.desc).trim().slice(0, 2000),
    duties: duties.length > 0 ? duties : ['Verified domestic service duties as agreed'],
    qualifications,
    shifts,
    roleVerifications,
    faq,
    image: sanitizeImageUrl(cat.image || '', ''),
    tag: (cat.tag.trim() || 'Verified').slice(0, 60),
    isActive: Boolean(cat.isActive),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(cat.sortOrder) || 0))),
  };
}

function sanitizeReviewPayload(rev: CmsReview) {
  const clientName = rev.clientName.trim().slice(0, 100);
  const badges = (rev.verificationBadges || [])
    .map((b) => b.trim().slice(0, 50))
    .filter(Boolean)
    .slice(0, 8);
  return {
    language: (rev.language === 'Roman English' ? 'Roman English' : 'English') as
      | 'English'
      | 'Roman English',
    clientName,
    initials: (rev.initials.trim() || computeInitials(clientName)).slice(0, 4),
    avatarBg: (rev.avatarBg.trim() || 'bg-emerald-700 text-white').slice(0, 60),
    area: rev.area.trim().slice(0, 100),
    zone: (['dha-clifton', 'gulshan-jauhar', 'pechs-malir', 'bahria-nazimabad'].includes(rev.zone)
      ? rev.zone
      : 'dha-clifton') as CmsReview['zone'],
    serviceHired: rev.serviceHired.trim().slice(0, 100),
    rating: Math.max(1, Math.min(5, Math.round(Number(rev.rating) || 5))),
    quoteHighlight: rev.quoteHighlight.trim().slice(0, 200),
    reviewText: rev.reviewText.trim().slice(0, 1200),
    verificationBadges: badges,
    isVisible: Boolean(rev.isVisible),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(rev.sortOrder) || 0))),
  };
}

function sanitizeBlogPayload(blog: CmsBlogPost) {
  const safeSlug = toSlug(blog.slug || blog.title, 100);
  const tags = (blog.tags || [])
    .map((t) => t.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 10);
  return {
    slug: safeSlug,
    title: blog.title.trim().slice(0, 160),
    urduTitle: (blog.urduTitle || '').trim().slice(0, 160),
    excerpt: blog.excerpt.trim().slice(0, 400),
    content: blog.content.trim().slice(0, 20000),
    category: (blog.category.trim() || 'Hiring Guide').slice(0, 60),
    tags,
    coverImage: sanitizeImageUrl(blog.coverImage || '', ''),
    authorName: (blog.authorName.trim() || 'HDSP Editorial').slice(0, 80),
    readTime: (blog.readTime.trim() || '4 min read').slice(0, 30),
    seoTitle: (blog.seoTitle || '').trim().slice(0, 120),
    seoDescription: (blog.seoDescription || '').trim().slice(0, 260),
    published: Boolean(blog.published),
  };
}

function sanitizePricingPayload(item: CmsPricingItem) {
  return {
    serviceId: toSlug(item.serviceId || item.id || item.roleTitle, 64),
    roleTitle: item.roleTitle.trim().slice(0, 120),
    romanQuery: (item.romanQuery.trim() || item.roleTitle.trim()).slice(0, 140),
    liveInRate: (item.liveInRate.trim() || 'Negotiable').slice(0, 80),
    fullTimeRate: (item.fullTimeRate.trim() || 'Negotiable').slice(0, 80),
    partTimeRate: (item.partTimeRate.trim() || 'Custom schedule').slice(0, 80),
    isVisible: Boolean(item.isVisible),
    sortOrder: Math.max(0, Math.min(1000, Math.round(Number(item.sortOrder) || 0))),
  };
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [cloudCategories, setCloudCategories] = useState<CmsCategory[]>([]);
  const [cloudReviews, setCloudReviews] = useState<CmsReview[]>([]);
  const [cloudBlogs, setCloudBlogs] = useState<CmsBlogPost[]>([]);
  const [cloudPricing, setCloudPricing] = useState<CmsPricingItem[]>([]);
  const [cloudSettings, setCloudSettings] = useState<CmsSiteSettings>(DEFAULT_SITE_SETTINGS);

  const checkAdminRole = useCallback(async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser) return false;
    if (currentUser.emailVerified && currentUser.email?.toLowerCase() === ADMIN_EMAIL) {
      return true;
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
      return adminSnap.exists();
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const adminFlag = await checkAdminRole(nextUser);
      setIsAdmin(adminFlag);
      setAuthReady(true);
    });
    return unsub;
  }, [checkAdminRole]);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      // Load public site settings if present
      try {
        const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
        if (settingsSnap.exists()) {
          const data = settingsSnap.data() as Partial<CmsSiteSettings>;
          setCloudSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
          });
        } else {
          setCloudSettings(DEFAULT_SITE_SETTINGS);
        }
      } catch (err) {
        console.warn('Settings fetch fallback to defaults:', err);
      }

      // Categories
      try {
        const catQ = isAdmin
          ? query(collection(db, 'categories'), limit(100))
          : query(collection(db, 'categories'), where('isActive', '==', true), limit(100));
        const catSnap = await getDocs(catQ);
        const list: CmsCategory[] = catSnap.docs.map((d) => {
          const raw = d.data() as CmsCategory;
          return { ...raw, id: d.id };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setCloudCategories(list);
      } catch (err) {
        console.warn('Categories fetch fallback:', err);
      }

      // Reviews
      try {
        const revQ = isAdmin
          ? query(collection(db, 'reviews'), limit(150))
          : query(collection(db, 'reviews'), where('isVisible', '==', true), limit(150));
        const revSnap = await getDocs(revQ);
        const list: CmsReview[] = revSnap.docs.map((d) => {
          const raw = d.data() as CmsReview;
          return { ...raw, id: d.id };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setCloudReviews(list);
      } catch (err) {
        console.warn('Reviews fetch fallback:', err);
      }

      // Blogs
      try {
        const blogQ = isAdmin
          ? query(collection(db, 'blogs'), limit(100))
          : query(collection(db, 'blogs'), where('published', '==', true), limit(100));
        const blogSnap = await getDocs(blogQ);
        const list: CmsBlogPost[] = blogSnap.docs.map((d) => {
          const raw = d.data() as Record<string, any>;
          const createdIso =
            raw.createdAt && typeof raw.createdAt.toDate === 'function'
              ? raw.createdAt.toDate().toISOString()
              : typeof raw.createdAt === 'string'
                ? raw.createdAt
                : new Date().toISOString();
          return {
            id: d.id,
            slug: raw.slug || d.id,
            title: raw.title || '',
            urduTitle: raw.urduTitle || '',
            excerpt: raw.excerpt || '',
            content: raw.content || '',
            category: raw.category || 'Guide',
            tags: Array.isArray(raw.tags) ? raw.tags : [],
            coverImage: raw.coverImage || '',
            authorName: raw.authorName || 'HDSP Team',
            readTime: raw.readTime || '4 min read',
            seoTitle: raw.seoTitle || '',
            seoDescription: raw.seoDescription || '',
            published: Boolean(raw.published),
            createdAt: createdIso,
          };
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setCloudBlogs(list);
      } catch (err) {
        console.warn('Blogs fetch fallback:', err);
      }

      // Pricing
      try {
        const priceQ = isAdmin
          ? query(collection(db, 'pricing'), limit(100))
          : query(collection(db, 'pricing'), where('isVisible', '==', true), limit(100));
        const priceSnap = await getDocs(priceQ);
        const list: CmsPricingItem[] = priceSnap.docs.map((d) => {
          const raw = d.data() as CmsPricingItem;
          return { ...raw, id: d.id };
        });
        list.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setCloudPricing(list);
      } catch (err) {
        console.warn('Pricing fetch fallback:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady) {
      void refreshData();
    }
  }, [authReady, isAdmin, refreshData]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const adminOk = await checkAdminRole(result.user);
      if (!adminOk) {
        setAuthError(
          `Signed in as ${result.user.email || 'unknown user'}, which does not have admin access. Please sign in with ${ADMIN_EMAIL}.`
        );
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Google sign-in failed.');
    }
  }, [checkAdminRole]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const ensureSettingsDoc = useCallback(
    async (overrides: Partial<CmsSiteSettings> = {}) => {
      const merged: CmsSiteSettings = {
        ...cloudSettings,
        ...overrides,
      };
      const payload = {
        phoneDisplay: merged.phoneDisplay.trim().slice(0, 30),
        phoneRaw: merged.phoneRaw.trim().slice(0, 25),
        whatsappIntl: merged.whatsappIntl.trim().slice(0, 25),
        email: merged.email.trim().slice(0, 100),
        officeAddress: merged.officeAddress.trim().slice(0, 240),
        workingHours: merged.workingHours.trim().slice(0, 160),
        seededCategories: Boolean(merged.seededCategories),
        seededReviews: Boolean(merged.seededReviews),
        seededPricing: Boolean(merged.seededPricing),
        seededBlogs: Boolean(merged.seededBlogs),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'settings', 'site'), payload);
        setCloudSettings(merged);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/site');
      }
    },
    [cloudSettings]
  );

  const seedModuleDefaults = useCallback(
    async (mod: CmsModuleKey) => {
      try {
        if (mod === 'categories') {
          const batch = writeBatch(db);
          DEFAULT_CATEGORIES.forEach((cat) => {
            const payload = sanitizeCategoryPayload(cat);
            batch.set(doc(db, 'categories', payload.id), {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          await ensureSettingsDoc({ seededCategories: true });
        } else if (mod === 'reviews') {
          const batch = writeBatch(db);
          DEFAULT_REVIEWS.forEach((rev) => {
            const payload = sanitizeReviewPayload(rev);
            batch.set(doc(db, 'reviews', rev.id), {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          await ensureSettingsDoc({ seededReviews: true });
        } else if (mod === 'pricing') {
          const batch = writeBatch(db);
          DEFAULT_PRICING.forEach((row) => {
            const payload = sanitizePricingPayload(row);
            batch.set(doc(db, 'pricing', row.id), {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          await ensureSettingsDoc({ seededPricing: true });
        } else if (mod === 'blogs') {
          const batch = writeBatch(db);
          DEFAULT_BLOGS.forEach((post) => {
            const payload = sanitizeBlogPayload(post);
            batch.set(doc(db, 'blogs', post.id), {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
          await ensureSettingsDoc({ seededBlogs: true });
        }
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, mod);
      }
    },
    [ensureSettingsDoc, refreshData]
  );

  const seedAllDefaults = useCallback(async () => {
    if (!cloudSettings.seededCategories) await seedModuleDefaults('categories');
    if (!cloudSettings.seededPricing) await seedModuleDefaults('pricing');
    if (!cloudSettings.seededBlogs) await seedModuleDefaults('blogs');
    if (!cloudSettings.seededReviews) await seedModuleDefaults('reviews');
  }, [cloudSettings, seedModuleDefaults]);

  const saveCategory = useCallback(
    async (item: CmsCategory, isNew = false) => {
      if (!cloudSettings.seededCategories) {
        await seedModuleDefaults('categories');
      }
      const payload = sanitizeCategoryPayload(item);
      const docRef = doc(db, 'categories', payload.id);
      try {
        const existing = await getDoc(docRef);
        if (existing.exists() && !isNew) {
          await updateDoc(docRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else if (existing.exists() && isNew) {
          // Ensure unique ID for new category if collision
          const uniqueId = `${payload.id}-${Date.now().toString(36).slice(-4)}`.slice(0, 64);
          await setDoc(doc(db, 'categories', uniqueId), {
            ...payload,
            id: uniqueId,
            slug: toSlug(`${payload.slug}-${uniqueId.slice(-4)}`, 80),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `categories/${payload.id}`);
      }
    },
    [cloudSettings.seededCategories, refreshData, seedModuleDefaults]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (!cloudSettings.seededCategories) {
        await seedModuleDefaults('categories');
      }
      try {
        await deleteDoc(doc(db, 'categories', id));
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
      }
    },
    [cloudSettings.seededCategories, refreshData, seedModuleDefaults]
  );

  const saveReview = useCallback(
    async (item: CmsReview, isNew = false) => {
      if (!cloudSettings.seededReviews) {
        await seedModuleDefaults('reviews');
      }
      const safeId = isNew
        ? `rev-${Date.now().toString(36)}`
        : toSlug(item.id || `rev-${Date.now().toString(36)}`, 64);
      const payload = sanitizeReviewPayload(item);
      const docRef = doc(db, 'reviews', safeId);
      try {
        const existing = await getDoc(docRef);
        if (existing.exists()) {
          await updateDoc(docRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `reviews/${safeId}`);
      }
    },
    [cloudSettings.seededReviews, refreshData, seedModuleDefaults]
  );

  const deleteReview = useCallback(
    async (id: string) => {
      if (!cloudSettings.seededReviews) {
        await seedModuleDefaults('reviews');
      }
      try {
        await deleteDoc(doc(db, 'reviews', id));
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
      }
    },
    [cloudSettings.seededReviews, refreshData, seedModuleDefaults]
  );

  const saveBlog = useCallback(
    async (item: CmsBlogPost, isNew = false) => {
      if (!cloudSettings.seededBlogs) {
        await seedModuleDefaults('blogs');
      }
      const payload = sanitizeBlogPayload(item);
      const docId = isNew
        ? toSlug(payload.slug || `post-${Date.now().toString(36)}`, 75)
        : toSlug(item.id || payload.slug, 75);
      const docRef = doc(db, 'blogs', docId);
      try {
        const existing = await getDoc(docRef);
        if (existing.exists() && !isNew) {
          await updateDoc(docRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          const finalId = existing.exists()
            ? `${docId}-${Date.now().toString(36).slice(-4)}`.slice(0, 75)
            : docId;
          await setDoc(doc(db, 'blogs', finalId), {
            ...payload,
            slug: toSlug(existing.exists() ? finalId : payload.slug, 100),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `blogs/${docId}`);
      }
    },
    [cloudSettings.seededBlogs, refreshData, seedModuleDefaults]
  );

  const deleteBlog = useCallback(
    async (id: string) => {
      if (!cloudSettings.seededBlogs) {
        await seedModuleDefaults('blogs');
      }
      try {
        await deleteDoc(doc(db, 'blogs', id));
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `blogs/${id}`);
      }
    },
    [cloudSettings.seededBlogs, refreshData, seedModuleDefaults]
  );

  const savePricing = useCallback(
    async (item: CmsPricingItem, isNew = false) => {
      if (!cloudSettings.seededPricing) {
        await seedModuleDefaults('pricing');
      }
      const payload = sanitizePricingPayload(item);
      const safeId = isNew
        ? toSlug(item.id || item.serviceId || `rate-${Date.now().toString(36)}`, 64)
        : toSlug(item.id, 64);
      const docRef = doc(db, 'pricing', safeId);
      try {
        const existing = await getDoc(docRef);
        if (existing.exists() && !isNew) {
          await updateDoc(docRef, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        } else {
          const finalId = existing.exists()
            ? `${safeId}-${Date.now().toString(36).slice(-4)}`.slice(0, 64)
            : safeId;
          await setDoc(doc(db, 'pricing', finalId), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `pricing/${safeId}`);
      }
    },
    [cloudSettings.seededPricing, refreshData, seedModuleDefaults]
  );

  const deletePricing = useCallback(
    async (id: string) => {
      if (!cloudSettings.seededPricing) {
        await seedModuleDefaults('pricing');
      }
      try {
        await deleteDoc(doc(db, 'pricing', id));
        await refreshData();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `pricing/${id}`);
      }
    },
    [cloudSettings.seededPricing, refreshData, seedModuleDefaults]
  );

  const saveSiteSettings = useCallback(
    async (next: Partial<CmsSiteSettings>) => {
      const phones = next.phoneDisplay
        ? normalizePhoneNumbers(next.phoneDisplay)
        : {
            phoneDisplay: cloudSettings.phoneDisplay,
            phoneRaw: cloudSettings.phoneRaw,
            whatsappIntl: cloudSettings.whatsappIntl,
          };
      await ensureSettingsDoc({
        ...next,
        phoneDisplay: phones.phoneDisplay,
        phoneRaw: next.phoneRaw?.trim() || phones.phoneRaw,
        whatsappIntl: next.whatsappIntl?.trim() || phones.whatsappIntl,
      });
    },
    [cloudSettings, ensureSettingsDoc]
  );

  // Merge cloud + defaults cleanly when module has not been seeded yet
  const adminCategories = useMemo(() => {
    if (cloudSettings.seededCategories) return cloudCategories;
    const map = new Map<string, CmsCategory>();
    DEFAULT_CATEGORIES.forEach((c) => map.set(c.id, c));
    cloudCategories.forEach((c) => map.set(c.id, c));
    return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [cloudCategories, cloudSettings.seededCategories]);

  const adminReviews = useMemo(() => {
    if (cloudSettings.seededReviews) return cloudReviews;
    const map = new Map<string, CmsReview>();
    DEFAULT_REVIEWS.forEach((r) => map.set(r.id, r));
    cloudReviews.forEach((r) => map.set(r.id, r));
    return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [cloudReviews, cloudSettings.seededReviews]);

  const adminBlogs = useMemo(() => {
    if (cloudSettings.seededBlogs) return cloudBlogs;
    const map = new Map<string, CmsBlogPost>();
    DEFAULT_BLOGS.forEach((b) => map.set(b.id, b));
    cloudBlogs.forEach((b) => map.set(b.id, b));
    return Array.from(map.values());
  }, [cloudBlogs, cloudSettings.seededBlogs]);

  const adminPricing = useMemo(() => {
    if (cloudSettings.seededPricing) return cloudPricing;
    const map = new Map<string, CmsPricingItem>();
    DEFAULT_PRICING.forEach((p) => map.set(p.id, p));
    cloudPricing.forEach((p) => map.set(p.id, p));
    return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [cloudPricing, cloudSettings.seededPricing]);

  const categories = useMemo(
    () => adminCategories.filter((c) => c.isActive),
    [adminCategories]
  );
  const reviews = useMemo(
    () => adminReviews.filter((r) => r.isVisible),
    [adminReviews]
  );
  const blogs = useMemo(
    () => adminBlogs.filter((b) => b.published),
    [adminBlogs]
  );
  const pricing = useMemo(
    () => adminPricing.filter((p) => p.isVisible),
    [adminPricing]
  );

  const value: CmsContextValue = {
    authReady,
    user,
    isAdmin,
    authError,
    loading,
    signInWithGoogle,
    signOutUser,
    refreshData,
    categories,
    reviews,
    blogs,
    pricing,
    settings: cloudSettings,
    adminCategories,
    adminReviews,
    adminBlogs,
    adminPricing,
    saveCategory,
    deleteCategory,
    saveReview,
    deleteReview,
    saveBlog,
    deleteBlog,
    savePricing,
    deletePricing,
    saveSiteSettings,
    seedModuleDefaults,
    seedAllDefaults,
  };

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
};

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
