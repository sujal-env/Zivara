import { Link } from 'react-router-dom';

const items = [
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80',
    title: 'Gold Jhumka Earrings',
    price: 'Rs. 1,299',
    path: '/collections/jhumka',
  },
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1601121141499-4b34cc13eda7?w=400&q=80',
    title: 'Classic Ear Studs',
    price: 'Rs. 799',
    path: '/collections/ear-studs',
  },
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80',
    title: 'Pearl Layered Necklace',
    price: 'Rs. 2,499',
    path: '/collections/necklaces',
  },
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80',
    title: 'Diamond Cut Ring',
    price: 'Rs. 3,299',
    path: '/collections/rings',
  },
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80',
    title: 'Charm Anklet',
    price: 'Rs. 899',
    path: '/collections/anklets',
  },
  {
    video: '',
    poster: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=80',
    title: 'Gift Hamper Set',
    price: 'Rs. 1,999',
    path: '/collections/gift-hampers',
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {items.map((item) => (
            <Link key={item.title} to={item.path} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 mb-3">
                {item.video ? (
                  <video
                    src={item.video}
                    poster={item.poster}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-2.5">
                  <p className="font-sans text-xs font-medium text-white line-clamp-2 leading-tight mb-0.5">
                    {item.title}
                  </p>
                  <p className="font-sans text-xs text-white/80">{item.price}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
