import { store } from './dataStore.js';

let activeTab = 'products';
let currentProducts = [];
let currentOrders = [];
let editingProductId = null;
let editingSlideId = null;

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initAdminEvents();
});

function checkAuth() {
  const isAuth = store.isAdminAuthenticated();
  const loginModal = document.getElementById('admin-login-modal');
  const mainContent = document.getElementById('admin-main-content');

  if (!isAuth) {
    loginModal.classList.remove('hidden');
    mainContent.classList.add('hidden');
  } else {
    loginModal.classList.add('hidden');
    mainContent.classList.remove('hidden');
    loadAdminDashboard();
  }
}

function initAdminEvents() {
  // Login Form
  document.getElementById('admin-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const pass = e.target.admin_password.value;
    if (store.loginAdmin(pass)) {
      checkAuth();
    } else {
      alert("Mot de passe incorrect. (Indice démo : chic2026)");
    }
  });

  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    store.logoutAdmin();
    checkAuth();
  });

  // Switch Tabs
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab-btn').forEach(b => {
        b.classList.remove('bg-brand-rose', 'text-white');
        b.classList.add('text-brand-dark/70', 'hover:bg-brand-lightRose/40');
      });
      btn.classList.add('bg-brand-rose', 'text-white');
      btn.classList.remove('text-brand-dark/70', 'hover:bg-brand-lightRose/40');

      activeTab = btn.getAttribute('data-tab');
      renderCurrentTab();
    });
  });

  // Boutons d'ajout selon l'onglet
  document.getElementById('btn-add-product')?.addEventListener('click', () => {
    openProductFormModal(null);
  });
  document.getElementById('btn-add-slide')?.addEventListener('click', () => {
    openSlideFormModal(null);
  });
  document.getElementById('btn-add-coupon')?.addEventListener('click', () => {
    openCouponFormModal(null);
  });

  // Modal Slide Events
  document.getElementById('btn-close-slide-form')?.addEventListener('click', closeSlideFormModal);
  document.getElementById('admin-slide-form')?.addEventListener('submit', handleSaveSlide);

  // Modal Coupon Events
  document.getElementById('btn-close-coupon-form')?.addEventListener('click', closeCouponFormModal);
  document.getElementById('admin-coupon-form')?.addEventListener('submit', handleSaveCoupon);

  // Reset Demo Data
  document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
    if (confirm("Réinitialiser toutes les données de démo par défaut ?")) {
      store.resetDemoData();
    }
  });

  // Modal Product Form Events
  document.getElementById('btn-close-product-form')?.addEventListener('click', closeProductFormModal);
  document.getElementById('admin-product-form')?.addEventListener('submit', handleSaveProduct);
  document.getElementById('btn-add-variant-row')?.addEventListener('click', addVariantRow);
}

function loadAdminDashboard() {
  currentProducts = store.getProducts();
  currentOrders = store.getOrders();

  // Metrics
  const totalSales = currentOrders.reduce((sum, o) => sum + (o.payment_status === 'paid' ? o.total_amount : 0), 0);
  const totalOrdersCount = currentOrders.length;
  const totalProductsCount = currentProducts.length;

  document.getElementById('metric-sales').textContent = `${totalSales.toLocaleString('fr-FR')} FCFA`;
  document.getElementById('metric-orders').textContent = totalOrdersCount;
  document.getElementById('metric-products').textContent = totalProductsCount;

  renderCurrentTab();
}

