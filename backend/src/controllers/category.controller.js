const { query } = require('../config/database');
const { cache } = require('../config/redis');

const getCategories = async (req, res) => {
  const cacheKey = 'categories:all';
  const cached = await cache.get(cacheKey);
  if (cached) return res.json({ success: true, data: cached });

  const { rows } = await query(
    `SELECT id, name, slug, description, parent_id, image_url, position,
            (SELECT COUNT(*) FROM products WHERE category_id = categories.id AND is_active = true) as product_count
     FROM categories WHERE is_active = true ORDER BY position ASC`
  );

  // Build tree
  const map = {};
  rows.forEach(cat => { map[cat.id] = { ...cat, children: [] }; });
  const tree = [];
  rows.forEach(cat => {
    if (cat.parent_id && map[cat.parent_id]) map[cat.parent_id].children.push(map[cat.id]);
    else tree.push(map[cat.id]);
  });

  await cache.set(cacheKey, tree, 900);
  res.json({ success: true, data: tree });
};

module.exports = { getCategories };
