import { store } from './dataStore.js';
import { PaymentGatewayService } from './paymentService.js';
import { SupabaseService } from './supabaseService.js';

let currentFilters = {
  category: null,
  gender: 'all',
  search: '',
  sortBy: 'featured'
};

let activeProductForModal = null;
let selectedVariantForModal = null;

let currentHeroSlide = 0;
let heroInterval = null;

// Initialisation globale
document.addEventListener('DOMContentLoaded', () => {
  initHeroCarousel();
  renderCategoriesNav();
  renderProducts();
  updateCartBadge();
  updateWishlistBadge();
  initEventListeners();
  initChristmasSnow();
  initAuthModal();
});

function initChristmasSnow() {
  const container = document.getElementById('snow-container');
  if (!container) return;

  const symbols = ['❄', '✦', '•', '❅'];
  const count = 26;

  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = symbols[i % symbols.length];
    flake.style.position = 'fixed';
    flake.style.top = '-24px';
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.fontSize = `${Math.random() * 10 + 10}px`;
    flake.style.color = 'rgba(255, 255, 255, 0.85)';
    flake.style.pointerEvents = 'none';
    flake.style.zIndex = '50';
    flake.style.animationDuration = `${Math.random() * 8 + 7}s`;
    flake.style.animationDelay = `${Math.random() * 6}s`;
    container.appendChild(flake);
  }
}

let activeHeroSlidesCount = 0;

