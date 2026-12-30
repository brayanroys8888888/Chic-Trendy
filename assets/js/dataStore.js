import { INITIAL_DATA } from '../../data/initialData.js';

const STORAGE_KEYS = {
  PRODUCTS: 'chic_trendy_products',
  CATEGORIES: 'chic_trendy_categories',
  ORDERS: 'chic_trendy_orders',
  COUPONS: 'chic_trendy_coupons',
  CART: 'chic_trendy_cart',
  WISHLIST: 'chic_trendy_wishlist',
  ADMIN_AUTH: 'chic_trendy_admin_session',
  HERO_SLIDES: 'chic_trendy_hero_slides'
};

class DataStore {
  constructor() {
    this.currentUserId = null;
    this.initStorage();
  }

  getCartKey() {
    return `${STORAGE_KEYS.CART}_${this.currentUserId || 'guest'}`;
  }

  getWishlistKey() {
    return `${STORAGE_KEYS.WISHLIST}_${this.currentUserId || 'guest'}`;
  }

  getUserProfileKey() {
    return `chic_trendy_profile_${this.currentUserId || 'guest'}`;
  }

  getUserProfile() {
    return JSON.parse(localStorage.getItem(this.getUserProfileKey())) || {
      customer_name: '',
      customer_phone: '',
      shipping_address: ''
    };
  }

  saveUserProfile(profile) {
    const current = this.getUserProfile();
    const updated = { ...current, ...profile };
    localStorage.setItem(this.getUserProfileKey(), JSON.stringify(updated));
    return updated;
  }

  setActiveUser(userId) {
    const nextId = userId || null;
    if (this.currentUserId === nextId) return;
    this.currentUserId = nextId;
    window.dispatchEvent(new CustomEvent('cart-updated'));
    window.dispatchEvent(new CustomEvent('wishlist-updated'));
  }

  initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_DATA.products));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_DATA.categories));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_DATA.orders));
    }
    if (!localStorage.getItem(STORAGE_KEYS.COUPONS)) {
      localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(INITIAL_DATA.coupons));
    }
    if (!localStorage.getItem(this.getCartKey())) {
      localStorage.setItem(this.getCartKey(), JSON.stringify([]));
    }
    if (!localStorage.getItem(this.getWishlistKey())) {
      localStorage.setItem(this.getWishlistKey(), JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.HERO_SLIDES)) {
      localStorage.setItem(STORAGE_KEYS.HERO_SLIDES, JSON.stringify(INITIAL_DATA.heroSlides || []));
    }
  }

  getProducts(filters = {}) {
    let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    
    if (filters.category) {
      products = products.filter(p => p.category_id === filters.category);
    }
    if (filters.gender && filters.gender !== 'all') {
      products = products.filter(p => p.gender === filters.gender || p.gender === 'mixte');
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      products = products.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q)
      );
    }
    if (filters.sortBy) {
      if (filters.sortBy === 'price_asc') {
        products.sort((a, b) => (a.promo_price || a.base_price) - (b.promo_price || b.base_price));
      } else if (filters.sortBy === 'price_desc') {
        products.sort((a, b) => (b.promo_price || b.base_price) - (a.promo_price || a.base_price));
      } else if (filters.sortBy === 'popular') {
        products.sort((a, b) => b.rating - a.rating);
      }
    }
    return products;
  }

  getProductById(id) {
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    return products.find(p => p.id === id) || null;
  }

  saveProduct(productData) {
    let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const index = products.findIndex(p => p.id === productData.id);
    if (index >= 0) {
      products[index] = { ...products[index], ...productData, updated_at: new Date().toISOString() };
    } else {
      productData.id = 'prod-' + Date.now();
      productData.created_at = new Date().toISOString();
      products.unshift(productData);
    }
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return productData;
  }

  deleteProduct(id) {
    let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    products = products.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  getCategories() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES)) || [];
  }

  // --- PANIER ---
  getCart() {
    return JSON.parse(localStorage.getItem(this.getCartKey())) || [];
  }

  addToCart(productId, variantId, quantity = 1) {
    const product = this.getProductById(productId);
    if (!product) return null;
    const variant = product.variants.find(v => v.id === variantId) || product.variants[0];
    if (!variant || variant.stock_quantity < 1) {
      throw new Error("Cette option est en rupture de stock.");
    }

    let cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.productId === productId && item.variantId === variant.id);

    if (existingIndex >= 0) {
      const newQty = cart[existingIndex].quantity + quantity;
      if (newQty > variant.stock_quantity) {
        throw new Error(`Quantité maximale atteinte (${variant.stock_quantity} pièces disponibles).`);
      }
      cart[existingIndex].quantity = newQty;
    } else {
      cart.push({
        productId,
        variantId: variant.id,
        title: product.title,
        variantName: variant.variant_name,
        price: variant.final_price,
        image: product.images[0],
        quantity: Math.min(quantity, variant.stock_quantity),
        maxStock: variant.stock_quantity
      });
    }

    localStorage.setItem(this.getCartKey(), JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }));
    return cart;
  }

  updateCartQuantity(productId, variantId, quantity) {
    let cart = this.getCart();
    if (quantity <= 0) {
      cart = cart.filter(item => !(item.productId === productId && item.variantId === variantId));
    } else {
      const item = cart.find(i => i.productId === productId && i.variantId === variantId);
      if (item) {
        item.quantity = Math.min(quantity, item.maxStock);
      }
    }
    localStorage.setItem(this.getCartKey(), JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }));
    return cart;
  }

  clearCart() {
    localStorage.setItem(this.getCartKey(), JSON.stringify([]));
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: [] }));
  }

  // --- WISHLIST (FAVORIS) ---
  getWishlist() {
    return JSON.parse(localStorage.getItem(this.getWishlistKey())) || [];
  }

  getWishlistProducts() {
    const ids = this.getWishlist();
    const allProducts = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    return allProducts.filter(p => ids.includes(p.id));
  }

  toggleWishlist(productId) {
    let wishlist = this.getWishlist();
    const index = wishlist.indexOf(productId);
    if (index >= 0) {
      wishlist.splice(index, 1);
    } else {
      wishlist.push(productId);
    }
    localStorage.setItem(this.getWishlistKey(), JSON.stringify(wishlist));
    window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: wishlist }));
    return wishlist.includes(productId);
  }

  clearWishlist() {
    localStorage.setItem(this.getWishlistKey(), JSON.stringify([]));
    window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: [] }));
  }

  // --- COMMANDES & ADMIN ---
  getOrders() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
  }

  createOrder(orderData) {
    let orders = this.getOrders();
    const orderNumber = 'CT-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    
    const newOrder = {
      id: 'ord-' + Date.now(),
      order_number: orderNumber,
      created_at: new Date().toISOString(),
      order_status: 'en_attente',
      ...orderData
    };

    let products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    orderData.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const variant = prod.variants.find(v => v.id === item.variantId);
        if (variant) {
          variant.stock_quantity = Math.max(0, variant.stock_quantity - item.quantity);
        }
      }
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));

    orders.unshift(newOrder);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    this.clearCart();
    return newOrder;
  }

  updateOrderStatus(orderId, status) {
    let orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.order_status = status;
      order.updated_at = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
    return order;
  }

  isAdminAuthenticated() {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
  }

  loginAdmin(password) {
    if (password === 'chic2026' || password === 'admin') {
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
      return true;
    }
    return false;
  }

  logoutAdmin() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  }

  // --- HERO SLIDES (CARROUSEL ADMIN) ---
  getHeroSlides() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.HERO_SLIDES)) || [];
  }

  saveHeroSlide(slideData) {
    let slides = this.getHeroSlides();
    if (slideData.id) {
      const idx = slides.findIndex(s => s.id === slideData.id);
      if (idx >= 0) slides[idx] = { ...slides[idx], ...slideData };
    } else {
      slideData.id = 'slide-' + Date.now();
      slideData.isActive = slideData.isActive !== undefined ? slideData.isActive : true;
      slides.push(slideData);
    }
    localStorage.setItem(STORAGE_KEYS.HERO_SLIDES, JSON.stringify(slides));
    window.dispatchEvent(new CustomEvent('slides-updated', { detail: slides }));
    return slideData;
  }

  deleteHeroSlide(id) {
    let slides = this.getHeroSlides();
    slides = slides.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.HERO_SLIDES, JSON.stringify(slides));
    window.dispatchEvent(new CustomEvent('slides-updated', { detail: slides }));
  }

  // --- GESTION DES CODES PROMOS / COUPONS ---
  getCoupons() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.COUPONS)) || [];
  }

  saveCoupon(couponData) {
    let coupons = this.getCoupons();
    if (couponData.code) couponData.code = couponData.code.toUpperCase().trim();
    const idx = coupons.findIndex(c => c.code === couponData.code);
    if (idx >= 0) {
      coupons[idx] = { ...coupons[idx], ...couponData };
    } else {
      coupons.push(couponData);
    }
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(coupons));
    return couponData;
  }

  deleteCoupon(code) {
    let coupons = this.getCoupons();
    coupons = coupons.filter(c => c.code !== code);
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(coupons));
  }

  validateCoupon(code, subtotal) {
    const coupons = this.getCoupons();
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase().trim() && c.is_active);
    if (!coupon) {
      return { valid: false, message: "Code promo inexistant ou expiré." };
    }
    if (subtotal < (coupon.min_order_amount || 0)) {
      return { 
        valid: false, 
        message: `Montant minimum requis : ${(coupon.min_order_amount || 0).toLocaleString('fr-FR')} FCFA pour ce code.` 
      };
    }
    const discountAmount = coupon.discount_type === 'percentage' 
      ? Math.round((subtotal * coupon.discount_value) / 100)
      : coupon.discount_value;

    return {
      valid: true,
      coupon,
      discountAmount,
      message: `Code appliqué ! -${coupon.discount_value}${coupon.discount_type === 'percentage' ? '%' : ' FCFA'}`
    };
  }

  resetDemoData() {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_DATA.products));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_DATA.categories));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_DATA.orders));
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(INITIAL_DATA.coupons));
    localStorage.setItem(this.getCartKey(), JSON.stringify([]));
    localStorage.setItem(this.getWishlistKey(), JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.HERO_SLIDES, JSON.stringify(INITIAL_DATA.heroSlides || []));
    window.location.reload();
  }
}

export const store = new DataStore();