function renderCurrentTab() {
  const productsView = document.getElementById('admin-products-view');
  const ordersView = document.getElementById('admin-orders-view');
  const heroView = document.getElementById('admin-hero-view');
  const couponsView = document.getElementById('admin-coupons-view');

  const btnAddProd = document.getElementById('btn-add-product');
  const btnAddSlide = document.getElementById('btn-add-slide');
  const btnAddCoupon = document.getElementById('btn-add-coupon');

  // Cacher toutes les vues d'abord
  productsView?.classList.add('hidden');
  ordersView?.classList.add('hidden');
  heroView?.classList.add('hidden');
  couponsView?.classList.add('hidden');

  btnAddProd?.classList.add('hidden');
  btnAddSlide?.classList.add('hidden');
  btnAddCoupon?.classList.add('hidden');

  if (activeTab === 'products') {
    productsView?.classList.remove('hidden');
    btnAddProd?.classList.remove('hidden');
    renderAdminProductsTable();
  } else if (activeTab === 'orders') {
    ordersView?.classList.remove('hidden');
    renderAdminOrdersTable();
  } else if (activeTab === 'hero') {
    heroView?.classList.remove('hidden');
    btnAddSlide?.classList.remove('hidden');
    renderAdminHeroTable();
  } else if (activeTab === 'coupons') {
    couponsView?.classList.remove('hidden');
    btnAddCoupon?.classList.remove('hidden');
    renderAdminCouponsTable();
  }
}

// Tableau des Produits
function renderAdminProductsTable() {
  const tbody = document.getElementById('admin-products-tbody');
  currentProducts = store.getProducts();

  tbody.innerHTML = currentProducts.map(p => {
    const totalStock = p.variants.reduce((sum, v) => sum + v.stock_quantity, 0);
    const variantsCount = p.variants.length;

    return `
      <tr class="border-b border-brand-lightRose/60 hover:bg-brand-lightRose/10 transition-colors">
        <td class="p-4 flex items-center gap-3">
          <img src="${p.images[0]}" alt="${p.title}" class="w-12 h-12 object-cover rounded-xl bg-gray-100 border border-brand-lightRose">
          <div>
            <div class="font-serif font-bold text-xs text-brand-dark">${p.title}</div>
            <div class="text-[11px] text-brand-dark/40 capitalize">${p.gender} • ${variantsCount} variante(s)</div>
          </div>
        </td>
        <td class="p-4 text-xs font-semibold text-brand-dark">
          ${(p.promo_price || p.base_price).toLocaleString('fr-FR')} FCFA
        </td>
        <td class="p-4">
          ${totalStock === 0 ? `
            <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-600">Rupture totale</span>
          ` : totalStock <= 3 ? `
            <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">Stock faible (${totalStock})</span>
          ` : `
            <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">${totalStock} pièces</span>
          `}
        </td>
        <td class="p-4 text-right space-x-2">
          <button class="edit-prod-btn px-3 py-1.5 rounded-lg bg-brand-lightRose text-brand-dark font-medium text-xs hover:bg-brand-rose hover:text-white transition-colors" data-id="${p.id}">
            Modifier
          </button>
          <button class="del-prod-btn px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium text-xs hover:bg-red-600 hover:text-white transition-colors" data-id="${p.id}">
            Supprimer
          </button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.edit-prod-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openProductFormModal(btn.getAttribute('data-id'));
    });
  });

  tbody.querySelectorAll('.del-prod-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm("Confirmer la suppression de ce produit ?")) {
        store.deleteProduct(id);
        loadAdminDashboard();
      }
    });
  });
}

// Tableau des Commandes
function renderAdminOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  currentOrders = store.getOrders();

  tbody.innerHTML = currentOrders.map(o => {
    let methodBadge = '';
    if (o.payment_method === 'fapshi_mtn') {
      methodBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow-100 text-yellow-800">Fapshi (MTN)</span>`;
    } else if (o.payment_method === 'saspay_orange') {
      methodBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">SasPay (Orange)</span>`;
    } else {
      methodBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Cash Livraison</span>`;
    }

    return `
      <tr class="border-b border-brand-lightRose/60 hover:bg-brand-lightRose/10 transition-colors">
        <td class="p-4 font-bold text-xs text-brand-dark font-mono">${o.order_number}</td>
        <td class="p-4">
          <div class="text-xs font-bold text-brand-dark">${o.customer_name}</div>
          <div class="text-[11px] text-brand-dark/50">${o.customer_phone} • ${o.delivery_city}</div>
        </td>
        <td class="p-4">
          <div class="text-xs font-bold text-brand-rose">${o.total_amount.toLocaleString('fr-FR')} FCFA</div>
          <div class="mt-1">${methodBadge}</div>
        </td>
        <td class="p-4">
          <select class="order-status-select text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-brand-lightRose focus:outline-none" data-id="${o.id}">
            <option value="en_attente" ${o.order_status === 'en_attente' ? 'selected' : ''}>En attente</option>
            <option value="confirmee" ${o.order_status === 'confirmee' ? 'selected' : ''}>Confirmée</option>
            <option value="en_livraison" ${o.order_status === 'en_livraison' ? 'selected' : ''}>En livraison</option>
            <option value="livree" ${o.order_status === 'livree' ? 'selected' : ''}>Livrée</option>
            <option value="annulee" ${o.order_status === 'annulee' ? 'selected' : ''}>Annulée</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.order-status-select').forEach(select => {
    select.addEventListener('change', (e) => {
      const orderId = select.getAttribute('data-id');
      const newStatus = e.target.value;
      store.updateOrderStatus(orderId, newStatus);
      showToast(`Statut commande mis à jour : ${newStatus}`);
    });
  });
}

