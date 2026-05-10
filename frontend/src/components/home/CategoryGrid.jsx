import { Link } from 'react-router-dom';

const categories = [
  { label: 'Earrings',            image: '/earring.png',  path: '/collections/earrings' },
  { label: 'Jhumka',              image: '/jhumka.png',  path: '/collections/jhumka' },
  { label: 'Necklace',            image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80',  path: '/collections/necklaces' },
  { label: 'Anti Tarnish',        image: 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=400&q=80',  path: '/collections/anti-tarnish' },
  { label: 'Pendant',             image: '/pendant.jpeg',  path: '/collections/pendants' },
  { label: 'Ear Studs',           image: '/earstuds.png',  path: '/collections/ear-studs' },
  { label: 'Rings',               image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80',  path: '/collections/rings' },
  { label: 'Anklets',             image: '/anklets.jpg',  path: '/collections/anklets' },
  { label: 'Bracelets',           image: '/bracelets.png',  path: '/collections/bracelets' },
  { label: 'Gift Hampers',        image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=80',  path: '/collections/gift-hampers' },
];

export default function CategoryGrid() {
  return (
    <section className="py-10 bg-[#faf8f4]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-normal text-luxury-black text-center mb-8">
          Shop by Category
        </h2>

        <div className="flex gap-5 overflow-x-auto pb-2 scrollbar-hide justify-start">
          {categories.map((cat) => (
            <Link
              key={cat.label}
              to={cat.path}
              className="flex-shrink-0 group flex flex-col items-center gap-3"
            >
              <div className="w-[160px] h-[160px] sm:w-[180px] sm:h-[180px] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-md transition-all duration-300">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <span className="text-[13px] sm:text-sm font-sans font-medium text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