function initHeroCarousel() {
  const container = document.getElementById('hero-slides-wrapper');
  const dotsContainer = document.getElementById('hero-carousel-dots');
  if (!container) return;

  const slidesData = (store.getHeroSlides() || []).filter(s => s.isActive !== false);
  const heroSlides = slidesData.length > 0 ? slidesData : [
    {
      badge: "Offre Spéciale 2026",
      badgeColor: "bg-brand-rose text-white",
      title: "Chic & Trendy Haute Sélection",
      subtitle: "Parfums, Perruques, Mode & Accessoires de Prestige",
      promoText: "Découvrez notre sélection exclusive pour hommes et femmes",
      image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80",
      buttonText: "Explorer le Catalogue",
      productId: "prod-parfum-1",
      priceTag: "Meilleur Prix",
      oldPrice: null
    }
  ];

  activeHeroSlidesCount = heroSlides.length;

  container.innerHTML = heroSlides.map((slide, index) => `
    <div class="hero-slide absolute inset-0 transition-opacity duration-700 ease-in-out ${index === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}" data-slide="${index}">
      <img src="${slide.image}" alt="${slide.title}" class="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000">
      <div class="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/75 to-transparent"></div>
      
      <div class="absolute inset-0 flex items-center">
        <div class="max-w-7xl mx-auto px-5 sm:px-16 xl:px-8 w-full">
          <div class="max-w-xl text-white space-y-3 sm:space-y-4">
            <span class="inline-block px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest ${slide.badgeColor || 'bg-brand-rose text-white'} shadow-md">
              ${slide.badge}
            </span>
            <h1 class="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight drop-shadow-md">
              ${slide.title}
            </h1>
            <p class="text-xs sm:text-sm lg:text-base text-white/90 font-medium">
              ${slide.subtitle}
            </p>
            <p class="text-[11px] sm:text-xs lg:text-sm text-white/70 line-clamp-2">
              ${slide.promoText}
            </p>
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <div class="bg-white/15 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-white/20">
                <span class="text-[9px] sm:text-[10px] uppercase tracking-wider text-white/70 block">Offre Privilège</span>
                <div class="flex items-baseline gap-2">
                  <span class="font-serif text-lg sm:text-xl font-bold text-brand-gold"></span>
                  ${slide.oldPrice ? `<span class="text-[10px] sm:text-xs line-through text-white/50">${slide.oldPrice}</span>` : ''}
                </div>
              </div>
              <button class="hero-slide-btn px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl bg-brand-rose text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-brand-dark btn-chic-glow transition-all flex items-center gap-2" data-prod="${slide.productId || ''}">
                <span>${slide.buttonText || 'Découvrir'}</span>
                <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  if (dotsContainer) {
    dotsContainer.innerHTML = heroSlides.map((_, i) => `
      <button class="hero-dot w-2.5 h-2.5 rounded-full transition-all ${i === 0 ? 'w-8 bg-brand-gold' : 'bg-white/50 hover:bg-white'}" data-slide="${i}"></button>
    `).join('');

    dotsContainer.querySelectorAll('.hero-dot').forEach(btn => {
      btn.addEventListener('click', () => {
        goToHeroSlide(parseInt(btn.getAttribute('data-slide')));
        resetHeroAutoplay();
      });
    });
  }

  container.querySelectorAll('.hero-slide-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pId = btn.getAttribute('data-prod');
      if (pId) openProductModal(pId);
      else {
        document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  window.addEventListener('slides-updated', () => {
    initHeroCarousel();
  });

  document.getElementById('hero-prev-btn')?.addEventListener('click', () => {
    if (activeHeroSlidesCount < 2) return;
    goToHeroSlide((currentHeroSlide - 1 + activeHeroSlidesCount) % activeHeroSlidesCount);
    resetHeroAutoplay();
  });

  document.getElementById('hero-next-btn')?.addEventListener('click', () => {
    if (activeHeroSlidesCount < 2) return;
    goToHeroSlide((currentHeroSlide + 1) % activeHeroSlidesCount);
    resetHeroAutoplay();
  });

  startHeroAutoplay();
}

function goToHeroSlide(index) {
  currentHeroSlide = index;
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');

  slides.forEach((slide, i) => {
    if (i === index) {
      slide.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
      slide.classList.add('opacity-100', 'z-10');
    } else {
      slide.classList.add('opacity-0', 'pointer-events-none', 'z-0');
      slide.classList.remove('opacity-100', 'z-10');
    }
  });

  dots.forEach((dot, i) => {
    if (i === index) {
      dot.className = 'hero-dot w-8 h-2.5 rounded-full bg-brand-gold transition-all';
    } else {
      dot.className = 'hero-dot w-2.5 h-2.5 rounded-full bg-white/50 hover:bg-white transition-all';
    }
  });
}

function startHeroAutoplay() {
  clearInterval(heroInterval);
  if (activeHeroSlidesCount < 2) return;
  heroInterval = setInterval(() => {
    goToHeroSlide((currentHeroSlide + 1) % activeHeroSlidesCount);
  }, 5000);
}

function resetHeroAutoplay() {
  clearInterval(heroInterval);
  startHeroAutoplay();
}


// Navigation Catégories
function renderCategoriesNav() {
  const container = document.getElementById('categories-container');
  if (!container) return;

  const categories = store.getCategories();
  let html = `
    <button data-cat="" class="cat-pill active px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold transition-all border border-brand-rose bg-brand-rose text-white shadow-sm hover:opacity-90">
      Tout Découvrir
    </button>
  `;

  categories.forEach(cat => {
    html += `
      <button data-cat="${cat.id}" class="cat-pill px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold transition-all border border-brand-lightRose bg-white text-brand-dark/80 hover:border-brand-rose hover:text-brand-rose">
        ${cat.name}
      </button>
    `;
  });

  container.innerHTML = html;

  container.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', (e) => {
      container.querySelectorAll('.cat-pill').forEach(b => {
        b.classList.remove('bg-brand-rose', 'text-white', 'border-brand-rose');
        b.classList.add('bg-white', 'text-brand-dark/80', 'border-brand-lightRose');
      });
      btn.classList.remove('bg-white', 'text-brand-dark/80', 'border-brand-lightRose');
      btn.classList.add('bg-brand-rose', 'text-white', 'border-brand-rose');

      currentFilters.category = btn.getAttribute('data-cat') || null;
      renderProducts();
    });
  });
}

// Rendu des Cartes Produits
export function renderProducts() {
  const grid = document.getElementById('products-grid');
  const countSpan = document.getElementById('products-count');
  if (!grid) return;

  const products = store.getProducts(currentFilters);
  const wishlist = store.getWishlist();

  if (countSpan) {
    countSpan.textContent = `${products.length} création${products.length > 1 ? 's' : ''}`;
  }

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center">
        <i class="fa-solid fa-gem text-4xl text-brand-rose/40 mb-3 block"></i>
        <p class="text-brand-dark/70 font-serif text-lg">Aucun article ne correspond à votre sélection.</p>
        <button id="reset-filter-btn" class="mt-4 px-6 py-2 text-xs font-semibold uppercase tracking-wider text-brand-rose underline">Réinitialiser les filtres</button>
      </div>
    `;
    document.getElementById('reset-filter-btn')?.addEventListener('click', () => {
      currentFilters = { category: null, gender: 'all', search: '', sortBy: 'featured' };
      renderCategoriesNav();
      renderProducts();
    });
    return;
  }

  grid.innerHTML = products.map(product => {
    const isWished = wishlist.includes(product.id);
    const hasPromo = product.promo_price !== null && product.promo_price < product.base_price;
    const displayPrice = hasPromo ? product.promo_price : product.base_price;
    const defaultVariant = product.variants[0] || {};
    const isOutOfStock = product.variants.every(v => v.stock_quantity <= 0);

    return `
      <div class="product-card group bg-white rounded-xl overflow-hidden border border-brand-lightRose/60 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col relative cursor-pointer" data-id="${product.id}">
        <!-- Image carrée & bouton ajout rapide flottant -->
        <div class="relative overflow-hidden aspect-square bg-[#fbf8f8]">
          <img src="${product.images[0]}" alt="${product.title}" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500">
          
          <div class="absolute top-2 left-2 flex flex-col gap-1 z-10">
            ${product.is_new ? `<span class="bg-brand-rose text-white text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded shadow-sm">Nouveau</span>` : ''}
            ${isOutOfStock ? `<span class="bg-red-500 text-white text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded shadow-sm">Épuisé</span>` : ''}
          </div>

          <!-- Bouton Wishlist -->
          <button class="wishlist-btn absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-brand-dark flex items-center justify-center transition-all shadow-sm z-20 ${isWished ? 'text-brand-rose' : 'text-brand-dark/50 hover:text-brand-rose'}" data-id="${product.id}" title="Favoris">
            <i class="${isWished ? 'fa-solid' : 'fa-regular'} fa-heart text-xs"></i>
          </button>

          <!-- Bouton Ajout Rapide flottant en bas à droite de l'image -->
          <button class="quick-add-btn absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/95 text-brand-rose hover:bg-brand-rose hover:text-white flex items-center justify-center transition-all shadow-md z-20 border border-brand-lightRose/60" data-id="${product.id}" title="Ajouter au panier">
            <i class="fa-solid fa-cart-plus text-xs"></i>
          </button>
        </div>

        <!-- Détails carte style marketplace (Prix d'abord, badge, note, titre, livraison) -->
        <div class="p-2.5 sm:p-3 flex flex-col flex-1 gap-1">
          <div class="flex items-baseline gap-1.5 flex-wrap">
            <span class="text-base sm:text-lg font-extrabold text-brand-rose">${displayPrice.toLocaleString('fr-FR')} <span class="text-[11px] font-semibold">FCFA</span></span>
            ${hasPromo ? `<span class="text-[11px] line-through text-brand-dark/40">${product.base_price.toLocaleString('fr-FR')}</span>` : ''}
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-gold/20 text-brand-dark uppercase tracking-wide">Sélection</span>
            ${hasPromo ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-700/10 text-red-700">🎁 Noël</span>` : ''}
          </div>

          <div class="flex items-center text-[10px] text-brand-dark/60 gap-1">
            <i class="fa-solid fa-star text-brand-gold text-[9px]"></i>
            <span class="font-semibold text-brand-dark/80">${product.rating}</span>
            <span>•</span>
            <span>${product.review_count}+ vendus</span>
          </div>

          <h3 class="text-xs text-brand-dark/90 font-medium leading-snug line-clamp-2 group-hover:text-brand-rose transition-colors">
            ${product.title}
          </h3>

          <div class="mt-auto pt-1 flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
            <i class="fa-solid fa-truck-fast text-[9px]"></i>
            <span>Livraison express</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach événements des cartes
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      // Si on clique sur la wishlist ou les boutons d'action spécifiques, ils gèrent leur propre événement
      if (e.target.closest('.wishlist-btn') || e.target.closest('.quick-add-btn') || e.target.closest('.quick-view-btn')) {
        return;
      }
      const id = card.getAttribute('data-id');
      if (id) openProductModal(id);
    });
  });

  grid.querySelectorAll('.quick-view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      openProductModal(id);
    });
  });

  grid.querySelectorAll('.quick-add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const product = store.getProductById(id);
      if (!product) return;
      const availableVariant = product.variants?.find(v => v.stock_quantity > 0) || product.variants?.[0];
      try {
        store.addToCart(id, availableVariant?.id, 1);
        showToast(`« ${product.title} » ajouté au panier !`);
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  grid.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const isNowWished = store.toggleWishlist(id);
      showToast(isNowWished ? 'Ajouté à vos favoris !' : 'Retiré des favoris');
      renderProducts();
      updateWishlistBadge();
    });
  });
}

