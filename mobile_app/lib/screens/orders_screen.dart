import 'package:flutter/material.dart';

import '../services/local_store_service.dart';
import '../services/notification_service.dart';
import 'order_detail_screen.dart';

class OrdersScreen extends StatelessWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = LocalStoreService.instance;

    return AnimatedBuilder(
      animation: store,
      builder: (context, _) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('Commandes & KPIs'),
            actions: [
              IconButton(
                tooltip: 'Simuler une commande',
                icon: const Icon(Icons.notifications_active_outlined),
                onPressed: () async {
                  store.simulateOrder(amount: 45000);
                  await NotificationService.showOrderNotification(
                    title: 'Nouvelle commande !',
                    body: 'Un client vient de commander pour 45 000 FCFA.',
                  );
                },
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  Expanded(
                    child: Card(
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Chiffre d\'affaires', style: TextStyle(fontSize: 12)),
                            const SizedBox(height: 6),
                            Text(
                              '${store.totalSales.toStringAsFixed(0)} FCFA',
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Card(
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Commandes', style: TextStyle(fontSize: 12)),
                            const SizedBox(height: 6),
                            Text(
                              '${store.orders.length}',
                              style: const TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              const Text(
                'Dernières commandes',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              ...store.orders.map(
                (o) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => OrderDetailScreen(order: o),
                        ),
                      );
                    },
                    title: Text('${o.id} • ${o.customerName}'),
                    subtitle: Text('${o.status} • ${o.isPaid ? "Payé" : "Non payé"}'),
                    trailing: Text(
                      '${o.total.toStringAsFixed(0)} FCFA',
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.secondary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
