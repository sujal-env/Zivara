import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, Star, Shield, Truck, RefreshCw, ChevronRight, Minus, Plus, ZoomIn, Ruler, X, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';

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
  rings: 'Rings',
  bangles: 'Bangles',
  bracelets: 'Bracelets',
  necklaces: 'Necklaces',
  pendants: 'Pendants',
  anklets: 'Anklets',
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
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

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {Object.keys(SIZE_GUIDE).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`text-xs font-sans uppercase tracking-widest px-3 py-1.5 border rounded-full transition-colors ${activeTab === t ? 'border-rose-gold-500 bg-rose-gold-500 text-white' : 'border-gray-200 text-luxury-gray hover:border-rose-gold-300'}`}
            >
              {SIZE_GUIDE_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Tip for adjustable/free size categories */}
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
          * Sizes may vary slightly. If between sizes, we recommend the larger size. For assistance, WhatsApp us at +91-XXXXXXXXXX.
        </p>
      </motion.div>
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);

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
      <div className="grid lg:grid-cols-2 gap-16">
        <div className="space-y-4">
          <div className="aspect-square skeleton" />
          <div className="grid grid-cols-4 gap-2">{Array(4).fill(0).map((_,i) => <div key={i} className="aspect-square skeleton" />)}</div>
        </div>
        <div className="space-y-4">{Array(6).fill(0).map((_,i) => <div key={i} className="h-6 skeleton rounded" />)}</div>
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
    if (colorIndex !== -1 && colorIndex < images.length) return colorIndex;
    return 0;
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
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-sans text-luxury-gray mb-4 sm:mb-8 overflow-x-auto whitespace-nowrap scrollbar-hide">
        <Link to="/" className="hover:text-rose-gold-500 shrink-0">Home</Link>
        <ChevronRight size={12} className="shrink-0" />
        <Link to="/collections" className="hover:text-rose-gold-500 shrink-0">Collections</Link>
        {product.category_name && (
          <>
            <ChevronRight size={12} className="shrink-0" />
            <Link to={`/collections/${product.category_slug}`} className="hover:text-rose-gold-500 shrink-0">{product.category_name}</Link>
          </>
        )}
        <ChevronRight size={12} className="shrink-0" />
        <span className="text-luxury-black truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Image Gallery — vertical filmstrip */}
        <div className="flex gap-3">

          {/* Thumbnail strip — hidden on mobile, shown on desktop */}
          {images.length > 1 && (
            <div className="hidden sm:flex flex-col gap-2 w-[72px] flex-shrink-0">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-full aspect-square overflow-hidden border-2 transition-all duration-200 flex-shrink-0 ${
                    selectedImage === i
                      ? 'border-rose-gold-500 shadow-sm'
                      : 'border-transparent hover:border-rose-gold-200'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Main image */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="relative bg-[#f9f5f2] overflow-hidden group aspect-square sm:aspect-[4/5]">
              {images.map((img, i) => (
                <img
                  key={img.url}
                  src={img.url}
                  alt={product.name}
                  onClick={() => setShowLightbox(true)}
                  className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 cursor-zoom-in ${i === selectedImage ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
              {discount > 0 && <span className="absolute top-3 left-3 badge-sale z-10 text-[11px]">{discount}% Off</span>}
              {product.is_new_arrival && <span className="absolute top-3 right-3 badge-new z-10 text-[11px]">New</span>}
              <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 bg-white/80 backdrop-blur-sm px-2 py-1 text-[10px] font-sans text-luxury-gray pointer-events-none rounded-sm">
                <ZoomIn size={10} />
                Click to zoom
              </div>
            </div>

            {/* Mobile thumbnails — horizontal strip below image */}
            {images.length > 1 && (
              <div className="flex sm:hidden gap-2 overflow-x-auto scrollbar-hide pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 flex-shrink-0 overflow-hidden border-2 transition-all duration-200 ${
                      selectedImage === i ? 'border-rose-gold-500' : 'border-transparent hover:border-rose-gold-200'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Lightbox */}
        {showLightbox && (
          <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setShowLightbox(false)}>
            <button className="absolute top-4 right-4 text-white/70 hover:text-white" onClick={() => setShowLightbox(false)}>
              <X size={28} />
            </button>
            <img
              src={images[selectedImage]?.url}
              alt={product.name}
              className="max-w-full max-h-full object-contain"
              onClick={e => e.stopPropagation()}
            />
          </div>
        )}

        {/* Product Info */}
        <div className="min-w-0">
          {product.category_name && (
            <p className="section-subtitle mb-2 text-sm">{product.category_name}</p>
          )}
          <h1 className="font-serif text-xl sm:text-3xl lg:text-5xl text-luxury-black mb-2 sm:mb-3 leading-snug">{product.name}</h1>

          {/* Short description — tagline */}
          {product.short_description && (
            <p className="font-sans text-sm text-luxury-gray leading-relaxed mb-3 sm:mb-4 italic">{product.short_description}</p>
          )}

          {/* Rating */}
          {product.average_rating > 0 && (
            <div className="flex items-center gap-2 mb-3 sm:mb-5">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={16} className={i <= Math.round(product.average_rating) ? 'fill-gold text-gold' : 'text-gray-200 fill-gray-200'} />
                ))}
              </div>
              <a href="#reviews" className="text-sm text-rose-gold-500 font-sans">{product.review_count} reviews</a>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2 sm:gap-3 mb-4 sm:mb-7">
            <span className="font-sans font-bold text-2xl sm:text-4xl text-luxury-black">₹{price.toLocaleString('en-IN')}</span>
            {product.compare_price && (
              <span className="text-base sm:text-xl text-luxury-gray line-through font-sans">₹{parseFloat(product.compare_price).toLocaleString('en-IN')}</span>
            )}
            {discount > 0 && <span className="bg-rose-gold-500 text-white font-sans text-xs font-semibold px-3 py-1 rounded-full tracking-wide">Save {discount}%</span>}
          </div>

          {/* Metal & Details */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-7 font-sans">
            {product.metal_type && (
              <div className="bg-pink-50 px-4 py-3">
                <p className="text-luxury-gray uppercase tracking-widest mb-1 text-xs">Metal</p>
                <p className="text-luxury-black font-medium text-sm">{product.metal_type} {product.metal_purity}</p>
              </div>
            )}
            {product.gemstone && (
              <div className="bg-pink-50 px-4 py-3">
                <p className="text-luxury-gray uppercase tracking-widest mb-1 text-xs">Stone</p>
                <p className="text-luxury-black font-medium text-sm">{product.gemstone}</p>
              </div>
            )}
            {product.weight_grams && (
              <div className="bg-pink-50 px-4 py-3">
                <p className="text-luxury-gray uppercase tracking-widest mb-1 text-xs">Weight</p>
                <p className="text-luxury-black font-medium text-sm">{product.weight_grams}g</p>
              </div>
            )}
          </div>

          {/* Color Selector */}
          {colors.length > 0 && (
            <div className="mb-4 sm:mb-6">
              <div className="flex items-center justify-between mb-2">
                <p className="font-sans text-xs uppercase tracking-[0.2em]">
                  Color {selectedColor && <span className="normal-case tracking-normal text-rose-gold-500 ml-1">— {selectedColor}</span>}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {colors.map(color => {
                  const colorMap = {
                    'Gold': '#D4AF37', 'Rose Gold': '#B76E79', 'Silver': '#C0C0C0',
                    'White Gold': '#E8E8E8', 'Platinum': '#E5E4E2', 'Yellow Gold': '#FFD700',
                    'Black': '#1A1A1A', 'Red': '#DC143C', 'Blue': '#4169E1', 'Green': '#228B22',
                  };
                  const hex = colorMap[color] || '#B76E79';
                  return (
                    <button
                      key={color}
                      onClick={() => {
                        const newColor = selectedColor === color ? null : color;
                        setSelectedColor(newColor);
                        setSelectedImage(newColor ? getImageIndexForColor(newColor) : 0);
                      }}
                      title={color}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === color ? 'border-rose-gold-500 scale-110 shadow-md' : 'border-gray-200 hover:border-rose-gold-300'}`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Variants / Size */}
          {sizes.length > 0 && (
            <div className="mb-4 sm:mb-6">
              <div className="flex items-center justify-between mb-2">
                <p className="font-sans text-xs uppercase tracking-[0.2em]">Size</p>
                <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1 text-xs text-rose-gold-500 font-sans hover:underline">
                  <Ruler size={12} /> Size Guide
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {sizes.map(v => {
                  const isFreeSize = v.size?.toLowerCase() === 'free size';
                  const outOfStock = v.stock_quantity === 0;
                  const lowStock = v.stock_quantity > 0 && v.stock_quantity <= 5;
                  return (
                    <button key={v.id} onClick={() => { setSelectedVariant(selectedVariant?.id === v.id ? null : v); }}
                      className={`relative px-4 py-2 text-xs font-sans border transition-colors
                        ${isFreeSize ? 'border-rose-gold-300 bg-rose-gold-50 text-rose-gold-600 italic' : ''}
                        ${selectedVariant?.id === v.id ? 'border-rose-gold-500 bg-rose-gold-50 text-rose-gold-600' : !isFreeSize ? 'border-gray-200 hover:border-rose-gold-300' : ''}
                        ${outOfStock ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                      disabled={outOfStock}
                      title={outOfStock ? 'Out of stock' : lowStock ? `Only ${v.stock_quantity} left` : `${v.stock_quantity} in stock`}
                    >
                      {isFreeSize ? '✦ Free Size' : v.size}
                      {lowStock && !outOfStock && (
                        <span className="absolute -top-1.5 -right-1.5 w-2 h-2 bg-amber-400 rounded-full border border-white" />
                      )}
                    </button>
                  );
                })}
              </div>
              {/* Per-size stock hint */}
              {selectedVariant && (
                <p className="font-sans text-xs mt-2">
                  {selectedVariant.stock_quantity === 0
                    ? <span className="text-red-400">Out of stock</span>
                    : selectedVariant.stock_quantity <= 5
                    ? <span className="text-amber-500">Only {selectedVariant.stock_quantity} left in size {selectedVariant.size}</span>
                    : <span className="text-green-600">{selectedVariant.stock_quantity} available in size {selectedVariant.size}</span>
                  }
                </p>
              )}
            </div>
          )}

          {/* Size guide button even without variants */}
          {sizes.length === 0 && (
            <div className="mb-4 sm:mb-6">
              <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1.5 text-xs text-rose-gold-500 font-sans hover:underline">
                <Ruler size={13} /> View Size Guide
              </button>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-4 sm:mb-6">
            <div className="flex items-center border border-gray-200">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-pink-50">
                <Minus size={14} />
              </button>
              <span className="w-12 text-center font-sans text-sm">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} className="w-10 h-10 flex items-center justify-center hover:bg-pink-50">
                <Plus size={14} />
              </button>
            </div>
            {isOutOfStock && (
              <p className="text-xs font-sans">
                <span className="text-red-400">Out of Stock</span>
              </p>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3 mb-4 sm:mb-6">
            {isOutOfStock ? (
              <div className="flex-1 space-y-3">
                <p className="text-sm text-red-400 font-sans uppercase tracking-wider">Out of Stock</p>
                {!showNotifyForm ? (
                  <button
                    onClick={() => setShowNotifyForm(true)}
                    className="w-full border border-rose-gold-500 text-rose-gold-500 py-3.5 flex items-center justify-center gap-2 font-sans text-sm uppercase tracking-widest hover:bg-rose-gold-50 transition-colors"
                  >
                    <Bell size={15} /> Notify Me When Available
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2"
                  >
                    <input
                      type="email"
                      value={notifyEmail}
                      onChange={e => setNotifyEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="flex-1 border border-gray-200 px-4 py-3 text-sm font-sans outline-none focus:border-rose-gold-400"
                    />
                    <button
                      onClick={() => notifyMutation.mutate({ productId: product.id, email: notifyEmail })}
                      disabled={!notifyEmail || notifyMutation.isPending}
                      className="btn-primary px-5 py-3 text-sm disabled:opacity-50"
                    >
                      {notifyMutation.isPending ? '...' : 'Notify Me'}
                    </button>
                    <button onClick={() => setShowNotifyForm(false)} className="px-3 text-luxury-gray hover:text-luxury-black">
                      <X size={16} />
                    </button>
                  </motion.div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  if (sizes.length > 0 && !selectedVariant) {
                    setShowSizePicker(true);
                    return;
                  }
                  addItem(product.id, selectedVariant?.id, quantity);
                }}
                className="flex-1 btn-primary py-3.5 flex items-center justify-center gap-2 text-sm"
              >
                <ShoppingBag size={16} />
                Add to Bag
              </button>
            )}
            <button onClick={() => toggle(product.id)}
              className={`w-12 h-12 sm:w-14 sm:h-14 border flex items-center justify-center transition-colors flex-shrink-0 ${wishlisted ? 'border-rose-gold-500 bg-rose-gold-50' : 'border-gray-200 hover:border-rose-gold-300'}`}>
              <Heart size={18} className={wishlisted ? 'fill-rose-gold-500 text-rose-gold-500' : ''} />
            </button>
          </div>

          {/* Trust */}
          <div className="space-y-3 pt-5 border-t border-pink-100">
            {[
              { icon: Shield, text: 'BIS Hallmark Certified — 100% Genuine' },
              { icon: Truck, text: 'Free delivery on orders ₹1299+' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-luxury-gray font-sans">
                <Icon size={16} className="text-rose-gold-400 flex-shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16 border-t border-pink-100 pt-10">
        <div className="flex gap-8 border-b border-pink-100 mb-8">
          {['description', 'details', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs font-sans uppercase tracking-[0.2em] border-b-2 transition-colors ${activeTab === tab ? 'border-rose-gold-500 text-rose-gold-500' : 'border-transparent text-luxury-gray hover:text-luxury-black'}`}>
              {tab === 'reviews' ? `Reviews (${product.review_count})` : tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none font-sans text-sm text-luxury-gray leading-relaxed whitespace-pre-line" id="description">
            {product.description || product.short_description || 'No description available.'}
          </div>
        )}

        {activeTab === 'details' && (
          <div className="space-y-6 text-sm font-sans">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                ['SKU', product.sku],
                ['Metal Type', product.metal_type],
                ['Metal Purity', product.metal_purity],
                ['Gemstone', product.gemstone],
                ['Weight', product.weight_grams && `${product.weight_grams}g`],
                ['Category', product.category_name],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex justify-between py-2 border-b border-pink-50">
                  <span className="text-luxury-gray uppercase tracking-wider text-xs">{label}</span>
                  <span className="text-luxury-black font-medium">{value}</span>
                </div>
              ))}
            </div>

            {product.additional_details && (
              <div className="border-t border-pink-100 pt-5">
                <p className="whitespace-pre-line text-sm text-luxury-gray leading-relaxed">
                  {product.additional_details}
                </p>
              </div>
            )}

            {/* Brand trust reviews */}
            <div className="border-t border-pink-100 pt-5">
              <p className="text-xs uppercase tracking-[0.15em] text-luxury-gray mb-4">What Our Customers Say</p>
              <div className="space-y-4">
                {[
                  { name: 'Priya S.', rating: 5, text: 'Absolutely stunning craftsmanship. The packaging was luxurious and it arrived beautifully.' },
                  { name: 'Ananya M.', rating: 5, text: 'Perfect gift — everyone asked where it was from. Will definitely order again from Zivara.' },
                  { name: 'Ritika J.', rating: 5, text: 'The quality exceeded my expectations. Delicate yet durable, exactly as described.' },
                  { name: 'Deepa K.', rating: 4.8, text: 'Love the design. Fits perfectly and the metal finish looks premium even after weeks of wear.' },
                ].map((r, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0 text-rose-gold-600 text-xs font-semibold">
                      {r.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-medium text-luxury-black">{r.name}</span>
                        <span className="flex">
                          {Array.from({ length: 5 }).map((_, si) => (
                            <Star key={si} size={10} className={si < Math.floor(r.rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} />
                          ))}
                        </span>
                        <span className="text-[10px] text-luxury-gray">{r.rating}</span>
                      </div>
                      <p className="text-xs text-luxury-gray leading-relaxed">{r.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-luxury-gray mt-4 text-right tracking-wide">Based on 4.9 avg across all Zivara products</p>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div id="reviews" className="space-y-6">
            {product.reviews?.length === 0 && (
              <p className="text-luxury-gray font-sans text-sm">No reviews yet. Be the first to review this product!</p>
            )}
            {product.reviews?.map(review => (
              <div key={review.id} className="border-b border-pink-100 pb-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {review.avatar_url
                      ? <img src={review.avatar_url} alt={review.reviewer_name} className="w-8 h-8 rounded-full object-cover" />
                      : <div className="w-8 h-8 rounded-full bg-rose-gold-100 flex items-center justify-center font-serif text-rose-gold-500">{review.reviewer_name[0]}</div>
                    }
                    <div>
                      <p className="font-sans text-sm font-medium text-luxury-black">{review.reviewer_name}</p>
                      {review.is_verified_purchase && (
                        <span className="text-[10px] text-green-600 font-sans">✓ Verified Purchase</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {Array(review.rating).fill(0).map((_,i) => <Star key={i} size={12} className="fill-gold text-gold" />)}
                  </div>
                </div>
                {review.title && <p className="font-serif text-sm font-medium mb-1">{review.title}</p>}
                <p className="text-sm text-luxury-gray font-sans">{review.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} category={product.category_name} />}
      </AnimatePresence>

      {/* Size Picker Modal */}
      <AnimatePresence>
        {showSizePicker && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
              {/* Handle */}
              <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4 sm:hidden" />

              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg text-luxury-black">Select Size</h3>
                <button onClick={() => setShowSizePicker(false)} className="text-luxury-gray hover:text-luxury-black">
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {sizes.map(v => {
                  const isFreeSize = v.size?.toLowerCase() === 'free size';
                  return (
                    <button
                      key={v.id}
                      disabled={v.stock_quantity === 0}
                      onClick={() => {
                        setSelectedVariant(v);
                        setShowSizePicker(false);
                        addItem(product.id, v.id, quantity);
                      }}
                      className={`px-4 py-2.5 text-sm font-sans border-2 transition-colors rounded
                        ${isFreeSize ? 'border-rose-gold-300 bg-rose-gold-50 text-rose-gold-600 italic' : 'border-gray-200 hover:border-rose-gold-400 hover:bg-rose-gold-50'}
                        ${v.stock_quantity === 0 ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                    >
                      {isFreeSize ? '✦ Free Size' : v.size}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setShowSizeGuide(true)}
                className="flex items-center gap-1.5 text-xs text-rose-gold-500 font-sans hover:underline mb-1"
              >
                <Ruler size={12} /> Not sure about your size? View Size Guide
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
