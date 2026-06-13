const router = require('express').Router();
const ctrl = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { upload, csvUpload } = require('../middleware/upload.middleware');

router.use(authenticate, requireAdmin);

// Analytics
router.get('/analytics/overview', ctrl.getAnalyticsOverview);
router.get('/analytics/sales', ctrl.getSalesChart);
router.get('/analytics/top-products', ctrl.getTopProducts);
router.get('/analytics/orders-by-status', ctrl.getOrdersByStatus);
router.get('/analytics/revenue-by-category', ctrl.getRevenueByCategory);
router.get('/analytics/inventory-health', ctrl.getInventoryHealth);

// Products
router.get('/products', ctrl.adminListProducts);
router.get('/products/:productId', ctrl.adminGetProduct);
router.post('/products', ctrl.adminCreateProduct);
router.put('/products/:productId', ctrl.adminUpdateProduct);
router.delete('/products/:productId', ctrl.adminDeleteProduct);
router.post('/products/:productId/images', upload.array('images', 10), ctrl.uploadProductImages);
router.post('/products/:productId/variants', ctrl.saveProductVariants);
router.post('/products/bulk-import', csvUpload.single('file'), ctrl.bulkImportProducts);

// Orders
router.get('/orders', ctrl.adminListOrders);
router.get('/orders/:orderId/items', ctrl.adminGetOrderItems);
router.patch('/orders/:orderId/status', ctrl.adminUpdateOrderStatus);

// Customers
router.get('/customers', ctrl.adminListCustomers);

// Coupons
router.get('/coupons', ctrl.adminListCoupons);
router.post('/coupons', ctrl.adminCreateCoupon);
router.delete('/coupons/:couponId', ctrl.adminDeleteCoupon);

// Categories
router.get('/categories', ctrl.adminListCategories);
router.post('/categories', ctrl.adminCreateCategory);
router.put('/categories/:categoryId', ctrl.adminUpdateCategory);
router.delete('/categories/:categoryId', ctrl.adminDeleteCategory);

// Banners
router.get('/banners', ctrl.adminListBanners);
router.post('/banners', ctrl.adminSaveBanner);

module.exports = router;
