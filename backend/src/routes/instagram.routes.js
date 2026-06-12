const express = require('express');
const router = express.Router();

let cache = { posts: null, fetchedAt: 0 };
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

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
      .map(p => ({
        id: p.id,
        permalink: p.permalink,
        // For videos/reels use thumbnailUrl, for images use sizes.medium
        url: p.mediaType === 'VIDEO'
          ? (p.thumbnailUrl || p.sizes?.medium?.mediaUrl)
          : (p.sizes?.medium?.mediaUrl || p.mediaUrl),
        caption: p.prunedCaption || p.caption || '',
        isReel: p.isReel || false,
      }));

    cache = { posts, fetchedAt: Date.now() };
    res.json({ data: posts, configured: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch Instagram posts' });
  }
});

module.exports = router;
