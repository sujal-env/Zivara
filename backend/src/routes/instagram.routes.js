const express = require('express');
const router = express.Router();

let cache = { posts: null, fetchedAt: 0 };
const CACHE_TTL = 10 * 60 * 1000;

router.get('/posts', async (req, res) => {
  const feedUrl = process.env.BEHOLD_FEED_URL;

  if (!feedUrl) {
    return res.json({ data: [], configured: false });
  }

  if (cache.posts && Date.now() - cache.fetchedAt < CACHE_TTL) {
    return res.json({ data: cache.posts, configured: true });
  }

  try {
    const response = await fetch(feedUrl);
    const json = await response.json();

    const posts = (json.posts || [])
      .slice(0, 6)
      .map(p => {
        const rawUrl = p.mediaType === 'VIDEO'
          ? (p.thumbnailUrl || p.sizes?.medium?.mediaUrl)
          : (p.sizes?.medium?.mediaUrl || p.mediaUrl);
        return {
          id: p.id,
          permalink: p.permalink,
          url: rawUrl ? `/api/instagram/proxy-image?url=${encodeURIComponent(rawUrl)}` : null,
          caption: p.prunedCaption || p.caption || '',
          isReel: p.isReel || false,
        };
      })
      .filter(p => p.url);

    cache = { posts, fetchedAt: Date.now() };
    res.json({ data: posts, configured: true });
  } catch {
    res.status(500).json({ error: 'Failed to fetch Instagram posts' });
  }
});

// Proxy Instagram CDN images to avoid CORS blocks
router.get('/proxy-image', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).end();

  try {
    const response = await fetch(decodeURIComponent(url), {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!response.ok) return res.status(response.status).end();

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch {
    res.status(500).end();
  }
});

module.exports = router;
