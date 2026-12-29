import 'package:flutter/material.dart';

import '../services/local_store_service.dart';
import 'upload_product_screen.dart';

class ProductsScreen extends StatelessWidget {
  const ProductsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = LocalStoreService.instance;

    return AnimatedBuilder(
      animation: store,
      builder: (context, _) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('Catalogue Produits'),
          ),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const UploadProductScreen()),
              );
            },
            icon: const Icon(Icons.add),
            label: const Text('Ajouter'),
          ),
          body: store.products.isEmpty
              ? const Center(
                  child: Text(
                    'Aucun produit en local.\nAppuyez sur "Ajouter" pour créer un produit.',
                    textAlign: TextAlign.center,
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: store.products.length,
                  itemBuilder: (context, index) {
                    final p = store.products[index];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      child: ListTile(
                        leading: p.imageFile != null
                            ? ClipRRect(
                                borderRadius: BorderRadius.circular(8),
                                child: Image.file(
                                  p.imageFile!,
                                  width: 52,
                                  height: 52,
                                  fit: BoxFit.cover,
                                ),
                              )
                            : const Icon(Icons.image_outlined, size: 40),
                        title: Text(
                          p.title,
                          style: const TextStyle(fontWeight: FontWeight.bold),
                        ),
                        subtitle: Text('${p.variantName} • Stock: ${p.stockQuantity}'),
                        trailing: Text(
                          '${(p.promoPrice ?? p.basePrice).toStringAsFixed(0)} FCFA',
                          style: TextStyle(
                            color: Theme.of(context).colorScheme.primary,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    );
                  },
                ),
        );
      },
    );
  }
}