// Modal Produit Détaillé avec Sélecteur de Déclinaisons
export function openProductModal(productId) {
  const product = store.getProductById(productId);
  if (!product) return;

  activeProductForModal = product;
  selectedVariantForModal = product.variants[0] || null;

  const modal = document.getElementById('product-detail-modal');
  const modalContent = document.getElementById('modal-content-area');
  if (!modal || !modalContent) return;

  renderModalProductDetails(product, selectedVariantForModal);
  modal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function renderModalProductDetails(product, selectedVariant) {
  const modalContent = document.getElementById('modal-content-area');
  const isOutOfStock = !selectedVariant || selectedVariant.stock_quantity <= 0;
  const currentPrice = selectedVariant ? selectedVariant.final_price : product.base_price;

  let specListHtml = '';
  if (product.details) {
    specListHtml = Object.entries(product.details).map(([key, val]) => `
      <div class="flex items-center gap-2 text-xs py-1 border-b border-brand-lightRose/40">
        <i class="fa-solid fa-sparkles text-brand-gold text-[10px]"></i>
        <span class="text-brand-dark/60 capitalize font-medium">${key} :</span>
        <span class="font-semibold text-brand-dark/90">${val}</span>
      </div>
    `).join('');
  }

  modalContent.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <!-- Galerie d'images -->
      <div class="space-y-4">
        <div class="aspect-square rounded-2xl overflow-hidden bg-brand-lightRose/20 border border-brand-lightRose">
          <img id="modal-main-img" src="${product.images[0]}" alt="${product.title}" class="w-full h-full object-cover">
        </div>
        ${product.images.length > 1 ? `
          <div class="flex gap-3 overflow-x-auto pb-1">
            ${product.images.map((img, i) => `
              <button class="thumb-btn w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${i === 0 ? 'border-brand-rose' : 'border-transparent opacity-70 hover:opacity-100'}" data-src="${img}">
                <img src="${img}" class="w-full h-full object-cover">
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <!-- Détails et Variantes -->
      <div class="flex flex-col space-y-5">
        <div>
          <span class="text-xs uppercase font-semibold tracking-wider text-brand-rose bg-brand-rose/10 px-3 py-1 rounded-full">
            ${product.gender === 'mixte' ? 'Unisexe' : (product.gender === 'femme' ? 'Femme' : 'Homme')}
          </span>
          <h2 class="font-serif text-2xl font-bold text-brand-dark mt-2.5">${product.title}</h2>
          
          <div class="flex items-center gap-4 mt-2">
            <div class="flex items-center text-brand-gold text-xs">
              ${Array.from({ length: 5 }, (_, i) => `
                <i class="fa-solid fa-star ${i < Math.floor(product.rating) ? 'text-brand-gold' : 'text-gray-300'} text-[11px]"></i>
              `).join('')}
              <span class="font-bold text-brand-dark/80 ml-1.5">${product.rating}</span>
            </div>
            <span class="text-xs text-brand-dark/40">• ${product.review_count} avis certifiés</span>
          </div>
        </div>

        <!-- Prix dynamique selon la variante -->
        <div class="p-4 rounded-xl bg-brand-lightRose/20 border border-brand-lightRose/60 flex items-center justify-between">
          <div>
            <div class="text-xs text-brand-dark/50">Prix de cette option :</div>
            <div class="text-2xl font-serif font-bold text-brand-rose">
              ${currentPrice.toLocaleString('fr-FR')} <span class="text-sm font-sans font-medium text-brand-dark/70">FCFA</span>
            </div>
          </div>
          <div class="text-right">
            ${isOutOfStock ? `
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                <i class="fa-solid fa-circle-xmark text-xs"></i> Rupture de stock
              </span>
            ` : `
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                <i class="fa-solid fa-circle-check text-xs"></i> En stock (${selectedVariant.stock_quantity} dispo)
              </span>
            `}
          </div>
        </div>

        <!-- SÉLECTEUR DE VARIANTES SELON CATÉGORIE -->
        <div class="space-y-2">
          <label class="block text-xs uppercase tracking-wider font-bold text-brand-dark/70">
            Choisir votre déclinaison :
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" id="variants-selector-grid">
            ${product.variants.map(v => {
              const isSelected = selectedVariant && selectedVariant.id === v.id;
              const isVariantAvailable = v.stock_quantity > 0;
              return `
                <button 
                  class="variant-choice-btn p-3 rounded-xl border text-left transition-all ${isSelected ? 'border-brand-rose bg-brand-rose/5 ring-1 ring-brand-rose' : 'border-brand-lightRose hover:border-brand-rose/50'} ${!isVariantAvailable ? 'opacity-40 bg-gray-50' : ''}"
                  data-variant-id="${v.id}"
                >
                  <div class="font-semibold text-xs text-brand-dark flex justify-between items-center">
                    <span>${v.variant_name}</span>
                    ${isSelected ? `<i class="fa-solid fa-check text-brand-rose text-xs"></i>` : ''}
                  </div>
                  <div class="text-[11px] text-brand-dark/50 mt-1 flex justify-between">
                    <span>${v.final_price.toLocaleString('fr-FR')} FCFA</span>
                    <span>${isVariantAvailable ? `${v.stock_quantity} en stock` : 'Épuisé'}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Fiche descriptive concise -->
        <div class="space-y-2 pt-2">
          <h4 class="text-xs uppercase tracking-wider font-bold text-brand-dark/70">Description & Caractéristiques</h4>
          <p class="text-xs text-brand-dark/70 leading-relaxed">${product.description}</p>
          <div class="mt-2 space-y-1">
            ${specListHtml}
          </div>
        </div>

        <!-- Boutons d'Action (Ajout Panier) -->
        <div class="pt-4 flex gap-3">
          <button 
            id="modal-add-to-cart-btn"
            ${isOutOfStock ? 'disabled' : ''}
            class="flex-1 py-3.5 px-6 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${isOutOfStock ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-brand-rose text-white hover:bg-brand-dark btn-chic-glow'}"
          >
            <i class="fa-solid fa-bag-shopping"></i>
            ${isOutOfStock ? 'Option Indisponible' : 'Ajouter au Panier'}
          </button>
          
          <button 
            id="modal-order-now-btn"
            ${isOutOfStock ? 'disabled' : ''}
            class="py-3.5 px-6 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all border border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-white"
          >
            Achat Express
          </button>
        </div>
      </div>
    </div>
  `;

  // Attach événements internes à la modal
  modalContent.querySelectorAll('.thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      document.getElementById('modal-main-img').src = src;
      modalContent.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('border-brand-rose'));
      btn.classList.add('border-brand-rose');
    });
  });

  modalContent.querySelectorAll('.variant-choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const variantId = btn.getAttribute('data-variant-id');
      const found = product.variants.find(v => v.id === variantId);
      if (found) {
        selectedVariantForModal = found;
        renderModalProductDetails(product, selectedVariantForModal);
      }
    });
  });

  document.getElementById('modal-add-to-cart-btn')?.addEventListener('click', () => {
    if (!selectedVariantForModal) return;
    try {
      store.addToCart(product.id, selectedVariantForModal.id, 1);
      closeProductModal();
      showToast(`« ${product.title} » ajouté au panier !`);
      openSideCart();
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('modal-order-now-btn')?.addEventListener('click', () => {
    if (!selectedVariantForModal) return;
    try {
      store.addToCart(product.id, selectedVariantForModal.id, 1);
      closeProductModal();
      openSideCart();
      document.getElementById('btn-proceed-checkout')?.click();
    } catch (err) {
      alert(err.message);
    }
  });
}

function closeProductModal() {
  const modal = document.getElementById('product-detail-modal');
  if (modal) modal.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

// --- TIROIR LATÉRAL WISHLIST (FAVORIS) SANS RECHARGEMENT ---
export function openWishlistDrawer() {
  renderWishlistDrawer();
  const drawer = document.getElementById('wishlist-drawer');
  const overlay = document.getElementById('wishlist-overlay');
  if (drawer && overlay) {
    drawer.classList.remove('translate-x-full');
    overlay.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }
}

export function closeWishlistDrawer() {
  const drawer = document.getElementById('wishlist-drawer');
  const overlay = document.getElementById('wishlist-overlay');
  if (drawer && overlay) {
    drawer.classList.add('translate-x-full');
    overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

function renderWishlistDrawer() {
  const listEl = document.getElementById('wishlist-items-list');
  const countEl = document.getElementById('wishlist-count-text');
  if (!listEl) return;

  const wishedProducts = store.getWishlistProducts();
  if (countEl) countEl.textContent = `${wishedProducts.length} article${wishedProducts.length > 1 ? 's' : ''}`;

  if (wishedProducts.length === 0) {
    listEl.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-8 text-brand-dark/50">
        <div class="w-16 h-16 rounded-full bg-brand-lightRose/40 flex items-center justify-center text-2xl text-brand-rose mb-3">
          <i class="fa-regular fa-heart"></i>
        </div>
        <p class="font-serif text-lg text-brand-dark font-medium">Votre liste de souhaits est vide</p>
        <p class="text-xs text-brand-dark/50 mt-1 max-w-[220px]">Cliquez sur le petit cœur d'un article pour le conserver ici et le retrouver facilement.</p>
        <button id="wishlist-continue-shopping" class="mt-5 px-6 py-2.5 rounded-xl bg-brand-rose text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-dark transition-colors">
          Parcourir les créations
        </button>
      </div>
    `;
    document.getElementById('wishlist-continue-shopping')?.addEventListener('click', closeWishlistDrawer);
    return;
  }

  listEl.innerHTML = wishedProducts.map(p => {
    const hasPromo = p.promo_price !== null && p.promo_price < p.base_price;
    const price = hasPromo ? p.promo_price : p.base_price;

    return `
      <div class="flex gap-4 p-4 border-b border-brand-lightRose/40 items-center">
        <img src="${p.images[0]}" alt="${p.title}" class="w-16 h-16 object-cover rounded-xl bg-gray-50 border border-brand-lightRose/60">
        <div class="flex-1 min-w-0">
          <h4 class="font-serif text-xs font-bold text-brand-dark truncate">${p.title}</h4>
          <div class="text-[11px] text-brand-rose font-medium mt-0.5">${p.gender === 'mixte' ? 'Unisexe' : (p.gender === 'femme' ? 'Femme' : 'Homme')}</div>
          <div class="text-xs font-bold text-brand-dark mt-1">${price.toLocaleString('fr-FR')} FCFA</div>
          
          <div class="flex items-center gap-3 mt-2">
            <button class="wishlist-view-btn text-xs font-semibold text-brand-rose hover:text-brand-dark transition-colors flex items-center gap-1" data-id="${p.id}">
              <i class="fa-solid fa-bag-shopping text-[11px]"></i> Choisir l'option
            </button>
            <button class="wishlist-remove-btn text-xs text-brand-dark/40 hover:text-red-500 ml-auto transition-colors" data-id="${p.id}" title="Retirer">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  listEl.querySelectorAll('.wishlist-view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      closeWishlistDrawer();
      openProductModal(btn.getAttribute('data-id'));
    });
  });

  listEl.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      store.toggleWishlist(id);
      renderWishlistDrawer();
      renderProducts();
      updateWishlistBadge();
    });
  });
}

