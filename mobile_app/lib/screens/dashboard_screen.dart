import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';

import '../services/local_store_service.dart';
import '../services/notification_service.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = LocalStoreService.instance;

    return AnimatedBuilder(
      animation: store,
      builder: (context, _) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('Dashboard & Comptabilité'),
            actions: [
              IconButton(
                tooltip: 'Simuler une commande',
                icon: const Icon(Icons.notifications_active_outlined),
                onPressed: () async {
                  store.simulateOrder(amount: 45.0);
                  await NotificationService.showOrderNotification(
                    title: 'Nouvelle commande !',
                    body: 'Un client vient de commander pour 45,00 €.',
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
                    child: _KpiCard(
                      title: 'Ventes (Mois)',
                      value: '${store.totalSales.toStringAsFixed(0)} €',
                      icon: Icons.payments_outlined,
                      color: Colors.green,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _KpiCard(
                      title: 'Commandes',
                      value: '${store.ordersCount}',
                      icon: Icons.shopping_bag_outlined,
                      color: Colors.blue,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: _KpiCard(
                      title: 'Dépenses',
                      value: '${store.expenses.toStringAsFixed(0)} €',
                      icon: Icons.receipt_long_outlined,
                      color: Colors.orange,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _KpiCard(
                      title: 'Bénéfice Net',
                      value: '${store.netProfit.toStringAsFixed(0)} €',
                      icon: Icons.trending_up,
                      color: Colors.teal,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              const Text(
                'Revenus des 7 derniers jours',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              SizedBox(
                height: 220,
                child: LineChart(
                  LineChartData(
                    gridData: const FlGridData(show: true),
                    titlesData: const FlTitlesData(
                      topTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      rightTitles: AxisTitles(sideTitles: SideTitles(showTitles: false)),
                    ),
                    borderData: FlBorderData(show: true),
                    lineBarsData: [
                      LineChartBarData(
                        isCurved: true,
                        color: Theme.of(context).colorScheme.primary,
                        barWidth: 3,
                        spots: const [
                          FlSpot(0, 120),
                          FlSpot(1, 180),
                          FlSpot(2, 150),
                          FlSpot(3, 240),
                          FlSpot(4, 210),
                          FlSpot(5, 320),
                          FlSpot(6, 290),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              if (store.products.isNotEmpty) ...[
                const SizedBox(height: 24),
                const Text(
                  'Produits ajoutés (Local)',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                ...store.products.map(
                  (p) => ListTile(
                    leading: p.imageFile != null
                        ? Image.file(p.imageFile!, width: 48, height: 48, fit: BoxFit.cover)
                        : const Icon(Icons.image),
                    title: Text(p.title),
                    subtitle: Text('${p.variantName} • Stock: ${p.stockQuantity}'),
                    trailing: Text('${(p.promoPrice ?? p.basePrice).toStringAsFixed(0)} FCFA'),
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}

class _KpiCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;

  const _KpiCard({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color),
            const SizedBox(height: 8),
            Text(title, style: Theme.of(context).textTheme.bodySmall),
            const SizedBox(height: 4),
            Text(
              value,
              style: Theme.of(context)
                  .textTheme
                  .titleLarge
                  ?.copyWith(fontWeight: FontWeight.bold),
            ),
          ],
        ),
      ),
    );
  }
}
