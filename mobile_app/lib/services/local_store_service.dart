import 'dart:io';
import 'package:flutter/foundation.dart';

class ProductVariant {
  final String name;
  final double price;
  final int stock;

  ProductVariant({
    required this.name,
    required this.price,
    required this.stock,
  });
}

class LocalProduct {
  final String id;
  final String title;
  final String categoryId;
  final String gender;
  final double basePrice;
  final double? promoPrice;
  final String description;
  final int stockQuantity;
  final String variantName;
  final List<ProductVariant> variants;
  final bool isFeatured;
  final bool isNew;
  final File? imageFile;

  LocalProduct({
    required this.id,
    required this.title,
    required this.categoryId,
    required this.gender,
    required this.basePrice,
    this.promoPrice,
    required this.description,
    required this.stockQuantity,
    required this.variantName,
    this.variants = const [],
    required this.isFeatured,
    required this.isNew,
    this.imageFile,
  });
}

class LocalOrder {
  final String id;
  final String customerName;
  final String phone;
  final String address;
  final double total;
  final String status;
  final bool isPaid;
  final String paymentMethod;
  final List<String> items;
  final DateTime createdAt;

  LocalOrder({
    required this.id,
    required this.customerName,
    required this.phone,
    required this.address,
    required this.total,
    required this.status,
    required this.isPaid,
    required this.paymentMethod,
    required this.items,
    required this.createdAt,
  });
}

class LocalHeroSlide {
  final String id;
  final String title;
  final String subtitle;
  final bool isActive;

  LocalHeroSlide({
    required this.id,
    required this.title,
    required this.subtitle,
    this.isActive = true,
  });
}

class LocalCoupon {
  final String id;
  final String code;
  final int discountPercent;
  final bool isActive;

  LocalCoupon({
    required this.id,
    required this.code,
    required this.discountPercent,
    this.isActive = true,
  });
}

class LocalStoreService extends ChangeNotifier {
  LocalStoreService._();
  static final LocalStoreService instance = LocalStoreService._();

  final List<LocalProduct> _products = [];
  final List<LocalOrder> _orders = [
    LocalOrder(
      id: 'CMD-1042',
      customerName: 'Aminata Diallo',
      phone: '+221 77 123 45 67',
      address: 'Almadies, Dakar (près de la station Total)',
      total: 35000,
      status: 'En attente',
      isPaid: false,
      paymentMethod: 'Paiement à la livraison (Espèces)',
      items: ['Oud Impérial & Rose Noire (50 ml) x1'],
      createdAt: DateTime.now().subtract(const Duration(hours: 2)),
    ),
    LocalOrder(
      id: 'CMD-1041',
      customerName: 'Fatou Ndiaye',
      phone: '+221 78 987 65 43',
      address: 'Mermoz, Dakar',
      total: 52000,
      status: 'Livrée',
      isPaid: true,
      paymentMethod: 'Wave',
      items: ['Lace Frontal HD Raw Hair x1'],
      createdAt: DateTime.now().subtract(const Duration(days: 1)),
    ),
  ];
  final List<LocalHeroSlide> _heroSlides = [
    LocalHeroSlide(
      id: 'slide-1',
      title: 'Nouvelle Collection Prestige',
      subtitle: 'Parfums & Perruques HD Lace',
    ),
  ];
  final List<LocalCoupon> _coupons = [
    LocalCoupon(id: 'cp-1', code: 'CHIC10', discountPercent: 10),
  ];

  List<LocalProduct> get products => List.unmodifiable(_products);
  List<LocalOrder> get orders => List.unmodifiable(_orders);
  List<LocalHeroSlide> get heroSlides => List.unmodifiable(_heroSlides);
  List<LocalCoupon> get coupons => List.unmodifiable(_coupons);

  int get ordersCount => _orders.length;
  double get totalSales => _orders.fold(0, (sum, o) => sum + o.total);
  double get expenses => 410000.0;
  double get netProfit => totalSales - expenses;

  void addProduct({
    required String title,
    required String categoryId,
    required String gender,
    required double basePrice,
    double? promoPrice,
    required String description,
    required int stockQuantity,
    required String variantName,
    List<ProductVariant> variants = const [],
    required bool isFeatured,
    required bool isNew,
    File? imageFile,
  }) {
    _products.insert(
      0,
      LocalProduct(
        id: 'prod-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        categoryId: categoryId,
        gender: gender,
        basePrice: basePrice,
        promoPrice: promoPrice,
        description: description,
        stockQuantity: stockQuantity,
        variantName: variantName,
        variants: variants,
        isFeatured: isFeatured,
        isNew: isNew,
        imageFile: imageFile,
      ),
    );
    notifyListeners();
  }

  void simulateOrder({double amount = 45000}) {
    _orders.insert(
      0,
      LocalOrder(
        id: 'CMD-${1043 + _orders.length}',
        customerName: 'Nouveau Client',
        phone: '+221 77 555 00 11',
        address: 'Plateau, Dakar',
        total: amount,
        status: 'En attente',
        isPaid: false,
        paymentMethod: 'Orange Money (à payer)',
        items: ['Article Chic & Trendy x1'],
        createdAt: DateTime.now(),
      ),
    );
    notifyListeners();
  }

  void addHeroSlide(String title, String subtitle) {
    _heroSlides.add(
      LocalHeroSlide(
        id: 'slide-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        subtitle: subtitle,
      ),
    );
    notifyListeners();
  }

  void addCoupon(String code, int discountPercent) {
    _coupons.add(
      LocalCoupon(
        id: 'cp-${DateTime.now().millisecondsSinceEpoch}',
        code: code.toUpperCase(),
        discountPercent: discountPercent,
      ),
    );
    notifyListeners();
  }
}