// --- GESTION DU PANIER LATÉRAL (DRAWER) SANS RECHARGEMENT ---
export function openSideCart() {
  renderCartDrawer();
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer && overlay) {
    drawer.classList.remove('translate-x-full');
    overlay.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }
}

export function closeSideCart() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer && overlay) {
    drawer.classList.add('translate-x-full');
    overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

function renderCartDrawer() {
  const cartItemsList = document.getElementById('cart-items-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('btn-proceed-checkout');
  if (!cartItemsList) return;

  const cart = store.getCart();

  if (cart.length === 0) {
    cartItemsList.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-8 text-brand-dark/50">
        <div class="w-16 h-16 rounded-full bg-brand-lightRose/40 flex items-center justify-center text-2xl text-brand-rose mb-3">
          <i class="fa-solid fa-bag-shopping"></i>
        </div>
        <p class="font-serif text-lg text-brand-dark font-medium">Votre panier est vide</p>
        <p class="text-xs text-brand-dark/50 mt-1 max-w-[200px]">Découvrez nos collections pour remplir votre sélection chic.</p>
        <button id="cart-continue-shopping" class="mt-5 px-6 py-2.5 rounded-xl bg-brand-rose text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-dark transition-colors">
          Commencer le shopping
        </button>
      </div>
    `;
    document.getElementById('cart-continue-shopping')?.addEventListener('click', closeSideCart);
    if (subtotalEl) subtotalEl.textContent = '0 FCFA';
    if (totalEl) totalEl.textContent = '0 FCFA';
    if (checkoutBtn) checkoutBtn.setAttribute('disabled', 'true');
    return;
  }

  if (checkoutBtn) checkoutBtn.removeAttribute('disabled');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (subtotalEl) subtotalEl.textContent = `${subtotal.toLocaleString('fr-FR')} FCFA`;
  if (totalEl) totalEl.textContent = `${subtotal.toLocaleString('fr-FR')} FCFA`;

  cartItemsList.innerHTML = cart.map(item => `
    <div class="flex gap-4 p-4 border-b border-brand-lightRose/40 items-center">
      <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-cover rounded-xl bg-gray-50 border border-brand-lightRose/60">
      <div class="flex-1 min-w-0">
        <h4 class="font-serif text-xs font-bold text-brand-dark truncate">${item.title}</h4>
        <div class="text-[11px] text-brand-rose font-medium mt-0.5">${item.variantName}</div>
        <div class="text-xs font-bold text-brand-dark mt-1">${(item.price * item.quantity).toLocaleString('fr-FR')} FCFA</div>
        
        <!-- Compteur quantité -->
        <div class="flex items-center gap-2 mt-2">
          <div class="flex items-center border border-brand-lightRose rounded-lg bg-brand-lightRose/10 overflow-hidden">
            <button class="cart-qty-btn px-2 py-0.5 text-xs text-brand-dark/70 hover:bg-brand-lightRose" data-id="${item.productId}" data-variant="${item.variantId}" data-change="-1">-</button>
            <span class="px-2.5 text-xs font-bold text-brand-dark">${item.quantity}</span>
            <button class="cart-qty-btn px-2 py-0.5 text-xs text-brand-dark/70 hover:bg-brand-lightRose" data-id="${item.productId}" data-variant="${item.variantId}" data-change="1">+</button>
          </div>
          <button class="cart-del-btn text-xs text-brand-dark/40 hover:text-red-500 ml-auto transition-colors" data-id="${item.productId}" data-variant="${item.variantId}" title="Supprimer">
            <i class="fa-regular fa-trash-can"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  cartItemsList.querySelectorAll('.cart-qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pId = btn.getAttribute('data-id');
      const vId = btn.getAttribute('data-variant');
      const change = parseInt(btn.getAttribute('data-change'));
      const item = cart.find(i => i.productId === pId && i.variantId === vId);
      if (item) {
        store.updateCartQuantity(pId, vId, item.quantity + change);
        renderCartDrawer();
      }
    });
  });

  cartItemsList.querySelectorAll('.cart-del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const pId = btn.getAttribute('data-id');
      const vId = btn.getAttribute('data-variant');
      store.updateCartQuantity(pId, vId, 0);
      renderCartDrawer();
    });
  });
}

