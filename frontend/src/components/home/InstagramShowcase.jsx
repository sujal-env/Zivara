import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const INSTAGRAM_URL = 'https://www.instagram.com/zivara_jewells/';

const FALLBACK_POSTS = [
  { id: 1, url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80', permalink: INSTAGRAM_URL },
  { id: 2, url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80', permalink: INSTAGRAM_URL },
  { id: 3, url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80', permalink: INSTAGRAM_URL },
  { id: 4, url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80', permalink: INSTAGRAM_URL },
  { id: 5, url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80', permalink: INSTAGRAM_URL },
  { id: 6, url: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&q=80', permalink: INSTAGRAM_URL },
];

const InstagramIcon = ({ size = 18 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

export default function InstagramShowcase() {
  const { data } = useQuery({
    queryKey: ['instagram-posts'],
    queryFn: () => api.get('/instagram/posts').then(r => r.data),
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const posts = data?.configured && data?.data?.length
    ? data.data.map(p => ({ ...p, url: p.url?.startsWith('/api') ? `${import.meta.env.VITE_API_URL?.replace('/api', '')}${p.url}` : p.url }))
    : FALLBACK_POSTS;

  return (
    <section className="py-10 bg-[#FAF8F5] border-t border-b border-rose-gold-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header row */}
        <div className="flex items-center justify-between mb-5">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 group"
          >
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full text-white flex-shrink-0"
              style={{ background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)' }}
            >
              <InstagramIcon size={16} />
            </span>
            <span className="font-sans text-xs tracking-[0.2em] uppercase text-luxury-black font-semibold group-hover:text-rose-gold-500 transition-colors">
              @zivara_jewells
            </span>
          </a>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 font-sans text-xs tracking-widest uppercase px-5 py-2.5 rounded-full text-white font-semibold bg-rose-gold-500 hover:bg-rose-gold-600 transition-colors duration-200"
          >
            <InstagramIcon size={14} />
            Follow
          </a>
        </div>

        {/* Photo strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
          {posts.map((post, i) => (
            <a
              key={post.id || i}
              href={post.permalink || INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative overflow-hidden rounded-xl aspect-[9/16] block bg-gray-100"
            >
              <img
                src={post.url}
                alt="Zivara on Instagram"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
                <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <InstagramIcon size={20} />
                </span>
              </div>
              {post.isReel && (
                <div className="absolute top-2 right-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-4 h-4 drop-shadow">
                    <path d="M4 6.75A2.75 2.75 0 016.75 4h10.5A2.75 2.75 0 0120 6.75v10.5A2.75 2.75 0 0117.25 20H6.75A2.75 2.75 0 014 17.25V6.75zm8 1.5a.75.75 0 00-.75.75v6a.75.75 0 001.154.633l4.5-3a.75.75 0 000-1.266l-4.5-3A.75.75 0 0012 8.25z"/>
                  </svg>
                </div>
              )}
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}
