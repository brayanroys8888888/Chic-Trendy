export const INITIAL_DATA = {
  categories: [
    {
      id: "cat-parfums",
      name: "Parfums",
      slug: "parfums",
      type: "parfum",
      icon: "spray-can-sparkles",
      description: "Fragrances de prestige, élixirs floraux et orientaux pour homme et femme",
      image_url: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "cat-perruques",
      name: "Perruques & Mèches",
      slug: "perruques",
      type: "perruque",
      icon: "sparkles",
      description: "Perruques indétectables HD lace, cheveux 100% naturels premium",
      image_url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "cat-chaussures",
      name: "Chaussures",
      slug: "chaussures",
      type: "chaussure",
      icon: "shoe-prints",
      description: "Escarpins, sneakers tendance, mocassins et bottines chic",
      image_url: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "cat-vetements",
      name: "Vêtements",
      slug: "vetements",
      type: "vetement",
      icon: "shirt",
      description: "Robes glamour, costumes élégants, chemises et tenues raffinées",
      image_url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "cat-accessoires",
      name: "Sacs & Accessoires",
      slug: "accessoires",
      type: "accessoire",
      icon: "bag-shopping",
      description: "Sacs à main haute maroquinerie, bijoux, ceintures et chapeaux",
      image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"
    }
  ],

  products: [
    // --- 1. PARFUM ---
    {
      id: "prod-parfum-1",
      category_id: "cat-parfums",
      title: "Oud Impérial & Rose Noire",
      slug: "oud-imperial-rose-noire",
      gender: "mixte",
      base_price: 35000,
      promo_price: 31500,
      description: "Une fragrance orientale captivante mariant la profondeur noble du bois d'oud aux accents délicats de la rose de Damas et de l'ambre chaud. Tenue exceptionnelle sur la peau.",
      is_featured: true,
      is_new: true,
      rating: 4.9,
      review_count: 28,
      images: [
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        family: "Boisé Oriental Fleuri",
        notes: "Rose de Damas, Bois d'Oud, Ambre, Vanille bourbon",
        holding: "Jusqu'à 48h de sillage"
      },
      variants: [
        { id: "var-p1-50", variant_name: "50 ml", final_price: 31500, stock_quantity: 12, attributes: { volume: "50ml" } },
        { id: "var-p1-100", variant_name: "100 ml", final_price: 52000, stock_quantity: 8, attributes: { volume: "100ml" } },
        { id: "var-p1-200", variant_name: "200 ml (Édition Prestige)", final_price: 85000, stock_quantity: 3, attributes: { volume: "200ml" } }
      ]
    },

    // --- 2. PERRUQUE ---
    {
      id: "prod-perruque-1",
      category_id: "cat-perruques",
      title: "Lace Frontal HD Raw Hair - Ondulation Naturelle",
      slug: "lace-frontal-hd-raw-hair",
      gender: "femme",
      base_price: 95000,
      promo_price: null,
      description: "Perruque confectionnée à la main avec de véritables cheveux humains Raw Hair non traités. Dentelle HD transparente ultra-fine se fondant parfaitement sur toutes les carnations.",
      is_featured: true,
      is_new: true,
      rating: 5.0,
      review_count: 42,
      images: [
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        origin: "Cheveux vierges brésiliens 100%",
        lace: "Dentelle HD Suisse invisible 13x4",
        color: "Noir naturel 1B (colorable et décolorable)"
      },
      variants: [
        { id: "var-w1-14", variant_name: "14 Pouces - Densité 180%", final_price: 95000, stock_quantity: 6, attributes: { length: "14 pouces", density: "180%" } },
        { id: "var-w1-20", variant_name: "20 Pouces - Densité 180%", final_price: 135000, stock_quantity: 5, attributes: { length: "20 pouces", density: "180%" } },
        { id: "var-w1-26", variant_name: "26 Pouces - Densité 250% (Ultra Volume)", final_price: 185000, stock_quantity: 2, attributes: { length: "26 pouces", density: "250%" } }
      ]
    },

    // --- 3. CHAUSSURE FEMME ---
    {
      id: "prod-chaussure-1",
      category_id: "cat-chaussures",
      title: "Escarpins Stiletto Vernis & Détail Doré",
      slug: "escarpins-stiletto-vernis-dore",
      gender: "femme",
      base_price: 45000,
      promo_price: 39000,
      description: "Le summum de l'élégance féminine. Confectionnés en cuir verni souple avec une cambrure étudiée pour allier maintien et démarche assurée lors de vos grandes occasions.",
      is_featured: true,
      is_new: false,
      rating: 4.8,
      review_count: 19,
      images: [
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1581101767113-1677fc2beaa8?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        heel: "Hauteur talon : 9.5 cm",
        material: "Cuir verni de qualité supérieure",
        sole: "Semelle intérieure rembourrée confort"
      },
      variants: [
        { id: "var-ch1-37", variant_name: "Pointure 37", final_price: 39000, stock_quantity: 4, attributes: { size: "37" } },
        { id: "var-ch1-38", variant_name: "Pointure 38", final_price: 39000, stock_quantity: 7, attributes: { size: "38" } },
        { id: "var-ch1-39", variant_name: "Pointure 39", final_price: 39000, stock_quantity: 3, attributes: { size: "39" } },
        { id: "var-ch1-40", variant_name: "Pointure 40", final_price: 39000, stock_quantity: 0, attributes: { size: "40" } } // Épuisé pour tester l'alerte
      ]
    },

    // --- 4. CHAUSSURE HOMME ---
    {
      id: "prod-chaussure-2",
      category_id: "cat-chaussures",
      title: "Mocassins Richelieu Cuir Marron Cognac",
      slug: "mocassins-richelieu-cuir-cognac",
      gender: "homme",
      base_price: 55000,
      promo_price: null,
      description: "Mocassins italiens patinés à la main. Alliant cuir pleine fleur et finitions sellier raffinées, parfaits pour les costumes comme pour un style chic décontracté.",
      is_featured: false,
      is_new: true,
      rating: 4.9,
      review_count: 14,
      images: [
        "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        origin: "Fabrication artisanale cuir pleine fleur",
        color: "Patiné Cognac / Caramel",
        closure: "À enfiler, boucle métallique brossée"
      },
      variants: [
        { id: "var-ch2-40", variant_name: "Pointure 40", final_price: 55000, stock_quantity: 4, attributes: { size: "40" } },
        { id: "var-ch2-41", variant_name: "Pointure 41", final_price: 55000, stock_quantity: 5, attributes: { size: "41" } },
        { id: "var-ch2-42", variant_name: "Pointure 42", final_price: 55000, stock_quantity: 8, attributes: { size: "42" } },
        { id: "var-ch2-43", variant_name: "Pointure 43", final_price: 55000, stock_quantity: 2, attributes: { size: "43" } }
      ]
    },

    // --- 5. VÊTEMENT FEMME ---
    {
      id: "prod-vetement-1",
      category_id: "cat-vetements",
      title: "Robe de Soirée Satinée Sirène Rose Poudré",
      slug: "robe-soiree-satinee-sirene-rose-poudre",
      gender: "femme",
      base_price: 48000,
      promo_price: 42000,
      description: "Une silhouette sculpturale mise en valeur par un satin de soie soyeux dans la nuance emblématique Chic & Trendy. Fente délicate et dos nu subtil pour un port de reine.",
      is_featured: true,
      is_new: true,
      rating: 5.0,
      review_count: 31,
      images: [
        "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        cut: "Coupe sirène cintrée avec traîne légère",
        fabric: "95% Satin de Soie fluide, 5% Élasthanne",
        care: "Nettoyage à sec recommandé"
      },
      variants: [
        { id: "var-v1-s", variant_name: "Taille S (36)", final_price: 42000, stock_quantity: 5, attributes: { size: "S" } },
        { id: "var-v1-m", variant_name: "Taille M (38)", final_price: 42000, stock_quantity: 8, attributes: { size: "M" } },
        { id: "var-v1-l", variant_name: "Taille L (40)", final_price: 42000, stock_quantity: 4, attributes: { size: "L" } },
        { id: "var-v1-xl", variant_name: "Taille XL (42)", final_price: 44000, stock_quantity: 3, attributes: { size: "XL" } }
      ]
    },

    // --- 6. ACCESSOIRE / SAC ---
    {
      id: "prod-accessoire-1",
      category_id: "cat-accessoires",
      title: "Sac Trapèze Cuir Grainé Fermoir Doré Signature",
      slug: "sac-trapeze-cuir-graine-fermoir-dore",
      gender: "femme",
      base_price: 68000,
      promo_price: 59000,
      description: "Inspiré directement de notre logo Chic & Trendy. Ce sac intemporel allie des lignes architecturales pures à un cuir pleine fleur résistant et un fermoir plaqué or haute résistance.",
      is_featured: true,
      is_new: false,
      rating: 4.9,
      review_count: 53,
      images: [
        "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80"
      ],
      details: {
        dimensions: "26 cm x 18 cm x 11 cm",
        carrying: "Porté main ou bandoulière ajustable amovible",
        interior: "Doublure suédine douce avec poche zippée"
      },
      variants: [
        { id: "var-acc1-rose", variant_name: "Coloris Rose Poudré Royal", final_price: 59000, stock_quantity: 6, attributes: { color: "Rose Poudré" } },
        { id: "var-acc1-noir", variant_name: "Coloris Noir Onyx & Or", final_price: 59000, stock_quantity: 9, attributes: { color: "Noir Onyx" } },
        { id: "var-acc1-camel", variant_name: "Coloris Camel Élégant", final_price: 59000, stock_quantity: 4, attributes: { color: "Camel" } }
      ]
    }
  ],

  coupons: [
    { code: "CHIC10", discount_type: "percentage", discount_value: 10, min_order_amount: 25000, is_active: true },
    { code: "BIENVENUE5000", discount_type: "fixed", discount_value: 5000, min_order_amount: 40000, is_active: true }
  ],

  orders: [
    {
      id: "ord-1001",
      order_number: "CT-2026-1001",
      customer_name: "Aminata Traoré",
      customer_phone: "+237699123456",
      customer_email: "aminata.t@example.com",
      delivery_city: "Douala",
      delivery_address: "Bonapriso, Rue des Palmiers",
      subtotal: 59000,
      shipping_fee: 1500,
      total_amount: 60500,
      payment_method: "saspay_orange",
      payment_status: "paid",
      payment_reference: "SAS-ORANGE-982341",
      order_status: "en_livraison",
      created_at: "2026-11-06T14:30:00Z",
      items: [
        {
          product_title: "Sac Trapèze Cuir Grainé Fermoir Doré Signature",
          variant_name: "Coloris Rose Poudré Royal",
          unit_price: 59000,
          quantity: 1,
          total_price: 59000
        }
      ]
    },
    {
      id: "ord-1002",
      order_number: "CT-2026-1002",
      customer_name: "Jean-Paul Mba",
      customer_phone: "+237677890123",
      customer_email: "jp.mba@example.com",
      delivery_city: "Yaoundé",
      delivery_address: "Bastos, près de l'ambassade",
      subtotal: 55000,
      shipping_fee: 2000,
      total_amount: 57000,
      payment_method: "fapshi_mtn",
      payment_status: "paid",
      payment_reference: "FAP-MTN-884102",
      order_status: "confirmee",
      created_at: "2026-11-07T09:15:00Z",
      items: [
        {
          product_title: "Mocassins Richelieu Cuir Marron Cognac",
          variant_name: "Pointure 42",
          unit_price: 55000,
          quantity: 1,
          total_price: 55000
        }
      ]
    }
  ],

  heroSlides: [
    {
      id: "slide-1",
      badge: "Offre Exclusive 2026",
      badgeColor: "bg-brand-rose text-white",
      title: "Parfums d'Orient & Élixirs Rares",
      subtitle: "Jusqu'à -15% sur notre sélection prestige Oud & Rose",
      promoText: "Profitez de nos fragrances longue tenue au sillage envoûtant",
      image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=80",
      buttonText: "Découvrir la Fragrance",
      productId: "prod-parfum-1",
      priceTag: "Dès 31 500 FCFA",
      oldPrice: "35 000 FCFA",
      isActive: true
    },
    {
      id: "slide-2",
      badge: "Tendance Coiffure Premium",
      badgeColor: "bg-brand-gold text-white",
      title: "Perruques HD Lace Raw Hair",
      subtitle: "Dentelle invisible Suisse 100% Cheveux Vierges",
      promoText: "Ondulations soyeuses, densité modulable de 180% à 250%",
      image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
      buttonText: "Voir les Longueurs",
      productId: "prod-perruque-1",
      priceTag: "Dès 95 000 FCFA",
      oldPrice: null,
      isActive: true
    },
    {
      id: "slide-3",
      badge: "Haute Maroquinerie",
      badgeColor: "bg-brand-dark text-white",
      title: "Sac Trapèze Signature Fermoir Or",
      subtitle: "Élégance intemporelle & Cuir Pleine Fleur",
      promoText: "L'accessoire iconique directement inspiré de Chic & Trendy",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80",
      buttonText: "Commander en 1 Clic",
      productId: "prod-accessoire-1",
      priceTag: "59 000 FCFA",
      oldPrice: "68 000 FCFA",
      isActive: true
    },
    {
      id: "slide-4",
      badge: "Soirées & Événements",
      badgeColor: "bg-brand-rose text-white",
      title: "Robe Satinée Sirène Rose Poudré",
      subtitle: "La nuance emblématique Chic & Trendy",
      promoText: "Coupe cintrée spectaculaire, pour briller à chaque instant",
      image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=80",
      buttonText: "Voir la Robe",
      productId: "prod-vetement-1",
      priceTag: "42 000 FCFA",
      oldPrice: "48 000 FCFA",
      isActive: true
    }
  ]
};
