import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ProductGrid from '../components/product/ProductGrid';

const CATEGORY_META = {
  earrings:     { title: 'Earrings Collection', desc: 'Shop premium artificial earrings online — jhumkas, studs, hoops, danglers & more. Free shipping across India.' },
  jhumka:       { title: 'Jhumka Collection', desc: 'Buy traditional & modern jhumka earrings online at ZIVARA. Lightweight, stylish & affordable. Free shipping.' },
  necklaces:    { title: 'Necklace Collection', desc: 'Shop beautiful artificial necklaces — chokers, chains, pendants & layered necklaces. Free shipping across India.' },
  'anti-tarnish': { title: 'Anti-Tarnish Jewellery', desc: 'Shop long-lasting anti-tarnish jewellery at ZIVARA. Necklaces, earrings, bracelets that stay shiny longer.' },
  pendants:     { title: 'Pendant Collection', desc: 'Buy stylish artificial pendants online — heart, coin, initial & charm pendants at ZIVARA.' },
  'ear-studs':  { title: 'Ear Studs Collection', desc: 'Shop premium ear studs online at ZIVARA. Daily wear & party wear studs. Free shipping across India.' },
  rings:        { title: 'Rings Collection', desc: 'Buy artificial rings online — stackable, statement, couple & daily wear rings at ZIVARA.' },
  anklets:      { title: 'Anklets Collection', desc: 'Shop beautiful anklets online at ZIVARA. Chain, beaded, ghungroo & charm anklets. Free shipping.' },
  bracelets:    { title: 'Bracelets Collection', desc: 'Buy stylish artificial bracelets online — charm, cuff, tennis & beaded bracelets at ZIVARA.' },
  bangles:      { title: 'Bangles Collection', desc: 'Shop traditional & modern bangles online at ZIVARA. Gold, silver & oxidised bangles. Free shipping.' },
  mangalsutra:  { title: 'Mangalsutra Collection', desc: 'Buy modern & traditional mangalsutra online at ZIVARA. Short, long & tanmaniya styles.' },
  'gift-hampers': { title: 'Gift Hampers', desc: 'Shop jewellery gift hampers at ZIVARA. Perfect for birthdays, anniversaries & festive occasions. Free shipping.' },
};

export default function CollectionsPage() {
  const { category } = useParams();

  const meta = category ? CATEGORY_META[category] : null;
  const pageTitle = meta?.title || (category ? category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'All Collections');
  const pageDesc = meta?.desc || `Shop premium artificial jewellery at ZIVARA. Free shipping across India on orders above ₹1299.`;
  const canonicalUrl = category
    ? `https://www.zivarajewels.online/collections/${category}`
    : `https://www.zivarajewels.online/collections`;

  return (
    <>
      <Helmet>
        <title>{pageTitle} | ZIVARA</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`${pageTitle} | ZIVARA`} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={`${pageTitle} | ZIVARA`} />
        <meta name="twitter:description" content={pageDesc} />
      </Helmet>

      <div className="bg-white min-h-screen">
        <div className="bg-[#f9f5f2] border-b border-gray-100 py-8 px-4 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl text-luxury-black">{pageTitle}</h1>
          <div className="w-10 h-px bg-rose-gold-400 mx-auto mt-3" />
        </div>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <ProductGrid category={category} />
        </div>
      </div>
    </>
  );
}
