import { useRef } from 'react';
import { Star } from 'lucide-react';

const reviews = [
  { name: 'Priya Sharma', rating: 5, text: 'Beautiful quality jewellery. Loved the finishing and premium look.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80' },
  { name: 'Sneha Patel', rating: 5, text: 'Very lightweight and stylish jewellery. Totally worth the price.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80' },
  { name: 'Meera Nair', rating: 5, text: 'Received many compliments after wearing. Loved the design.', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80' },
  { name: 'Aarushi', rating: 5, text: 'Looks premium and worth the price. Packaging was also beautiful.', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80' },
  { name: 'Ritika', rating: 5, text: 'Amazing collection and fast delivery. Looks elegant in real.', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=80' },
  { name: 'Ananya Singh', rating: 5, text: 'The gold bangles are exactly as shown. Worth every rupee!', avatar: 'https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?w=80' },
];

function StarRow({ count }) {
  return (
    <div className="flex gap-0.5">
      {Array(5).fill(0).map((_, i) => (
        <Star key={i} size={13} className={i < count ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} />
      ))}
    </div>
  );
}

export default function Testimonials() {
  const scrollRef = useRef(null);

  return (
    <section className="py-16 bg-[#f9f5f2]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-2xl sm:text-3xl text-luxury-black text-center mb-8">What our customers say</h2>

        {/* Google rating card */}
        <div className="max-w-sm mx-auto bg-white rounded-2xl p-6 shadow-sm mb-10 text-center border border-gray-100">
          <p className="font-sans text-base font-semibold mb-1">
            <span className="text-blue-500">G</span>
            <span className="text-red-500">o</span>
            <span className="text-amber-400">o</span>
            <span className="text-blue-500">g</span>
            <span className="text-green-500">l</span>
            <span className="text-red-500">e</span>
            <span className="text-luxury-black"> Rating</span>
          </p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className="font-sans font-bold text-luxury-black text-lg">4.9</span>
            <StarRow count={5} />
            <span className="text-xs text-luxury-gray font-sans">1,000+ reviews</span>
          </div>
        </div>

        {/* Review cards scroll */}
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {reviews.map((r, i) => (
            <div key={i} className="flex-shrink-0 w-64 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-luxury transition-shadow duration-300">
              <div className="flex items-center gap-3 mb-3">
                <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="font-sans font-semibold text-sm text-luxury-black">{r.name}</p>
                  <StarRow count={r.rating} />
                </div>
              </div>
              <p className="font-sans text-sm text-luxury-gray leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
