import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const videos = [
  {
    thumbnail: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80',
    title: 'Gold Jhumka Earrings',
    price: 'Rs. 1,299',
    path: '/collections/earrings',
  },
  {
    thumbnail: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80',
    title: 'Pearl Layered Necklace',
    price: 'Rs. 2,499',
    path: '/collections/necklaces',
  },
  {
    thumbnail: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80',
    title: 'Antique Bangles Set',
    price: 'Rs. 1,899',
    path: '/collections/bangles',
  },
  {
    thumbnail: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80',
    title: 'Diamond Cut Ring',
    price: 'Rs. 3,299',
    path: '/collections/rings',
  },
];

export default function WatchAndBuy() {
  return (
    <section className="py-12 bg-[#f9f5f2]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <p className="section-subtitle">In Action</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black">Watch & Buy</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {videos.map((item) => (
            <Link key={item.title} to={item.path} className="group block">
              {/* Video thumbnail */}
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 mb-3">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors" />
                {/* Play button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <Play size={18} className="text-luxury-black fill-luxury-black ml-0.5" />
                  </div>
                </div>
              </div>
              <p className="font-sans text-sm font-medium text-luxury-black line-clamp-1 mb-0.5 group-hover:text-rose-gold-500 transition-colors">
                {item.title}
              </p>
              <p className="font-sans text-xs text-luxury-gray">{item.price}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
