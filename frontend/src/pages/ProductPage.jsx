import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, Star, Shield, Truck, RefreshCw, ChevronRight, Minus, Plus, ZoomIn, Ruler, X, Bell } from 'lucide-react';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';

const SIZE_GUIDE = {
  rings: [
    { size: '5', diameter: '15.7mm', circumference: '49.3mm', indian: '10' },
    { size: '6', diameter: '16.5mm', circumference: '51.9mm', indian: '12' },
    { size: '7', diameter: '17.3mm', circumference: '54.4mm', indian: '14' },
    { size: '8', diameter: '18.2mm', circumference: '57.2mm', indian: '16' },
    { size: '9', diameter: '19.0mm', circumference: '59.7mm', indian: '18' },
    { size: '10', diameter: '19.8mm', circumference: '62.1mm', indian: '20' },
    { size: '11', diameter: '20.6mm', circumference: '64.6mm', indian: '22' },
    { size: '12', diameter: '21.4mm', circumference: '67.2mm', indian: '24' },
  ],
  bangles: [
    { size: '2/2', diameter: '52mm', wrist: 'XS — up to 6"' },
    { size: '2/4', diameter: '56mm', wrist: 'S — 6" to 6.5"' },
    { size: '2/6', diameter: '60mm', wrist: 'M — 6.5" to 7"' },
    { size: '2/8', diameter: '64mm', wrist: 'L — 7" to 7.5"' },
    { size: '2/10', diameter: '68mm', wrist: 'XL — above 7.5"' },
  ],
  necklaces: [
    { length: '14"', style: 'Choker', fits: 'Close to neck' },
    { length: '16"', style: 'Collar', fits: 'Just below collar' },
    { length: '18"', style: 'Princess', fits: 'At collarbone' },
    { length: '20"', style: 'Matinee', fits: 'Below collarbone' },
    { length: '24"', style: 'Opera', fits: 'Above bust' },
  ],
};

