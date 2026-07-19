import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, Star, Shield, Truck, ChevronRight, Minus, Plus, ZoomIn, Ruler, X, Bell, ChevronDown, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { imgUrl } from '../lib/imgUrl';

const SIZE_GUIDE = {
  rings: [
    { 'Indian Size': '10', 'US Size': '5', 'Diameter': '15.7mm', 'Circumference': '49.3mm' },
    { 'Indian Size': '12', 'US Size': '6', 'Diameter': '16.5mm', 'Circumference': '51.9mm' },
    { 'Indian Size': '14', 'US Size': '7', 'Diameter': '17.3mm', 'Circumference': '54.4mm' },
    { 'Indian Size': '16', 'US Size': '8', 'Diameter': '18.2mm', 'Circumference': '57.2mm' },
    { 'Indian Size': '18', 'US Size': '9', 'Diameter': '19.0mm', 'Circumference': '59.7mm' },
    { 'Indian Size': '20', 'US Size': '10', 'Diameter': '19.8mm', 'Circumference': '62.1mm' },
    { 'Indian Size': '22', 'US Size': '11', 'Diameter': '20.6mm', 'Circumference': '64.6mm' },
    { 'Indian Size': '24', 'US Size': '12', 'Diameter': '21.4mm', 'Circumference': '67.2mm' },
  ],
  bangles: [
    { 'Size': '2/2', 'Inner Diameter': '52mm', 'Wrist Fit': 'XS — up to 6" / 15.2cm' },
    { 'Size': '2/4', 'Inner Diameter': '54mm', 'Wrist Fit': 'S — 6" to 6.5" / 15.2–16.5cm' },
    { 'Size': '2/6', 'Inner Diameter': '56mm', 'Wrist Fit': 'M — 6.5" to 7" / 16.5–17.8cm' },
    { 'Size': '2/8', 'Inner Diameter': '58mm', 'Wrist Fit': 'L — 7" to 7.5" / 17.8–19cm' },
    { 'Size': '2/10', 'Inner Diameter': '60mm', 'Wrist Fit': 'XL — above 7.5" / 19cm+' },
  ],
  bracelets: [
    { 'Type': 'Adjustable', 'Fits Wrist': 'Up to 8" / 20cm', 'Note': 'Pull-string or hook closure' },
    { 'Type': 'Free Size', 'Fits Wrist': '6" to 8" / 15–20cm', 'Note': 'Flexible chain or elastic' },
    { 'Type': 'S (Petite)', 'Fits Wrist': 'Up to 6.5" / 16.5cm', 'Note': 'Fixed chain' },
    { 'Type': 'M (Regular)', 'Fits Wrist': '6.5" to 7.5" / 16.5–19cm', 'Note': 'Fixed chain' },
    { 'Type': 'L (Plus)', 'Fits Wrist': 'Above 7.5" / 19cm+', 'Note': 'Fixed chain' },
  ],
  necklaces: [
    { 'Length': '14" / 35cm', 'Style': 'Choker', 'Sits At': 'Close to neck' },
    { 'Length': '16" / 40cm', 'Style': 'Collar', 'Sits At': 'Just below collar' },
    { 'Length': '18" / 45cm', 'Style': 'Princess', 'Sits At': 'At collarbone' },
    { 'Length': '20" / 50cm', 'Style': 'Matinee', 'Sits At': 'Below collarbone' },
    { 'Length': '24" / 60cm', 'Style': 'Opera', 'Sits At': 'Above bust' },
    { 'Length': 'Adjustable', 'Style': 'All styles', 'Sits At': 'Customise as needed' },
    { 'Length': 'Free Size', 'Style': 'Chain / Thread', 'Sits At': 'One size fits all' },
  ],
  pendants: [
    { 'Chain Length': '16" / 40cm', 'Pendant Drop': 'Up to 1.5cm', 'Note': 'Short, sits high' },
    { 'Chain Length': '18" / 45cm', 'Pendant Drop': '1.5–3cm', 'Note': 'Most popular length' },
    { 'Chain Length': '20" / 50cm', 'Pendant Drop': '3–5cm', 'Note': 'Statement look' },
    { 'Chain Length': 'Adjustable', 'Pendant Drop': 'Varies', 'Note': 'Extender included' },
    { 'Chain Length': 'Free Size', 'Pendant Drop': 'Varies', 'Note': 'Flexible thread/cord' },
  ],
  anklets: [
    { 'Size': 'Free Size', 'Fits Ankle': 'Up to 10" / 25cm', 'Note': 'Adjustable extension chain' },
    { 'Size': 'S', 'Fits Ankle': 'Up to 8.5" / 21.5cm', 'Note': 'Fixed length' },
    { 'Size': 'M', 'Fits Ankle': '8.5"–10" / 21.5–25cm', 'Note': 'Fixed length' },
    { 'Size': 'L', 'Fits Ankle': 'Above 10" / 25cm+', 'Note': 'Fixed length' },
  ],
};