// Modal Formulaire Produit
function openProductFormModal(productId) {
  editingProductId = productId;
  const modal = document.getElementById('admin-product-modal');
  const titleEl = document.getElementById('form-modal-title');
  const form = document.getElementById('admin-product-form');
  const variantsContainer = document.getElementById('variants-rows-container');

  variantsContainer.innerHTML = '';

  if (productId) {
    titleEl.textContent = "Modifier l'article";
    const prod = store.getProductById(productId);
    form.title.value = prod.title;
    form.category_id.value = prod.category_id;
    form.gender.value = prod.gender;
    form.base_price.value = prod.base_price;
    form.promo_price.value = prod.promo_price || '';
    form.description.value = prod.description;
    form.image_url.value = prod.images[0] || '';

    // Variantes
    prod.variants.forEach(v => addVariantRow(v));
  } else {
    titleEl.textContent = "Ajouter une nouvelle création";
    form.reset();
    // 2 lignes de variantes par défaut
    addVariantRow({ variant_name: 'Standard', final_price: 25000, stock_quantity: 5 });
  }

  modal.classList.remove('hidden');
}

function closeProductFormModal() {
  document.getElementById('admin-product-modal').classList.add('hidden');
  editingProductId = null;
}

function addVariantRow(data = {}) {
  const container = document.getElementById('variants-rows-container');
  const row = document.createElement('div');
  row.className = 'variant-row grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-brand-lightRose/20 border border-brand-lightRose/60';
  
  row.innerHTML = `
    <div class="col-span-5">
      <input type="text" placeholder="Déclinaison (ex: 50ml, 20 pouces, T42)" value="${data.variant_name || ''}" class="v-name w-full text-xs px-2.5 py-1.5 rounded-lg border border-brand-lightRose">
    </div>
    <div class="col-span-3">
      <input type="number" placeholder="Prix (FCFA)" value="${data.final_price || ''}" class="v-price w-full text-xs px-2.5 py-1.5 rounded-lg border border-brand-lightRose">
    </div>
    <div class="col-span-3">
      <input type="number" placeholder="Stock" value="${data.stock_quantity !== undefined ? data.stock_quantity : 5}" class="v-stock w-full text-xs px-2.5 py-1.5 rounded-lg border border-brand-lightRose">
    </div>
    <div class="col-span-1 text-center">
      <button type="button" class="del-variant-btn text-red-500 hover:text-red-700 text-xs">
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>
  `;

  row.querySelector('.del-variant-btn').addEventListener('click', () => {
    row.remove();
  });

  container.appendChild(row);
}