function SizeGuideModal({ onClose, category }) {
  const cat = category?.toLowerCase() || '';
  const type = cat.includes('ring') ? 'rings' : cat.includes('bangle') || cat.includes('bracelet') ? 'bangles' : 'necklaces';
  const data = SIZE_GUIDE[type];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white max-w-lg w-full p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif text-xl text-luxury-black">Size Guide</h3>
          <button onClick={onClose} className="text-luxury-gray hover:text-luxury-black"><X size={18} /></button>
        </div>

        <div className="flex gap-3 mb-5">
          {Object.keys(SIZE_GUIDE).map(t => (
            <button key={t} onClick={() => {}} className={`text-xs font-sans uppercase tracking-widest px-3 py-1.5 border transition-colors ${type === t ? 'border-rose-gold-500 bg-rose-gold-50 text-rose-gold-600' : 'border-gray-200 text-luxury-gray'}`}>
              {t}
            </button>
          ))}
        </div>

        <table className="w-full text-sm font-sans">
          <thead>
            <tr className="border-b border-pink-100">
              {Object.keys(data[0]).map(k => (
                <th key={k} className="text-left py-2 text-xs text-luxury-gray uppercase tracking-wider capitalize">{k.replace('_', ' ')}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-b border-pink-50">
                {Object.values(row).map((v, j) => (
                  <td key={j} className="py-2.5 text-luxury-black">{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-luxury-gray font-sans mt-4">
          * Sizes may vary slightly. If between sizes, we recommend the larger size.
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
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-10">
      {/* Breadcrumb — hidden on mobile to save space */}
      <nav className="hidden sm:flex items-center gap-2 text-xs font-sans text-luxury-gray mb-8">
        <Link to="/" className="hover:text-rose-gold-500">Home</Link>
        <ChevronRight size={12} />
        <Link to="/collections" className="hover:text-rose-gold-500">Collections</Link>
        {product.category_name && (
          <>
            <ChevronRight size={12} />
            <Link to={`/collections/${product.category_slug}`} className="hover:text-rose-gold-500">{product.category_name}</Link>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-luxury-black">{product.name}</span>
      </nav>

      {/* Mobile: side-by-side. Desktop: 2-col grid */}
      <div className="flex gap-3 sm:hidden mb-3">
        {/* Mobile image — left half */}
        <div className="w-[48%] flex-shrink-0">
          <div className="relative bg-cream overflow-hidden mb-2 group">
            <Zoom>
              <img
                src={images[selectedImage]?.url}
                alt={product.name}
                className="w-full object-contain max-h-[42vh]"
              />
            </Zoom>
            {discount > 0 && <span className="absolute top-2 left-2 badge-sale z-10 text-[9px] px-1.5 py-0.5">{discount}% Off</span>}
            {product.is_new_arrival && <span className="absolute top-2 right-2 badge-new z-10 text-[9px] px-1.5 py-0.5">New</span>}
          </div>
          {images.length > 1 && (
            <div className="flex gap-1 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`flex-shrink-0 w-8 h-8 overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-rose-gold-500' : 'border-transparent'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Mobile info — right half */}
        <div className="flex-1 min-w-0 flex flex-col">
          {product.category_name && (
            <p className="font-sans text-[9px] uppercase tracking-widest text-rose-gold-500 mb-0.5">{product.category_name}</p>
          )}
          <h1 className="font-serif text-base leading-tight text-luxury-black mb-1">{product.name}</h1>

          {product.average_rating > 0 && (
            <div className="flex items-center gap-1 mb-1">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={10} className={i <= Math.round(product.average_rating) ? 'fill-gold text-gold' : 'text-gray-200 fill-gray-200'} />
                ))}
              </div>
              <a href="#reviews" className="text-[10px] text-rose-gold-500 font-sans">{product.review_count}</a>
            </div>
          )}

          <div className="flex items-center gap-1 mb-1.5 flex-wrap">
            <span className="font-sans font-bold text-base text-luxury-black">₹{price.toLocaleString('en-IN')}</span>
            {product.compare_price && (
              <span className="text-[11px] text-luxury-gray line-through font-sans">₹{parseFloat(product.compare_price).toLocaleString('en-IN')}</span>
            )}
            {discount > 0 && <span className="bg-rose-gold-500 text-white font-sans text-[9px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap">-{discount}%</span>}
          </div>

          {/* Size guide */}
          <button onClick={() => setShowSizeGuide(true)} className="flex items-center gap-1 text-[10px] text-rose-gold-500 font-sans mb-2">
            <Ruler size={10} /> Size Guide
          </button>

          {/* Colors */}
          {colors.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mb-2">
              {colors.map(color => {
                const colorMap = {
                  'Gold': '#D4AF37', 'Rose Gold': '#B76E79', 'Silver': '#C0C0C0',
                  'White Gold': '#E8E8E8', 'Platinum': '#E5E4E2', 'Yellow Gold': '#FFD700',
                  'Black': '#1A1A1A', 'Red': '#DC143C', 'Blue': '#4169E1', 'Green': '#228B22',
                };
                return (
                  <button key={color} onClick={() => { const c = selectedColor === color ? null : color; setSelectedColor(c); setSelectedImage(c ? getImageIndexForColor(c) : 0); }}
                    title={color}
                    className={`w-5 h-5 rounded-full border-2 transition-all ${selectedColor === color ? 'border-rose-gold-500 scale-110' : 'border-gray-200'}`}
                    style={{ backgroundColor: colorMap[color] || '#B76E79' }}
                  />
                );
              })}
            </div>
          )}

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="flex gap-1 flex-wrap mb-2">
              {sizes.map(v => (
                <button key={v.id} onClick={() => setSelectedVariant(selectedVariant?.id === v.id ? null : v)}
                  className={`px-2 py-0.5 text-[10px] font-sans border transition-colors ${selectedVariant?.id === v.id ? 'border-rose-gold-500 bg-rose-gold-50 text-rose-gold-600' : 'border-gray-200'} ${v.stock_quantity === 0 ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                  disabled={v.stock_quantity === 0}>
                  {v.size?.toLowerCase() === 'free size' ? 'Free' : v.size}
                </button>
              ))}
            </div>
          )}

          {/* Qty + stock */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center border border-gray-200">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-7 h-7 flex items-center justify-center"><Minus size={11} /></button>
              <span className="w-7 text-center font-sans text-xs">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)} className="w-7 h-7 flex items-center justify-center"><Plus size={11} /></button>
            </div>
            <p className="text-[10px] text-luxury-gray font-sans">
              {isOutOfStock ? <span className="text-red-400">Out of stock</span> : `${product.stock_quantity} avail.`}
            </p>
          </div>

          {/* Add to bag */}
          <div className="flex gap-2 mb-3">
            {isOutOfStock ? (
              <button onClick={() => setShowNotifyForm(true)}
                className="flex-1 border border-rose-gold-500 text-rose-gold-500 py-2 text-[10px] font-sans uppercase tracking-wider">
                Notify Me
              </button>
            ) : (
              <button onClick={() => addItem(product.id, selectedVariant?.id, quantity)}
                className="flex-1 btn-primary py-2 flex items-center justify-center gap-1 text-[11px] whitespace-nowrap">
                <ShoppingBag size={11} /> Add to Bag
              </button>
            )}
            <button onClick={() => toggle(product.id)}
              className={`w-9 h-9 border flex items-center justify-center ${wishlisted ? 'border-rose-gold-500 bg-rose-gold-50' : 'border-gray-200'}`}>
              <Heart size={14} className={wishlisted ? 'fill-rose-gold-500 text-rose-gold-500' : ''} />
            </button>
          </div>

          {/* Trust */}
          <div className="space-y-1 border-t border-pink-100 pt-2">
            <div className="flex items-center gap-1.5 text-[10px] text-luxury-gray font-sans">
              <Shield size={11} className="text-rose-gold-400 flex-shrink-0" /> BIS Hallmark — 100% Genuine
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-luxury-gray font-sans">
              <Truck size={11} className="text-rose-gold-400 flex-shrink-0" /> Free delivery on ₹1299+
            </div>
          </div>
        </div>
      </div>

      {/* Desktop layout */}
      <div className="hidden sm:grid lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Image Gallery */}
        <div>
          <div className="relative bg-cream overflow-hidden mb-3 group">
            <Zoom>
              <img
                src={images[selectedImage]?.url}
                alt={product.name}
                className="w-full object-contain max-h-[55vh] sm:max-h-[70vh]"
              />
            </Zoom>
            {discount > 0 && <span className="absolute top-4 left-4 badge-sale z-10">{discount}% Off</span>}
            {product.is_new_arrival && <span className="absolute top-4 right-4 badge-new z-10">New</span>}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 bg-white/80 px-2 py-1 text-[10px] font-sans text-luxury-gray pointer-events-none">
              <ZoomIn size={10} />
              Click to zoom
            </div>
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-rose-gold-500' : 'border-transparent'}`}>
                  <img src={img.url} alt="" className="w-full h-auto object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {product.category_name && (
            <p className="section-subtitle mb-2 text-sm">{product.category_name}</p>
          )}
          <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl text-luxury-black mb-2 sm:mb-4 leading-tight">{product.name}</h1>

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
                  return (
                    <button key={v.id} onClick={() => setSelectedVariant(selectedVariant?.id === v.id ? null : v)}
                      className={`px-4 py-2 text-xs font-sans border transition-colors
                        ${isFreeSize ? 'border-rose-gold-300 bg-rose-gold-50 text-rose-gold-600 italic' : ''}
                        ${selectedVariant?.id === v.id ? 'border-rose-gold-500 bg-rose-gold-50 text-rose-gold-600' : !isFreeSize ? 'border-gray-200 hover:border-rose-gold-300' : ''}
                        ${v.stock_quantity === 0 ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                      disabled={v.stock_quantity === 0}>
                      {isFreeSize ? '✦ Free Size' : v.size}
                    </button>
                  );
                })}
              </div>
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
            <p className="text-xs text-luxury-gray font-sans">
              {isOutOfStock ? <span className="text-red-400">Out of Stock</span> : `${product.stock_quantity} available`}
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3 mb-4 sm:mb-6">
            {isOutOfStock ? (
              <div className="flex-1 space-y-3">
                <p className="text-sm text-red-400 font-sans uppercase tracking-wider">Out of Stock</p>
                {!showNotifyForm ? (
                  <button
                    onClick={() => setShowNotifyForm(true)}
                    className="w-full border border-rose-gold-500 text-rose-gold-500 py-4 flex items-center justify-center gap-2 font-sans text-sm uppercase tracking-widest hover:bg-rose-gold-50 transition-colors"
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
                onClick={() => addItem(product.id, selectedVariant?.id, quantity)}
                className="flex-1 btn-primary py-4 flex items-center justify-center gap-2"
              >
                <ShoppingBag size={16} />
                Add to Bag
              </button>
            )}
            <button onClick={() => toggle(product.id)}
              className={`w-14 h-14 border flex items-center justify-center transition-colors ${wishlisted ? 'border-rose-gold-500 bg-rose-gold-50' : 'border-gray-200 hover:border-rose-gold-300'}`}>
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
      </div>{/* end desktop grid */}

      {/* Tabs */}
      <div className="mt-6 sm:mt-16 border-t border-pink-100 pt-4 sm:pt-10">
        <div className="flex gap-5 sm:gap-8 border-b border-pink-100 mb-5 sm:mb-8">
          {['description', 'details', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 text-[10px] sm:text-xs font-sans uppercase tracking-[0.2em] border-b-2 transition-colors ${activeTab === tab ? 'border-rose-gold-500 text-rose-gold-500' : 'border-transparent text-luxury-gray hover:text-luxury-black'}`}>
              {tab === 'reviews' ? `Reviews (${product.review_count})` : tab}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none font-sans text-sm text-luxury-gray leading-relaxed" id="description">
            {product.description || product.short_description || 'No description available.'}
          </div>
        )}

        {activeTab === 'details' && (
          <div className="grid sm:grid-cols-2 gap-4 text-sm font-sans">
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
    </div>
    </>
  );
}