function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const cart = store.getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = totalCount;
  badge.classList.toggle('hidden', totalCount === 0);
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlist-badge');
  if (!badge) return;
  const wishlist = store.getWishlist();
  badge.textContent = wishlist.length;
  badge.classList.toggle('hidden', wishlist.length === 0);
}

// --- TUNNEL DE COMMANDE ET PAIEMENTS (FAPSHI MTN & SASPAY ORANGE & CASH) ---
function initCheckoutModal() {
  const checkoutModal = document.getElementById('checkout-modal');
  const proceedBtn = document.getElementById('btn-proceed-checkout');
  const closeCheckoutBtn = document.getElementById('btn-close-checkout');
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    const profile = store.getUserProfile();
    if (checkoutForm.customer_name && profile.customer_name) checkoutForm.customer_name.value = profile.customer_name;
    if (checkoutForm.customer_phone && profile.customer_phone) checkoutForm.customer_phone.value = profile.customer_phone;
    if (checkoutForm.shipping_address && profile.shipping_address) checkoutForm.shipping_address.value = profile.shipping_address;
  }

  if (proceedBtn) {
    proceedBtn.addEventListener('click', () => {
      closeSideCart();
      openCheckoutScreen();
    });
  }

  if (closeCheckoutBtn) {
    closeCheckoutBtn.addEventListener('click', () => {
      checkoutModal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }

  // Application code promo réel
  document.getElementById('btn-apply-coupon')?.addEventListener('click', () => {
    const input = document.getElementById('checkout-coupon-input');
    const msg = document.getElementById('checkout-coupon-msg');
    const code = input ? input.value.trim() : '';
    if (!code) return;

    const cart = store.getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const res = store.validateCoupon(code, subtotal);

    if (msg) {
      msg.classList.remove('hidden');
      if (res.valid) {
        appliedCoupon = res.coupon;
        appliedDiscountAmount = res.discountAmount;
        msg.className = 'text-[11px] font-semibold text-emerald-600 mt-1';
        msg.textContent = res.message;
        showToast(`Code promo « ${appliedCoupon.code} » activé !`);
      } else {
        appliedCoupon = null;
        appliedDiscountAmount = 0;
        msg.className = 'text-[11px] font-semibold text-red-500 mt-1';
        msg.textContent = res.message;
      }
      updateCheckoutTotals();
    }
  });
}

let appliedCoupon = null;
let appliedDiscountAmount = 0;

function openCheckoutScreen() {
  const checkoutModal = document.getElementById('checkout-modal');
  if (!checkoutModal) return;

  appliedCoupon = null;
  appliedDiscountAmount = 0;

  const couponInput = document.getElementById('checkout-coupon-input');
  const couponMsg = document.getElementById('checkout-coupon-msg');
  if (couponInput) couponInput.value = '';
  if (couponMsg) {
    couponMsg.textContent = '';
    couponMsg.className = 'text-[11px] mt-1 hidden';
  }

  updateCheckoutTotals();
  checkoutModal.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
}

function updateCheckoutTotals() {
  const cart = store.getCart();
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = 1500;
  const finalTotal = Math.max(0, subtotal - appliedDiscountAmount + shipping);

  const subtotalEl = document.getElementById('checkout-subtotal');
  const discountRow = document.getElementById('checkout-discount-row');
  const discountVal = document.getElementById('checkout-discount-val');
  const shippingEl = document.getElementById('checkout-shipping');
  const totalEl = document.getElementById('checkout-total');

  if (subtotalEl) subtotalEl.textContent = `${subtotal.toLocaleString('fr-FR')} FCFA`;
  if (shippingEl) shippingEl.textContent = `${shipping.toLocaleString('fr-FR')} FCFA`;
  if (totalEl) totalEl.textContent = `${finalTotal.toLocaleString('fr-FR')} FCFA`;

  if (discountRow && discountVal) {
    if (appliedDiscountAmount > 0) {
      discountRow.classList.remove('hidden');
      discountVal.textContent = `-${appliedDiscountAmount.toLocaleString('fr-FR')} FCFA`;
    } else {
      discountRow.classList.add('hidden');
    }
  }
}

async function handleCheckoutSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = document.getElementById('btn-confirm-order');

  const customerName = form.customer_name.value.trim();
  const customerPhone = form.customer_phone.value.trim();
  const shippingAddress = form.shipping_address ? form.shipping_address.value.trim() : '';

  store.saveUserProfile({
    customer_name: customerName,
    customer_phone: customerPhone,
    shipping_address: shippingAddress
  });
  const customerEmail = form.customer_email.value.trim();
  const deliveryCity = form.delivery_city.value;
  const deliveryAddress = form.delivery_address.value.trim();
  const paymentMethod = form.payment_method.value;

  const cart = store.getCart();
  if (cart.length === 0) {
    alert("Votre panier est vide.");
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingFee = 1500;
  const totalAmount = Math.max(0, subtotal - appliedDiscountAmount + shippingFee);

  // Création objet commande
  const orderPayload = {
    customer_name: customerName,
    customer_phone: customerPhone,
    customer_email: customerEmail,
    delivery_city: deliveryCity,
    delivery_address: deliveryAddress,
    subtotal: subtotal,
    discount_amount: appliedDiscountAmount,
    coupon_code: appliedCoupon ? appliedCoupon.code : null,
    shipping_fee: shippingFee,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    items: cart
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i>Traitement du paiement sécurisé...`;

  try {
    let paymentResult = null;

    if (paymentMethod === 'fapshi_mtn') {
      paymentResult = await PaymentGatewayService.processFapshiMTN(
        { order_number: 'EN COURS', total_amount: totalAmount },
        { name: customerName, phone: customerPhone, email: customerEmail }
      );
    } else if (paymentMethod === 'saspay_orange') {
      paymentResult = await PaymentGatewayService.processSasPayOrange(
        { order_number: 'EN COURS', total_amount: totalAmount },
        { name: customerName, phone: customerPhone, email: customerEmail }
      );
    } else {
      paymentResult = await PaymentGatewayService.processCashOnDelivery({ total_amount: totalAmount });
    }

    orderPayload.payment_status = paymentResult.status;
    orderPayload.payment_reference = paymentResult.transactionId;

    const createdOrder = store.createOrder(orderPayload);

    // Afficher écran de confirmation
    showOrderSuccess(createdOrder, paymentResult);

  } catch (err) {
    alert("Erreur lors de l'initialisation du paiement : " + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `Confirmer la Commande`;
  }
}

function showOrderSuccess(order, paymentResult) {
  const checkoutModal = document.getElementById('checkout-modal');
  const successModal = document.getElementById('order-success-modal');
  if (checkoutModal) checkoutModal.classList.add('hidden');

  if (successModal) {
    document.getElementById('success-order-num').textContent = order.order_number;
    document.getElementById('success-total').textContent = `${order.total_amount.toLocaleString('fr-FR')} FCFA`;
    document.getElementById('success-payment-info').textContent = `${paymentResult.provider} (${paymentResult.transactionId})`;
    
    successModal.classList.remove('hidden');
  }
}

// --- ÉCOUTEURS D'ÉVÉNEMENTS GÉNÉRAUX ---
function initEventListeners() {
  // Filtres Genre (Homme / Femme / Tout)
  document.querySelectorAll('.gender-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-filter-btn').forEach(b => {
        b.classList.remove('bg-brand-rose', 'text-white');
        b.classList.add('text-brand-dark/70');
      });
      btn.classList.add('bg-brand-rose', 'text-white');
      btn.classList.remove('text-brand-dark/70');

      currentFilters.gender = btn.getAttribute('data-gender');
      renderProducts();
    });
  });

  // Recherche en direct (Desktop & Mobile)
  const searchInput = document.getElementById('search-input');
  const searchInputMobile = document.getElementById('search-input-mobile');

  function handleSearch(e) {
    currentFilters.search = e.target.value;
    if (searchInput && e.target !== searchInput) searchInput.value = e.target.value;
    if (searchInputMobile && e.target !== searchInputMobile) searchInputMobile.value = e.target.value;
    renderProducts();
  }

  if (searchInput) searchInput.addEventListener('input', handleSearch);
  if (searchInputMobile) searchInputMobile.addEventListener('input', handleSearch);

  // Tri des produits
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentFilters.sortBy = e.target.value;
      renderProducts();
    });
  }

  // Bouton Wishlist Header (Favoris)
  document.getElementById('wishlist-toggle-btn')?.addEventListener('click', openWishlistDrawer);

  // Navigation mobile fixe (style marketplace)
  document.getElementById('mobile-nav-home')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('mobile-nav-cats')?.addEventListener('click', () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('mobile-nav-cart')?.addEventListener('click', openSideCart);
  document.getElementById('mobile-nav-wish')?.addEventListener('click', openWishlistDrawer);
  document.getElementById('close-wishlist-btn')?.addEventListener('click', closeWishlistDrawer);
  document.getElementById('wishlist-overlay')?.addEventListener('click', closeWishlistDrawer);

  // Ouvrir / Fermer Panier
  document.getElementById('cart-toggle-btn')?.addEventListener('click', openSideCart);
  document.getElementById('close-cart-btn')?.addEventListener('click', closeSideCart);
  document.getElementById('cart-overlay')?.addEventListener('click', closeSideCart);

  // Fermer Modal Produit
  document.getElementById('close-product-modal-btn')?.addEventListener('click', closeProductModal);
  document.getElementById('product-modal-backdrop')?.addEventListener('click', closeProductModal);

  // Fermer Modal Succès
  document.getElementById('close-success-btn')?.addEventListener('click', () => {
    document.getElementById('order-success-modal').classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
    window.location.reload();
  });

  // Événements Store
  window.addEventListener('cart-updated', () => {
    updateCartBadge();
  });
  window.addEventListener('wishlist-updated', () => {
    updateWishlistBadge();
  });

  initCheckoutModal();
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-5 right-5 z-50 bg-brand-dark text-white px-5 py-3 rounded-xl shadow-2xl text-xs flex items-center gap-3 border border-brand-gold/40 animate-bounce';
  toast.innerHTML = `<i class="fa-solid fa-circle-check text-brand-gold text-sm"></i> <span>${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function initAuthModal() {
  const modal = document.getElementById('auth-modal');
  const openBtn = document.getElementById('auth-toggle-btn');
  const closeBtn = document.getElementById('close-auth-modal');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const fullNameGroup = document.getElementById('auth-fullname-group');
  const submitBtn = document.getElementById('auth-submit-btn');
  const modalTitle = document.getElementById('auth-modal-title');
  const form = document.getElementById('auth-form');
  const errorMsg = document.getElementById('auth-error-msg');
  const guestView = document.getElementById('auth-guest-view');
  const userView = document.getElementById('auth-user-view');
  const btnLabel = document.getElementById('auth-btn-label');

  if (!modal || !form) return;

  let isRegisterMode = false;

  const setMode = (register) => {
    isRegisterMode = register;
    errorMsg?.classList.add('hidden');
    if (register) {
      tabRegister?.classList.add('bg-brand-rose', 'text-white');
      tabRegister?.classList.remove('text-brand-dark/70');
      tabLogin?.classList.remove('bg-brand-rose', 'text-white');
      tabLogin?.classList.add('text-brand-dark/70');
      fullNameGroup?.classList.remove('hidden');
      if (modalTitle) modalTitle.textContent = 'Créer un compte';
      if (submitBtn) submitBtn.textContent = 'Créer mon compte';
    } else {
      tabLogin?.classList.add('bg-brand-rose', 'text-white');
      tabLogin?.classList.remove('text-brand-dark/70');
      tabRegister?.classList.remove('bg-brand-rose', 'text-white');
      tabRegister?.classList.add('text-brand-dark/70');
      fullNameGroup?.classList.add('hidden');
      if (modalTitle) modalTitle.textContent = 'Connexion';
      if (submitBtn) submitBtn.textContent = 'Se connecter';
    }
  };

  openBtn?.addEventListener('click', () => modal.classList.remove('hidden'));
  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  tabLogin?.addEventListener('click', () => setMode(false));
  tabRegister?.addEventListener('click', () => setMode(true));

  modal.querySelectorAll('.oauth-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const provider = btn.getAttribute('data-provider');
      errorMsg?.classList.add('hidden');
      try {
        await SupabaseService.signInWithOAuth(provider);
      } catch (err) {
        if (errorMsg) {
          errorMsg.textContent = err.message || `Erreur de connexion avec ${provider}`;
          errorMsg.classList.remove('hidden');
        }
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorMsg?.classList.add('hidden');
    const email = document.getElementById('auth-email')?.value.trim();
    const password = document.getElementById('auth-password')?.value;
    const fullName = document.getElementById('auth-fullname')?.value.trim();

    try {
      if (isRegisterMode) {
        await SupabaseService.signUp(email, password, fullName);
        showToast('Compte créé ! Vérifiez votre email si la confirmation est activée.');
      } else {
        await SupabaseService.signIn(email, password);
        showToast('Connexion réussie !');
      }
      modal.classList.add('hidden');
      form.reset();
    } catch (err) {
      if (errorMsg) {
        errorMsg.textContent = err.message || 'Erreur d’authentification';
        errorMsg.classList.remove('hidden');
      }
    }
  });

  document.getElementById('auth-logout-btn')?.addEventListener('click', async () => {
    await SupabaseService.signOut();
    showToast('Vous êtes déconnecté.');
    modal.classList.add('hidden');
  });

  SupabaseService.onAuthStateChange((user) => {
    store.setActiveUser(user?.id || null);
    updateCartBadge();
    updateWishlistBadge();
    renderProducts();
    if (user) {
      guestView?.classList.add('hidden');
      userView?.classList.remove('hidden');
      const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Client';
      if (btnLabel) btnLabel.textContent = name;
      const nameEl = document.getElementById('auth-user-name');
      const emailEl = document.getElementById('auth-user-email');
      if (nameEl) nameEl.textContent = name;
      if (emailEl) emailEl.textContent = user.email || '';
    } else {
      guestView?.classList.remove('hidden');
      userView?.classList.add('hidden');
      if (btnLabel) btnLabel.textContent = 'Compte';
    }
  });
}
