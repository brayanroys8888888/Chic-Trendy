import 'package:flutter/material.dart';

import '../services/local_store_service.dart';

class CouponsScreen extends StatelessWidget {
  const CouponsScreen({super.key});

  void _showAddCouponDialog(BuildContext context) {
    final codeCtrl = TextEditingController();
    final percentCtrl = TextEditingController(text: '10');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Nouveau Code Promo'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: codeCtrl,
              decoration: const InputDecoration(labelText: 'Code (ex: CHIC20)'),
            ),
            TextField(
              controller: percentCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Réduction (%)'),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
          FilledButton(
            onPressed: () {
              if (codeCtrl.text.trim().isNotEmpty) {
                LocalStoreService.instance.addCoupon(
                  codeCtrl.text.trim(),
                  int.tryParse(percentCtrl.text.trim()) ?? 10,
                );
                Navigator.pop(ctx);
              }
            },
            child: const Text('Créer'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = LocalStoreService.instance;

    return AnimatedBuilder(
      animation: store,
      builder: (context, _) {
        return Scaffold(
          appBar: AppBar(title: const Text('Codes Promos')),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: () => _showAddCouponDialog(context),
            icon: const Icon(Icons.add),
            label: const Text('Nouveau Code'),
          ),
          body: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: store.coupons.length,
            itemBuilder: (context, index) {
              final coupon = store.coupons[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  leading: Icon(
                    Icons.local_offer,
                    color: Theme.of(context).colorScheme.secondary,
                  ),
                  title: Text(
                    coupon.code,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  trailing: Text('-${coupon.discountPercent}%'),
                ),
              );
            },
          ),
        );
      },
    );
  }
}
