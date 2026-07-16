import { useRef } from 'react';
import { Star } from 'lucide-react';

const reviews = [
  { name: 'Sneha Patel',   location: 'Ahmedabad', rating: 5, text: 'Very lightweight and stylish. Totally worth the price — packaging was gorgeous too.',              photo: '/avatar-sneha.jpg' },
  { name: 'Ayush',         location: 'Delhi',     rating: 5, text: 'Got this as a gift for my sister and she absolutely loved it. Quality is top notch!',              photo: '/avatar-aman.jpg' },
  { name: 'Vanshika',      location: 'Kanpur',    rating: 5, text: 'The choker necklace is stunning in real life. Looks even better than the photos!',                 photo: '/avatar-vanshika.jpg' },
  { name: 'Meera Nair',    location: 'Noida',     rating: 5, text: 'Received so many compliments! The pendant necklace looks even better in person.',                  photo: null, initials: 'MN', bg: '#C9D8B6' },
  { name: 'Aman',          location: 'Ranchi',    rating: 5, text: "Ordered for my girlfriend's birthday — she was thrilled! Fast delivery and great packaging.",       photo: '/avatar-ayush.jpg' },
  { name: 'Ritika Joshi',  location: 'Bengaluru', rating: 5, text: 'Amazing collection and fast delivery. The earrings are so elegant in real life!',                  photo: null, initials: 'RJ', bg: '#F5DEB3' },
  { name: 'Ananya Singh',  location: 'Lucknow',   rating: 5, text: 'Anti-tarnish quality is real — wore it daily for weeks and it still shines like new!',             photo: null, initials: 'AS', bg: '#FFD1DC' },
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

function Avatar({ review }) {
  if (review.photo) {
    return <img src={review.photo} alt={review.name} className="w-11 h-11 rounded-full object-cover flex-shrink-0 ring-2 ring-rose-gold-200" />;
  }
  return (
    <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 font-sans font-bold text-sm ring-2 ring-rose-gold-200"
      style={{ background: review.bg, color: '#5a3e2b' }}>
      {review.initials}
    </div>
  );
}

export default function Testimonials() {
  const scrollRef = useRef(null);

  return (
    <section className="py-10 sm:py-16 bg-[#f9f5f2]">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-xl sm:text-3xl text-luxury-black text-center mb-2">What our customers say</h2>
        <p className="text-center text-luxury-gray font-sans text-sm mb-6 sm:mb-8">Real reviews from real Zivara customers</p>

        {/* Rating summary card */}
        <div className="max-w-xs mx-auto bg-white rounded-2xl p-4 sm:p-5 shadow-sm mb-6 sm:mb-10 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="font-sans font-bold text-luxury-black text-4xl leading-none">4.8</p>
              <p className="text-xs text-luxury-gray font-sans mt-1">out of 5</p>
            </div>
            <div className="flex-1">
              <StarRow count={5} />
              <p className="font-sans text-xs text-luxury-gray mt-1.5 leading-snug">Based on verified purchases</p>
            </div>
          </div>
        </div>

        {/* Review cards scroll */}
        <div ref={scrollRef} className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {reviews.map((r, i) => (
            <div key={i} className="flex-shrink-0 w-[220px] sm:w-64 bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 hover:shadow-luxury transition-shadow duration-300">
              <div className="flex items-center gap-2 sm:gap-3 mb-3">
                <Avatar review={r} />
                <div>
                  <p className="font-sans font-semibold text-sm text-luxury-black">{r.name}</p>
                  <p className="font-sans text-xs text-luxury-gray">{r.location}</p>
                  <StarRow count={r.rating} />
                </div>
              </div>
              <p className="font-sans text-xs sm:text-sm text-luxury-gray leading-relaxed">"{r.text}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

