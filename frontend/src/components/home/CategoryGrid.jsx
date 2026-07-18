import { Link } from 'react-router-dom';
import { imgUrl } from '../../lib/imgUrl';

const categories = [
  { label: 'Earrings',    image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415147/zivara/earring.jpg',  path: '/collections/earrings' },
  { label: 'Jhumka',      image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415166/zivara/jhumka.jpg',  path: '/collections/jhumka' },
  { label: 'Necklace',    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338',  path: '/collections/necklaces' },
  { label: 'Anti Tarnish',image: 'https://images.unsplash.com/photo-1598560917505-59a3ad559071',  path: '/collections/anti-tarnish' },
  { label: 'Pendant',     image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415180/zivara/pendant.jpg',  path: '/collections/pendants' },
  { label: 'Ear Studs',   image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415149/zivara/earstuds.jpg',  path: '/collections/ear-studs' },
  { label: 'Rings',       image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e',  path: '/collections/rings' },
  { label: 'Anklets',     image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415139/zivara/anklets.jpg',  path: '/collections/anklets' },
  { label: 'Bracelets',   image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/v1778415144/zivara/bracelets.jpg',  path: '/collections/bracelets' },
  { label: 'Gift Hampers',image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48',  path: '/collections/gift-hampers' },
];

export default function CategoryGrid() {
  return (
    <section className="py-8 sm:py-10 bg-[#faf8f4]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-xl sm:text-3xl font-normal text-luxury-black text-center mb-5 sm:mb-8">
          Shop by Category
        </h2>

        <div className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide justify-start">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.path}
              className="flex-shrink-0 group flex flex-col items-center gap-3"
            >
              <div className="w-[100px] h-[100px] sm:w-[150px] sm:h-[150px] lg:w-[180px] lg:h-[180px] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-md transition-all duration-300">
                <img
                  src={imgUrl(cat.image, { w: 200, h: 200, crop: 'fill', q: 'auto' })}
                  alt={cat.label}
                  width={200}
                  height={200}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="text-[11px] sm:text-sm font-sans font-medium text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function CategoryGrid() {
  return (
    <section className="py-8 sm:py-10 bg-[#faf8f4]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-xl sm:text-3xl font-normal text-luxury-black text-center mb-5 sm:mb-8">
          Shop by Category
        </h2>

        <div className="flex gap-3 sm:gap-5 overflow-x-auto pb-2 scrollbar-hide justify-start">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.path}
              className="flex-shrink-0 group flex flex-col items-center gap-3"
            >
              <div className="w-[100px] h-[100px] sm:w-[150px] sm:h-[150px] lg:w-[180px] lg:h-[180px] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-md transition-all duration-300">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <span className="text-[11px] sm:text-sm font-sans font-medium text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