const SIZE_GUIDE_LABELS = {
  rings: 'Rings', bangles: 'Bangles', bracelets: 'Bracelets',
  necklaces: 'Necklaces', pendants: 'Pendants', anklets: 'Anklets',
};

function getDefaultTab(category) {
  const cat = category?.toLowerCase() || '';
  if (cat.includes('ring')) return 'rings';
  if (cat.includes('bangle')) return 'bangles';
  if (cat.includes('bracelet')) return 'bracelets';
  if (cat.includes('necklace')) return 'necklaces';
  if (cat.includes('pendant')) return 'pendants';
  if (cat.includes('anklet')) return 'anklets';
  return 'bangles';
}

function SizeGuideModal({ onClose, category }) {
  const [activeTab, setActiveTab] = useState(getDefaultTab(category));
  const data = SIZE_GUIDE[activeTab];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: 'none' }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white max-w-2xl w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-xl text-luxury-black">Size Guide</h3>
          <button onClick={onClose} className="text-luxury-gray hover:text-luxury-black"><X size={18} /></button>
        </div>
        <div className="flex flex-wrap gap-2 mb-5">
          {Object.keys(SIZE_GUIDE).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`text-xs font-sans uppercase tracking-widest px-3 py-1.5 border rounded-full transition-colors ${activeTab === t ? 'border-rose-gold-500 bg-rose-gold-500 text-white' : 'border-gray-200 text-luxury-gray hover:border-rose-gold-300'}`}>
              {SIZE_GUIDE_LABELS[t]}
            </button>
          ))}
        </div>
        {(activeTab === 'bracelets' || activeTab === 'pendants' || activeTab === 'anklets') && (
          <div className="bg-rose-gold-50 border border-rose-gold-100 rounded-lg px-4 py-2.5 mb-4 text-xs font-sans text-rose-gold-700">
            💡 Most Zivara {SIZE_GUIDE_LABELS[activeTab].toLowerCase()} are adjustable or free size — they fit most wrist/neck sizes.
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-pink-100 bg-rose-gold-50">
                {Object.keys(data[0]).map(k => (
                  <th key={k} className="text-left px-3 py-2.5 text-xs text-luxury-gray uppercase tracking-wider whitespace-nowrap">{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className={`border-b border-pink-50 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                  {Object.values(row).map((v, j) => (
                    <td key={j} className="px-3 py-2.5 text-luxury-black text-sm">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-luxury-gray font-sans mt-4 leading-relaxed">
          * Sizes may vary slightly. If between sizes, we recommend the larger size.
        </p>
      </motion.div>
    </motion.div>
  );
}

function Accordion({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left group"
      >
        <span className="font-sans text-sm font-semibold uppercase tracking-[0.12em] text-luxury-black group-hover:text-rose-gold-500 transition-colors">
          {title}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-luxury-gray" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="pb-5 text-sm font-sans text-luxury-gray leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);

  // Lock body scroll when any overlay is open
  useEffect(() => {
    document.body.style.overflow = (showLightbox || showSizeGuide || showSizePicker) ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showLightbox, showSizeGuide, showSizePicker]);

  const { addItem } = useCartStore();
  const { toggle, isWishlisted } = useWishlistStore();

  const notifyMutation = useMutation({
    mutationFn: ({ productId, email }) =>
      api.post(`/notifications/stock/${productId}`, { email }).then(r => r.data),
    onSuccess: () => {
      toast.success("We'll email you when it's back in stock!");
      setShowNotifyForm(false);
      setNotifyEmail('');
    },
    onError: () => toast.error('Could not register. Try again.'),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.get(`/products/${slug}`).then(r => r.data),
  });

  const product = data?.data;
  const wishlisted = product ? isWishlisted(product.id) : false;

  if (isLoading) return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex gap-6 lg:gap-12">
        <div className="hidden sm:flex flex-col gap-2 w-16 flex-shrink-0">
          {Array(4).fill(0).map((_, i) => <div key={i} className="w-16 h-16 skeleton" />)}
        </div>
        <div className="flex-1 max-w-[600px] aspect-[4/5] skeleton" />
        <div className="w-full max-w-sm space-y-4 flex-shrink-0">
          {Array(7).fill(0).map((_, i) => <div key={i} className="h-6 skeleton rounded" />)}
        </div>
      </div>
    </div>
  );

  if (isError || !product) return (
    <div className="text-center py-20">
      <p className="font-serif text-2xl text-luxury-black mb-4">Product not found</p>
      <Link to="/collections" className="btn-primary">Browse Collections</Link>
    </div>
  );

  const images = product.images?.length
    ? product.images
    : product.primary_image
      ? [{ url: product.primary_image }]
      : [{ url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800' }];

  const price = parseFloat(product.price) + (selectedVariant ? parseFloat(selectedVariant.price_adjustment || 0) : 0);
  const discount = product.compare_price
    ? Math.round(((product.compare_price - price) / product.compare_price) * 100)
    : 0;

  const sizes = product.variants?.filter(v => v.size && v.is_active) || [];
  const colors = [...new Set((product.variants?.filter(v => v.color && v.is_active) || []).map(v => v.color))];
  const isOutOfStock = (selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity) === 0;

  const getImageIndexForColor = (color) => {
    const tagged = images.findIndex(img => img.color === color);
    if (tagged !== -1) return tagged;
    const colorIndex = colors.indexOf(color);
    return colorIndex !== -1 && colorIndex < images.length ? colorIndex : 0;
  };

  const productImage = images[0]?.url || '';
  const productPrice = price.toFixed(2);
  const metaDescription = product.short_description
    ? `${product.short_description} — Buy ${product.name} online at ₹${Math.round(price).toLocaleString('en-IN')} on ZIVARA. Free shipping across India.`
    : `Buy ${product.name} online at ₹${Math.round(price).toLocaleString('en-IN')} on ZIVARA. Premium artificial jewellery. Free shipping across India.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.short_description || '',
    image: images.map(i => i.url),
    sku: product.sku,
    brand: { '@type': 'Brand', name: 'ZIVARA' },
    offers: {
      '@type': 'Offer',
      url: `https://www.zivarajewels.online/product/${product.slug}`,
      priceCurrency: 'INR',
      price: productPrice,
      availability: isOutOfStock ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'ZIVARA' },
    },
    ...(product.review_count > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.average_rating?.toFixed(1) || '4.5',
        reviewCount: product.review_count,
      },
    }),
  };

  const colorMap = {
    'Gold': '#D4AF37', 'Rose Gold': '#B76E79', 'Silver': '#C0C0C0',
    'White Gold': '#E8E8E8', 'Platinum': '#E5E4E2', 'Yellow Gold': '#FFD700',
    'Black': '#1A1A1A', 'Red': '#DC143C', 'Blue': '#4169E1', 'Green': '#228B22',
  };

  return (
    <>
      <Helmet>
        <title>{product.name} | ZIVARA</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={`https://www.zivarajewels.online/product/${product.slug}`} />
        <meta property="og:title" content={`${product.name} | ZIVARA`} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={productImage} />
        <meta property="og:url" content={`https://www.zivarajewels.online/product/${product.slug}`} />
        <meta property="og:type" content="product" />
        <meta property="product:price:amount" content={productPrice} />
        <meta property="product:price:currency" content="INR" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${product.name} | ZIVARA`} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={productImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="bg-white">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 pt-4 sm:pt-6">
          <nav className="flex items-center gap-1.5 text-[11px] font-sans text-luxury-gray overflow-x-auto whitespace-nowrap scrollbar-hide">
            <Link to="/" className="hover:text-rose-gold-500 shrink-0">Home</Link>
            <ChevronRight size={10} className="shrink-0 opacity-50" />
            <Link to="/collections" className="hover:text-rose-gold-500 shrink-0">Collections</Link>
            {product.category_name && (
              <>
                <ChevronRight size={10} className="shrink-0 opacity-50" />
                <Link to={`/collections/${product.category_slug}`} className="hover:text-rose-gold-500 shrink-0">{product.category_name}</Link>
              </>
            )}
            <ChevronRight size={10} className="shrink-0 opacity-50" />
            <span className="text-luxury-black truncate font-medium">{product.name}</span>
          </nav>
        </div>

        {/* ── Main product area ── */}
        <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 xl:gap-16">

            {/* ── LEFT: Image gallery (sticky on desktop) ── */}
            <div className="lg:w-[55%] flex gap-3">

              {/* Vertical thumbnail strip — desktop only */}
              {images.length > 1 && (
                <div className="hidden sm:flex flex-col gap-2 w-[68px] flex-shrink-0 self-start lg:sticky lg:top-24">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`w-full aspect-square overflow-hidden border-2 transition-all duration-200 rounded-sm ${
                        selectedImage === i
                          ? 'border-luxury-black'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img src={imgUrl(img.url, { w: 80, h: 80, crop: 'fill', q: 'auto' })} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              )}

              {/* Main image column */}
              <div className="flex-1 min-w-0 flex flex-col gap-2.5 lg:sticky lg:top-24 self-start">
                {/* Main image */}
                <div
                  className="relative bg-[#F7F4F1] overflow-hidden rounded-sm cursor-zoom-in group"
                  style={{ aspectRatio: '4/5' }}
                  onClick={() => setShowLightbox(true)}
                >
                  {images.map((img, i) => (
                    <img
                      key={img.url + i}
                      src={imgUrl(img.url, { w: 700, q: 'auto' })}
                      alt={product.name}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      fetchpriority={i === 0 ? 'high' : 'low'}
                      decoding={i === 0 ? 'sync' : 'async'}
                      className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 ${i === selectedImage ? 'opacity-100' : 'opacity-0'}`}
                    />
                  ))}
                  {discount > 0 && (
                    <span className="absolute top-3 left-3 z-10 bg-rose-gold-500 text-white text-[10px] font-sans font-semibold px-2.5 py-1 tracking-wide">
                      {discount}% OFF
                    </span>
                  )}
                  {product.is_new_arrival && (
                    <span className="absolute top-3 right-3 z-10 bg-luxury-black text-white text-[10px] font-sans font-semibold px-2.5 py-1 tracking-widest uppercase">
                      New
                    </span>
                  )}
                  <div className="absolute bottom-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white/90 px-2 py-1 text-[10px] font-sans text-luxury-gray rounded-sm">
                    <ZoomIn size={10} /> Zoom
                  </div>
                  {/* Image counter dot strip */}
                  {images.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 sm:hidden">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          onClick={e => { e.stopPropagation(); setSelectedImage(i); }}
                          className={`w-1.5 h-1.5 rounded-full transition-all ${i === selectedImage ? 'bg-luxury-black scale-125' : 'bg-luxury-gray/40'}`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile: horizontal thumbnail strip */}
                {images.length > 1 && (
                  <div className="flex sm:hidden gap-2 overflow-x-auto scrollbar-hide pb-1">
                    {images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedImage(i)}
                        className={`w-[68px] h-[68px] flex-shrink-0 overflow-hidden border-2 transition-all rounded-sm ${
                          selectedImage === i ? 'border-luxury-black' : 'border-transparent hover:border-gray-300'
                        }`}
                      >
                        <img src={imgUrl(img.url, { w: 80, h: 80, crop: 'fill', q: 'auto' })} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT: Product info ── */}
            <div className="lg:w-[45%] lg:sticky lg:top-24 self-start">

              {/* Category */}
              {product.category_name && (
                <Link
                  to={`/collections/${product.category_slug}`}
                  className="inline-block font-sans text-[10px] uppercase tracking-[0.3em] text-rose-gold-500 hover:text-rose-gold-600 mb-2"
                >
                  {product.category_name}
                </Link>
              )}

              {/* Title */}
              <h1 className="font-sans text-xl sm:text-2xl lg:text-3xl font-medium text-luxury-black leading-snug tracking-tight mb-2">
                {product.name}
              </h1>

              {/* Rating */}
              {product.average_rating > 0 && (
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} size={13} className={i <= Math.round(product.average_rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'} />
                    ))}
                  </div>
                  <a href="#reviews" className="text-xs text-luxury-gray font-sans hover:text-rose-gold-500">
                    {product.review_count} review{product.review_count !== 1 ? 's' : ''}
                  </a>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-2.5 mb-4">
                <span className="font-sans font-medium text-xl sm:text-2xl text-luxury-black">
                  ₹{price.toLocaleString('en-IN')}
                </span>
                {product.compare_price && (
                  <span className="text-base text-luxury-gray line-through font-sans">
                    ₹{parseFloat(product.compare_price).toLocaleString('en-IN')}
                  </span>
                )}
                {discount > 0 && (
                  <span className="font-sans text-xs font-semibold text-rose-gold-600 bg-rose-gold-50 px-2 py-0.5 rounded">
                    Save {discount}%
                  </span>
                )}
              </div>

              {/* Short description */}
              {product.short_description && (
                <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-4 border-b border-gray-100 pb-4">
                  {product.short_description}
                </p>
              )}

              {/* Spec chips: metal, stone, weight */}
              {(product.metal_type || product.gemstone || product.weight_grams) && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {product.metal_type && (
                    <span className="font-sans text-[11px] text-luxury-charcoal bg-[#F7F4F1] px-3 py-1.5 rounded-full">
                      {product.metal_type}{product.metal_purity ? ` · ${product.metal_purity}` : ''}
                    </span>
                  )}
                  {product.gemstone && (
                    <span className="font-sans text-[11px] text-luxury-charcoal bg-[#F7F4F1] px-3 py-1.5 rounded-full">
                      {product.gemstone}
                    </span>
                  )}
                  {product.weight_grams && (
                    <span className="font-sans text-[11px] text-luxury-charcoal bg-[#F7F4F1] px-3 py-1.5 rounded-full">
                      {product.weight_grams}g
                    </span>
                  )}
                </div>
              )}

              {/* Color selector */}
              {colors.length > 0 && (
                <div className="mb-5">
                  <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-luxury-gray mb-2.5">
                    Colour{selectedColor && <span className="ml-2 normal-case tracking-normal text-luxury-black font-medium">— {selectedColor}</span>}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {colors.map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          const nc = selectedColor === color ? null : color;
                          setSelectedColor(nc);
                          setSelectedImage(nc ? getImageIndexForColor(nc) : 0);
                        }}
                        title={color}
                        className={`w-7 h-7 rounded-full border-[3px] transition-all ${selectedColor === color ? 'border-luxury-black scale-110 shadow' : 'border-white shadow-sm hover:scale-105'}`}
                        style={{ backgroundColor: colorMap[color] || '#B76E79', outline: '1px solid #e5e7eb' }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Size selector */}
              {sizes.length > 0 && (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-luxury-gray">
                      Size{selectedVariant && <span className="ml-2 normal-case tracking-normal text-luxury-black font-medium">— {selectedVariant.size}</span>}
                    </p>
                    <button
                      onClick={() => setShowSizeGuide(true)}
                      className="flex items-center gap-1 text-[11px] text-luxury-gray font-sans hover:text-luxury-black underline underline-offset-2"
                    >
                      <Ruler size={11} /> Size guide
                    </button>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {sizes.map(v => {
                      const isFreeSize = v.size?.toLowerCase() === 'free size';
                      const outOfStock = v.stock_quantity === 0;
                      const lowStock = v.stock_quantity > 0 && v.stock_quantity <= 5;
                      const isSelected = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(isSelected ? null : v)}
                          disabled={outOfStock}
                          title={outOfStock ? 'Out of stock' : lowStock ? `Only ${v.stock_quantity} left` : undefined}
                          className={`relative min-w-[44px] px-3.5 py-2 text-xs font-sans border transition-all rounded-sm
                            ${isSelected ? 'border-luxury-black bg-luxury-black text-white' : outOfStock ? 'border-gray-200 text-gray-300 line-through cursor-not-allowed' : 'border-gray-300 text-luxury-charcoal hover:border-luxury-black'}
                            ${isFreeSize ? 'italic' : ''}`}
                        >
                          {isFreeSize ? 'Free Size' : v.size}
                          {lowStock && !outOfStock && (
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full border border-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedVariant && (
                    <p className="font-sans text-xs mt-2">
                      {selectedVariant.stock_quantity === 0
                        ? <span className="text-red-400">Out of stock</span>
                        : selectedVariant.stock_quantity <= 5
                        ? <span className="text-amber-500">Only {selectedVariant.stock_quantity} left</span>
                        : null
                      }
                    </p>
                  )}
                </div>
              )}

              {/* Size guide link when no variants */}
              {sizes.length === 0 && (
                <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1.5 text-xs text-luxury-gray font-sans hover:text-luxury-black underline underline-offset-2 mb-5">
                  <Ruler size={12} /> View size guide
                </button>
              )}

              {/* Qty + Add to Bag + Wishlist */}
              {isOutOfStock ? (
                <div className="space-y-3 mb-5">
                  <p className="text-xs text-red-400 font-sans uppercase tracking-widest">Out of Stock</p>
                  {!showNotifyForm ? (
                    <button
                      onClick={() => setShowNotifyForm(true)}
                      className="w-full border border-luxury-black text-luxury-black py-3.5 flex items-center justify-center gap-2 font-sans text-xs uppercase tracking-[0.2em] hover:bg-luxury-black hover:text-white transition-colors"
                    >
                      <Bell size={14} /> Notify When Available
                    </button>
                  ) : (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2">
                      <input
                        type="email"
                        value={notifyEmail}
                        onChange={e => setNotifyEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="flex-1 border border-gray-200 px-4 py-3 text-sm font-sans outline-none focus:border-luxury-black"
                      />
                      <button
                        onClick={() => notifyMutation.mutate({ productId: product.id, email: notifyEmail })}
                        disabled={!notifyEmail || notifyMutation.isPending}
                        className="btn-primary px-5 py-3 text-sm disabled:opacity-50"
                      >
                        {notifyMutation.isPending ? '...' : 'Notify'}
                      </button>
                      <button onClick={() => setShowNotifyForm(false)} className="px-3 text-luxury-gray hover:text-luxury-black">
                        <X size={16} />
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 mb-5">
                  {/* Row 1: Qty stepper */}
                  <div className="flex items-center border border-gray-200 rounded-sm w-fit">
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors">
                      <Minus size={13} />
                    </button>
                    <span className="w-10 text-center font-sans text-sm select-none">{quantity}</span>
                    <button onClick={() => setQuantity(q => q + 1)} className="w-10 h-11 flex items-center justify-center hover:bg-gray-50 transition-colors">
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Row 2: Add to Bag + Wishlist */}
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => {
                        if (sizes.length > 0 && !selectedVariant) { setShowSizePicker(true); return; }
                        addItem(product.id, selectedVariant?.id, quantity);
                      }}
                      className="flex-1 btn-primary h-12 flex items-center justify-center gap-2 text-xs tracking-widest whitespace-nowrap"
                    >
                      <ShoppingBag size={15} />
                      Add to Bag
                    </button>

                    {/* Wishlist */}
                    <button
                      onClick={() => toggle(product.id)}
                      className={`w-12 h-12 border flex items-center justify-center transition-all flex-shrink-0 rounded-sm ${wishlisted ? 'border-rose-gold-500 bg-rose-gold-50 text-rose-gold-500' : 'border-gray-200 hover:border-luxury-black text-luxury-gray hover:text-luxury-black'}`}
                    >
                      <Heart size={17} className={wishlisted ? 'fill-rose-gold-500' : ''} />
                    </button>
                  </div>
                </div>
              )}

              {/* Trust strip */}
              <div className="grid grid-cols-3 gap-2 py-4 border-t border-b border-gray-100 mb-6">
                {[
                  { icon: Shield, label: '100% Genuine' },
                  { icon: Truck, label: 'Free over ₹1299' },
                  { icon: RefreshCw, label: 'Easy Returns' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                    <Icon size={16} className="text-rose-gold-400" />
                    <span className="font-sans text-[10px] text-luxury-gray leading-tight">{label}</span>
                  </div>
                ))}
              </div>

              {/* Accordion sections */}
              <div>
                <Accordion title="Description" defaultOpen>
                  <p className="whitespace-pre-line">
                    {product.description || product.short_description || 'No description available.'}
                  </p>
                </Accordion>

                <Accordion title="Details & Specifications">
                  <div className="space-y-2.5">
                    {[
                      ['Metal Type', product.metal_type],
                      ['Metal Purity', product.metal_purity],
                      ['Gemstone', product.gemstone],
                      ['Finish', product.finish],
                      ['Plating', product.plating],
                      ['Closure', product.closure_type],
                      ['Chain Length', product.chain_length_cm && `${product.chain_length_cm} cm`],
                      ['Weight', product.weight_grams && `${product.weight_grams}g`],
                      ['Packaging', product.packaging],
                      ['Category', product.category_name],
                      ...(Array.isArray(product.custom_fields) ? product.custom_fields.filter(f => f.label && f.value).map(f => [f.label, f.value]) : []),
                    ].filter(([, v]) => v).map(([label, value]) => (
                      <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50">
                        <span className="text-[11px] uppercase tracking-wider text-luxury-gray">{label}</span>
                        <span className="text-xs text-luxury-black font-medium">{value}</span>
                      </div>
                    ))}
                    {product.care_instructions && (
                      <div className="pt-3 space-y-1">
                        <p className="text-[11px] uppercase tracking-wider text-luxury-gray">Care Instructions</p>
                        <p className="text-xs text-luxury-gray leading-relaxed">{product.care_instructions}</p>
                      </div>
                    )}
                  </div>
                </Accordion>

                {!product.category_slug?.includes('gift') && (
                  <Accordion title="Care Guide">
                    <div className="space-y-2 text-xs text-luxury-gray leading-relaxed">
                      {(() => {
                        const slug = product.category_slug?.toLowerCase() || '';
                        const tips = [
                          { match: ['bracelet','bangle'], icon: '✦', lines: [
                            'Store in the Zivara box or a soft pouch — avoid tossing in a bag.',
                            'Anti-tarnish coating is active; still avoid soaking in water or soap.',
                            'Remove before washing hands, swimming, or applying lotion.',
                            'Wipe gently with a dry microfibre cloth after wear.',
                            'Avoid stacking with harder metals that can scratch the finish.',
                          ]},
                          { match: ['necklace','pendant','chain'], icon: '✦', lines: [
                            'Unclasp and lay flat when storing — prevents kinking and tangling.',
                            'Keep away from perfume, sweat, and hairspray.',
                            'Pat dry immediately if it gets wet.',
                            'Polish lightly with a jewellery cloth to restore shine.',
                            'Store separately to avoid chain knots.',
                          ]},
                          { match: ['earring','jhumka','stud','ear'], icon: '✦', lines: [
                            'Wipe the post and back with a dry cloth after each use.',
                            'Avoid contact with foundation, hairspray, or water.',
                            'Store in the box with the push-backs secured.',
                            'For heavy jhumkas, remove before sleeping to protect the hook.',
                            'Clean lightly with a cotton bud if stones look dull.',
                          ]},
                          { match: ['ring'], icon: '✦', lines: [
                            'Remove before washing dishes, cooking, or using hand sanitiser.',
                            'Store in the pouch — not loose in a drawer.',
                            'Avoid resizing attempts at home; visit a jeweller for adjustments.',
                            'Wipe inside the band where skin contact occurs regularly.',
                          ]},
                          { match: ['anklet'], icon: '✦', lines: [
                            'Remove before bathing, swimming, or exercising.',
                            'Dry thoroughly if it gets wet — moisture speeds tarnish.',
                            'Store flat or coiled loosely in the pouch.',
                            'Clean with a dry soft cloth weekly.',
                          ]},
                        ];
                        const matched = tips.find(t => t.match.some(m => slug.includes(m)));
                        const list = matched?.lines || [
                          'Store in the original Zivara box or pouch when not in use.',
                          'Avoid contact with water, sweat, perfume, and chemicals.',
                          'Wipe with a soft dry cloth after every wear.',
                          'Remove before sleeping, bathing, or exercising.',
                          'Keep away from direct sunlight and humidity.',
                        ];
                        return list.map((line, i) => (
                          <div key={i} className="flex gap-2">
                            <span className="text-rose-gold-400 text-[10px] mt-0.5 flex-shrink-0">✦</span>
                            <p>{line}</p>
                          </div>
                        ));
                      })()}
                    </div>
                  </Accordion>
                )}

                <Accordion title={`Reviews (${product.review_count || 0})`}>
                  <div id="reviews" className="space-y-5">
                    {(!product.reviews || product.reviews.length === 0) && (
                      <p className="text-luxury-gray/70 italic text-xs">No reviews yet. Be the first!</p>
                    )}
                    {product.reviews?.map(review => (
                      <div key={review.id} className="border-b border-gray-50 pb-4 last:border-0">
                        <div className="flex items-start justify-between mb-1.5">
                          <div className="flex items-center gap-2.5">
                            {review.avatar_url
                              ? <img src={review.avatar_url} alt={review.reviewer_name} className="w-7 h-7 rounded-full object-cover" />
                              : <div className="w-7 h-7 rounded-full bg-rose-gold-100 flex items-center justify-center font-serif text-rose-gold-500 text-xs">{review.reviewer_name[0]}</div>
                            }
                            <div>
                              <p className="font-sans text-xs font-semibold text-luxury-black">{review.reviewer_name}</p>
                              {review.is_verified_purchase && (
                                <span className="text-[10px] text-green-600 font-sans">✓ Verified</span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-0.5">
                            {Array(5).fill(0).map((_, i) => (
                              <Star key={i} size={11} className={i < review.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} />
                            ))}
                          </div>
                        </div>
                        {review.title && <p className="font-sans text-xs font-semibold mb-0.5">{review.title}</p>}
                        <p className="text-xs text-luxury-gray leading-relaxed">{review.body}</p>
                      </div>
                    ))}
                  </div>
                </Accordion>

                <Accordion title="Shipping & Returns">
                  <ul className="space-y-2 text-xs text-luxury-gray">
                    <li>• Free shipping on orders above ₹1299 across India</li>
                    <li>• Standard delivery: 5–7 business days</li>
                    <li>• Express delivery available at checkout</li>
                    <li>• Easy returns within 7 days of delivery</li>
                    <li>• Items must be in original packaging and unworn condition</li>
                  </ul>
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none' }}
            className="fixed inset-0 bg-black/92 z-50 flex items-center justify-center p-4"
            onClick={() => setShowLightbox(false)}
          >
            <button
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-lg hover:bg-gray-100 transition-colors"
              onClick={() => setShowLightbox(false)}
              aria-label="Close"
            >
              <X size={18} className="text-luxury-black" />
            </button>
            <img
              src={images[selectedImage]?.url}
              alt={product.name}
              className="max-w-full max-h-full object-contain"
              onClick={e => e.stopPropagation()}
            />
            {images.length > 1 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={e => { e.stopPropagation(); setSelectedImage(i); }}
                    className={`w-2 h-2 rounded-full transition-all ${i === selectedImage ? 'bg-white scale-125' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} category={product.category_name} />}
      </AnimatePresence>

      {/* Size Picker bottom sheet */}
      <AnimatePresence>
        {showSizePicker && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: 'none' }}
              onClick={() => setShowSizePicker(false)}
              className="fixed inset-0 bg-black/50 z-50"
            />
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-2xl px-5 pt-5 pb-8 sm:bottom-8 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[28rem] sm:rounded-2xl"
            >
              <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg text-luxury-black">Select Size</h3>
                <button onClick={() => setShowSizePicker(false)} className="text-luxury-gray hover:text-luxury-black"><X size={18} /></button>
              </div>
              <div className="flex flex-wrap gap-2 mb-5">
                {sizes.map(v => (
                  <button
                    key={v.id}
                    disabled={v.stock_quantity === 0}
                    onClick={() => {
                      setSelectedVariant(v);
                      setShowSizePicker(false);
                      addItem(product.id, v.id, quantity);
                    }}
                    className={`px-4 py-2.5 text-sm font-sans border-2 transition-colors rounded-sm
                      ${v.stock_quantity === 0 ? 'border-gray-200 text-gray-300 line-through cursor-not-allowed' : 'border-gray-300 hover:border-luxury-black text-luxury-charcoal'}`}
                  >
                    {v.size?.toLowerCase() === 'free size' ? 'Free Size' : v.size}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1.5 text-xs text-luxury-gray font-sans hover:text-luxury-black underline underline-offset-2">
                <Ruler size={12} /> Not sure? View size guide
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
