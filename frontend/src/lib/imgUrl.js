// Transforms a Cloudinary URL to serve the right size, format (WebP/AVIF), and quality.
// Also handles Unsplash URLs with width/quality params.
// Non-Cloudinary, non-Unsplash URLs are returned as-is.

const CLOUDINARY_RE = /res\.cloudinary\.com\/([^/]+)\/image\/upload\/([^/]*\/)?(.+)/;

export function imgUrl(src, { w = 800, h, q = 'auto', crop = 'limit' } = {}) {
  if (!src) return src;

  // Cloudinary — inject transformation
  const match = src.match(CLOUDINARY_RE);
  if (match) {
    const [, cloud, , rest] = match;
    const transforms = [`w_${w}`, `q_${q}`, 'f_webp', `c_${crop}`];
    if (h) transforms.push(`h_${h}`);
    return `https://res.cloudinary.com/${cloud}/image/upload/${transforms.join(',')}/${rest}`;
  }

  // Unsplash — replace w/q params
  if (src.includes('unsplash.com')) {
    const url = new URL(src);
    url.searchParams.set('w', w);
    url.searchParams.set('q', Math.min(q === 'auto' ? 75 : q, 80));
    url.searchParams.set('fm', 'webp');
    url.searchParams.set('auto', 'format');
    return url.toString();
  }

  return src;
}
