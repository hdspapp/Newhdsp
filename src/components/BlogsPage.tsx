import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Tag,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { useCms } from '../context/CmsContext';
import { applyRouteSeo, PageTab } from '../utils/seo';

interface BlogsPageProps {
  onNavigate: (page: PageTab, param?: string | null) => void;
  onBookStaff: (serviceTitle?: string) => void;
}

export const BlogsPage: React.FC<BlogsPageProps> = ({ onNavigate }) => {
  const { blogs, loading } = useCms();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    blogs.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return Array.from(set);
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter((b) => {
      const catOk = selectedCategory === 'All' || b.category === selectedCategory;
      const textOk =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && textOk;
    });
  }, [blogs, search, selectedCategory]);

  return (
    <div className="py-10 sm:py-12 bg-slate-50 min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: () => onNavigate('home') },
            { label: 'Blogs & Guides', href: '/blogs' },
          ]}
        />

        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-3.5 py-1.5 rounded-full mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Karachi Domestic Staffing Blog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Karachi &amp; Pakistan Domestic Staff Guides – Maloomat &amp; Tips
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
            Verified house maids, cooks, drivers aur patient nurses hire karne ki safety checklists, 2026 salary updates, aur ghar ke staff management par expert articles.
          </p>
        </div>

        {/* Search + Category Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8">
          <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 flex-1 max-w-md shadow-2xs">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles (e.g. salary, maid, police, nursing)..."
              className="w-full text-xs sm:text-sm focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading && filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
            Loading articles...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
            <p className="font-bold text-slate-800 text-base">No matching blog articles found</p>
            <p className="text-xs text-slate-500">Try clearing your search or selecting another topic.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
              >
                <div>
                  <a
                    href={`/blogs/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('blog-post', post.slug);
                    }}
                    className="block aspect-16/10 bg-slate-100 overflow-hidden relative"
                  >
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-emerald-950 text-emerald-300 font-bold text-xs">
                        HDSP Karachi Guide
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-emerald-800 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {post.category}
                    </span>
                  </a>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-emerald-700" />
                        {post.readTime}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3 h-3 text-emerald-700" />
                        {post.authorName}
                      </span>
                    </div>

                    <h2 className="text-lg font-extrabold text-slate-900 leading-snug group-hover:text-emerald-800 transition">
                      <a
                        href={`/blogs/${post.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('blog-post', post.slug);
                        }}
                      >
                        {post.title}
                      </a>
                    </h2>

                    {post.urduTitle && (
                      <p className="text-xs text-emerald-700 font-semibold urdu-font">
                        {post.urduTitle}
                      </p>
                    )}

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={`/blogs/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('blog-post', post.slug);
                    }}
                    className="text-xs font-extrabold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1.5"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface BlogPostPageProps {
  slug: string;
  onNavigate: (page: PageTab, param?: string | null) => void;
  onBookStaff: (serviceTitle?: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug, onNavigate, onBookStaff }) => {
  const { blogs, adminBlogs, isAdmin, settings } = useCms();
  const pool = isAdmin ? adminBlogs : blogs;
  const post = pool.find((b) => b.slug === slug || b.id === slug);

  React.useEffect(() => {
    if (post) {
      applyRouteSeo({
        title: post.seoTitle || `${post.title} | HDSP Blog`,
        description: post.seoDescription || post.excerpt,
        keywords: post.tags.join(', ') || 'HDSP Karachi domestic staff guide',
        path: `/blogs/${post.slug}`,
        priority: '0.8',
        changefreq: 'monthly',
        schemaType: 'Article',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Blogs', path: '/blogs' },
          { name: post.title, path: `/blogs/${post.slug}` },
        ],
      });
    }
  }, [post]);

  if (!post) {
    return (
      <div className="py-16 bg-slate-50 min-h-[70vh] px-4">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-slate-900">Article Not Found</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            This blog post may have been unpublished or moved. Browse all published HDSP Karachi staffing guides below.
          </p>
          <a
            href="/blogs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('blogs');
            }}
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Blogs</span>
          </a>
        </div>
      </div>
    );
  }

  const blocks = post.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '2026';

  return (
    <div className="py-10 sm:py-12 bg-slate-50 min-h-[75vh]">
      <div className="max-w-4xl mx-auto px-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: () => onNavigate('home') },
            { label: 'Blogs', href: '/blogs', onClick: () => onNavigate('blogs') },
            { label: post.title, href: `/blogs/${post.slug}` },
          ]}
        />

        <div className="mb-5">
          <a
            href="/blogs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('blogs');
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 bg-white border border-slate-200 px-3.5 py-2 rounded-xl hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Blogs</span>
          </a>
        </div>

        <article className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
          {post.coverImage && (
            <div className="aspect-21/9 w-full bg-slate-100 overflow-hidden">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-full">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                {post.readTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-700" />
                {post.authorName}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                {post.title}
              </h1>
              {post.urduTitle && (
                <p className="text-sm sm:text-base text-emerald-800 font-semibold urdu-font">
                  {post.urduTitle}
                </p>
              )}
            </div>

            <div className="bg-emerald-50/70 border-l-4 border-emerald-600 rounded-r-xl p-4 text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
              {post.excerpt}
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              {blocks.map((para, idx) => {
                const isSubheading = para.length < 95 && !para.endsWith('.') && !para.endsWith('!');
                if (isSubheading) {
                  return (
                    <h2 key={idx} className="text-lg sm:text-xl font-extrabold text-slate-900 pt-3">
                      {para}
                    </h2>
                  );
                }
                return <p key={idx}>{para}</p>;
              })}
            </div>

            {post.tags.length > 0 && (
              <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                {post.tags.map((t, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Bottom CTA */}
        <div className="mt-8 bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>HDSP Karachi Verified Staffing</span>
            </div>
            <h3 className="text-xl font-extrabold">
              Mazeed Maloomat Ya Staff Booking Ke Liye Rabta Karein
            </h3>
            <p className="text-xs text-slate-300">{settings.officeAddress}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={`https://wa.me/${settings.whatsappIntl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp: {settings.phoneDisplay}</span>
            </a>
            <button
              onClick={() => onBookStaff()}
              className="bg-white text-slate-900 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 text-emerald-700" />
              <span>Book Staff Online</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