function handleSaveProduct(e) {
  e.preventDefault();
  const form = e.target;

  // Récupérer les variantes
  const variantRows = document.querySelectorAll('.variant-row');
  const variants = [];
  variantRows.forEach((row, idx) => {
    const name = row.querySelector('.v-name').value.trim();
    const price = parseFloat(row.querySelector('.v-price').value) || 0;
    const stock = parseInt(row.querySelector('.v-stock').value) || 0;
    if (name) {
      variants.push({
        id: 'var-' + Date.now() + '-' + idx,
        variant_name: name,
        final_price: price,
        stock_quantity: stock,
        attributes: {}
      });
    }
  });

  if (variants.length === 0) {
    alert("Veuillez renseigner au moins une déclinaison (ex: 50ml ou Taille Standard).");
    return;
  }

  const productData = {
    id: editingProductId,
    title: form.title.value.trim(),
    category_id: form.category_id.value,
    gender: form.gender.value,
    base_price: parseFloat(form.base_price.value) || variants[0].final_price,
    promo_price: form.promo_price.value ? parseFloat(form.promo_price.value) : null,
    description: form.description.value.trim(),
    images: [
      form.image_url.value.trim() || 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80'
    ],
    variants: variants,
    rating: 5.0,
    review_count: 1
  };

  store.saveProduct(productData);
  closeProductFormModal();
  loadAdminDashboard();
  showToast("Produit sauvegardé avec succès !");
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'fixed bottom-5 right-5 z-50 bg-brand-dark text-white px-4 py-2.5 rounded-xl shadow-xl text-xs flex items-center gap-2 border border-brand-gold';
  t.innerHTML = `<i class="fa-solid fa-check text-brand-gold"></i><span>${msg}</span>`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ==========================================
// GESTION DU CARROUSEL HERO
// ==========================================
function renderAdminHeroTable() {
  const tbody = document.getElementById('admin-hero-tbody');
  const slides = store.getHeroSlides();

  if (slides.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-xs text-brand-dark/50">Aucune slide configurée. Cliquez sur "Nouvelle Slide" pour en ajouter une.</td></tr>`;
    return;
  }

  tbody.innerHTML = slides.map(s => {
    return `
      <tr class="border-b border-brand-lightRose/60 hover:bg-brand-lightRose/10 transition-colors">
        <td class="p-4 flex items-center gap-3">
          <img src="${s.image}" alt="${s.title}" class="w-14 h-14 object-cover rounded-xl bg-gray-100 border border-brand-lightRose shadow-sm">
          <div>
            <div class="font-serif font-bold text-xs text-brand-dark">${s.title}</div>
            <div class="text-[11px] text-brand-dark/50 max-w-xs truncate">${s.subtitle || ''}</div>
          </div>
        </td>
        <td class="p-4">
          <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold ${s.badgeColor || 'bg-brand-rose text-white'}">
            ${s.badge}
          </span>
          <div class="text-[10px] text-brand-dark/40 mt-1">${s.isActive !== false ? '<span class="text-emerald-600 font-semibold"><i class="fa-solid fa-circle text-[8px] mr-1"></i>Active</span>' : '<span class="text-gray-400 font-semibold"><i class="fa-solid fa-circle text-[8px] mr-1"></i>Inactive</span>'}</div>
        </td>
        <td class="p-4">
          <div class="text-xs font-bold text-brand-rose">${s.priceTag || 'Prix sur demande'}</div>
          ${s.oldPrice ? `<div class="text-[10px] text-brand-dark/40 line-through">${s.oldPrice}</div>` : ''}
        </td>
        <td class="p-4 text-right space-x-2">
          <button class="edit-slide-btn px-3 py-1.5 rounded-lg bg-brand-lightRose text-brand-dark font-medium text-xs hover:bg-brand-rose hover:text-white transition-colors" data-id="${s.id}">
            Modifier
          </button>
          <button class="del-slide-btn px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium text-xs hover:bg-red-600 hover:text-white transition-colors" data-id="${s.id}">
            Supprimer
          </button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.edit-slide-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openSlideFormModal(btn.getAttribute('data-id'));
    });
  });

  tbody.querySelectorAll('.del-slide-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      if (confirm("Confirmer la suppression de cette slide du carrousel ?")) {
        store.deleteHeroSlide(id);
        renderAdminHeroTable();
        showToast("Slide supprimée avec succès !");
      }
    });
  });
}

function openSlideFormModal(slideId) {
  editingSlideId = slideId;
  const modal = document.getElementById('admin-slide-modal');
  const titleEl = document.getElementById('slide-modal-title');
  const form = document.getElementById('admin-slide-form');
  const productSelect = document.getElementById('slide-product-select');

  // Remplir le sélecteur de produits liés
  const products = store.getProducts();
  productSelect.innerHTML = `<option value="">-- Aucun produit direct --</option>` + products.map(p => `
    <option value="${p.id}">${p.title} (${p.category_id.replace('cat-', '')})</option>
  `).join('');

  if (slideId) {
    titleEl.textContent = "Modifier la Slide";
    const slides = store.getHeroSlides();
    const slide = slides.find(s => s.id === slideId);
    if (slide) {
      form.title.value = slide.title || '';
      form.subtitle.value = slide.subtitle || '';
      form.badge.value = slide.badge || '';
      form.badgeColor.value = slide.badgeColor || 'bg-brand-rose text-white';
      form.priceTag.value = slide.priceTag || '';
      form.oldPrice.value = slide.oldPrice || '';
      form.image.value = slide.image || '';
      form.buttonText.value = slide.buttonText || '';
      form.productId.value = slide.productId || '';
      form.promoText.value = slide.promoText || '';
      form.isActive.checked = slide.isActive !== false;
    }
  } else {
    titleEl.textContent = "Nouvelle Slide Carrousel";
    form.reset();
    form.badgeColor.value = 'bg-brand-rose text-white';
    form.buttonText.value = 'Découvrir la Fragrance';
    form.isActive.checked = true;
  }

  modal.classList.remove('hidden');
}

function closeSlideFormModal() {
  document.getElementById('admin-slide-modal').classList.add('hidden');
  editingSlideId = null;
}

function handleSaveSlide(e) {
  e.preventDefault();
  const form = e.target;

  const slideData = {
    id: editingSlideId,
    title: form.title.value.trim(),
    subtitle: form.subtitle.value.trim(),
    badge: form.badge.value.trim(),
    badgeColor: form.badgeColor.value,
    priceTag: form.priceTag.value.trim(),
    oldPrice: form.oldPrice.value.trim(),
    image: form.image.value.trim(),
    buttonText: form.buttonText.value.trim() || 'Explorer la Collection',
    productId: form.productId.value || null,
    promoText: form.promoText.value.trim(),
    isActive: form.isActive.checked
  };

  store.saveHeroSlide(slideData);
  closeSlideFormModal();
  renderAdminHeroTable();
  showToast("Slide du carrousel enregistrée avec succès !");
}

// ==========================================
// GESTION DES CODES PROMO RÉELS
// ==========================================
function renderAdminCouponsTable() {
  const tbody = document.getElementById('admin-coupons-tbody');
  const coupons = store.getCoupons();

  if (coupons.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-xs text-brand-dark/50">Aucun code promo créé. Cliquez sur "Nouveau Code Promo" pour en créer un.</td></tr>`;
    return;
  }

  tbody.innerHTML = coupons.map(c => {
    const valueDisplay = c.discount_type === 'percentage' 
      ? `<span class="font-bold text-brand-rose">-${c.discount_value}%</span>`
      : `<span class="font-bold text-brand-rose">-${c.discount_value.toLocaleString('fr-FR')} FCFA</span>`;

    const statusBadge = c.is_active 
      ? `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">Actif</span>`
      : `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500">Inactif</span>`;

    return `
      <tr class="border-b border-brand-lightRose/60 hover:bg-brand-lightRose/10 transition-colors">
        <td class="p-4">
          <span class="font-mono font-bold text-xs px-2.5 py-1 rounded-md bg-brand-lightRose/40 text-brand-dark border border-brand-lightRose">${c.code}</span>
        </td>
        <td class="p-4 text-xs font-semibold">
          ${valueDisplay}
          <div class="text-[10px] text-brand-dark/40 capitalize">${c.discount_type === 'percentage' ? 'Pourcentage' : 'Montant fixe'}</div>
        </td>
        <td class="p-4 text-xs text-brand-dark/70">
          ${(c.min_order_amount || 0) > 0 ? `${(c.min_order_amount).toLocaleString('fr-FR')} FCFA` : 'Sans minimum'}
        </td>
        <td class="p-4">
          <button class="toggle-coupon-btn cursor-pointer" data-code="${c.code}" title="Cliquer pour changer le statut">
            ${statusBadge}
          </button>
        </td>
        <td class="p-4 text-right">
          <button class="del-coupon-btn px-3 py-1.5 rounded-lg bg-red-50 text-red-600 font-medium text-xs hover:bg-red-600 hover:text-white transition-colors" data-code="${c.code}">
            Supprimer
          </button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.toggle-coupon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      const coupon = store.getCoupons().find(c => c.code === code);
      if (coupon) {
        coupon.is_active = !coupon.is_active;
        store.saveCoupon(coupon);
        renderAdminCouponsTable();
        showToast(`Code promo ${code} ${coupon.is_active ? 'activé' : 'désactivé'}`);
      }
    });
  });

  tbody.querySelectorAll('.del-coupon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      if (confirm(`Confirmer la suppression du code promo "${code}" ?`)) {
        store.deleteCoupon(code);
        renderAdminCouponsTable();
        showToast("Code promo supprimé !");
      }
    });
  });
}

function openCouponFormModal() {
  const modal = document.getElementById('admin-coupon-modal');
  const form = document.getElementById('admin-coupon-form');
  form.reset();
  form.is_active.checked = true;
  modal.classList.remove('hidden');
}

function closeCouponFormModal() {
  document.getElementById('admin-coupon-modal').classList.add('hidden');
}

function handleSaveCoupon(e) {
  e.preventDefault();
  const form = e.target;

  const code = form.code.value.trim().toUpperCase();
  const discountType = form.discount_type.value;
  const discountValue = parseFloat(form.discount_value.value) || 0;
  const minOrderAmount = parseFloat(form.min_order_amount.value) || 0;
  const isActive = form.is_active.checked;

  if (!code) {
    alert("Veuillez renseigner un code promo.");
    return;
  }
  if (discountValue <= 0) {
    alert("La valeur de réduction doit être supérieure à 0.");
    return;
  }
  if (discountType === 'percentage' && discountValue > 100) {
    alert("Un pourcentage ne peut pas dépasser 100%.");
    return;
  }

  const couponData = {
    code,
    discount_type: discountType,
    discount_value: discountValue,
    min_order_amount: minOrderAmount,
    is_active: isActive
  };

  store.saveCoupon(couponData);
  closeCouponFormModal();
  renderAdminCouponsTable();
  showToast(`Code promo ${code} créé avec succès !`);
}

// Importation d'image locale depuis l'appareil (Articles & Slides)
function bindLocalImageUpload(fileInputId, urlInputId) {
  const fileInput = document.getElementById(fileInputId);
  const urlInput = document.getElementById(urlInputId);
  if (!fileInput || !urlInput) return;

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      urlInput.value = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindLocalImageUpload('product-image-file', 'product-image-url');
  bindLocalImageUpload('slide-image-file', 'slide-image-url');
});
