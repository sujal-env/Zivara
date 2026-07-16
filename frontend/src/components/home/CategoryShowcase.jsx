import { Link } from 'react-router-dom';

const categories = [
  { slug: 'earrings',     name: 'Earrings',     image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415147/zivara/earring.jpg', path: '/collections/earrings' },
  { slug: 'jhumka',       name: 'Jhumka',       image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415166/zivara/jhumka.jpg', path: '/collections/jhumka' },
  { slug: 'necklaces',    name: 'Necklace',     image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=300&q=80', path: '/collections/necklaces' },
  { slug: 'anti-tarnish', name: 'Anti Tarnish', image: 'https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=300&q=80', path: '/collections/anti-tarnish' },
  { slug: 'pendants',     name: 'Pendant',      image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415180/zivara/pendant.jpg', path: '/collections/pendants' },
  { slug: 'ear-studs',    name: 'Ear Studs',    image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415149/zivara/earstuds.jpg', path: '/collections/ear-studs' },
  { slug: 'rings',        name: 'Rings',        image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=300&q=80', path: '/collections/rings' },
  { slug: 'anklets',      name: 'Anklets',      image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415139/zivara/anklets.jpg', path: '/collections/anklets' },
  { slug: 'bracelets',    name: 'Bracelets',    image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1778415144/zivara/bracelets.jpg', path: '/collections/bracelets' },
  { slug: 'bangles',      name: 'Bangles',      image: 'https://res.cloudinary.com/dh1hdvhfa/image/upload/q_auto,f_auto/v1784202006/zivara/products/zhz5th4xrzvsaukyukpf.jpg', path: '/collections/bangles' },
  { slug: 'gift-hampers', name: 'Gift Hampers', image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&q=80', path: '/hampers' },
];

export default function CategoryShowcase() {
  return (
    <section className="py-10 bg-white border-b border-rose-gold-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="overflow-x-auto py-3 scrollbar-hide">
          <div className="flex gap-4 sm:gap-8 w-max px-2">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.path}
                className="flex-shrink-0 group flex flex-col items-center gap-3"
              >
                <div className="w-[68px] h-[68px] sm:w-[100px] sm:h-[100px] overflow-hidden rounded-full border-2 border-rose-gold-200 group-hover:border-rose-gold-500 shadow-md transition-all duration-300 group-hover:shadow-luxury">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <span className="text-[10px] sm:text-[13px] font-sans font-semibold tracking-wide text-luxury-charcoal group-hover:text-rose-gold-600 transition-colors text-center max-w-[80px] sm:max-w-[110px]">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
