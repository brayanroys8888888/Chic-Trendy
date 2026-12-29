import 'package:flutter/material.dart';

import '../services/local_store_service.dart';

class HeroScreen extends StatelessWidget {
  const HeroScreen({super.key});

  void _showAddSlideDialog(BuildContext context) {
    final titleCtrl = TextEditingController();
    final subCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Nouvelle Slide Hero'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: titleCtrl,
              decoration: const InputDecoration(labelText: 'Titre'),
            ),
            TextField(
              controller: subCtrl,
              decoration: const InputDecoration(labelText: 'Sous-titre'),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Annuler')),
          FilledButton(
            onPressed: () {
              if (titleCtrl.text.trim().isNotEmpty) {
                LocalStoreService.instance.addHeroSlide(
                  titleCtrl.text.trim(),
                  subCtrl.text.trim(),
                );
                Navigator.pop(ctx);
              }
            },
            child: const Text('Ajouter'),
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
          appBar: AppBar(title: const Text('Carrousel Hero')),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: () => _showAddSlideDialog(context),
            icon: const Icon(Icons.add),
            label: const Text('Nouvelle Slide'),
          ),
          body: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: store.heroSlides.length,
            itemBuilder: (context, index) {
              final slide = store.heroSlides[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  leading: const Icon(Icons.view_carousel),
                  title: Text(slide.title),
                  subtitle: Text(slide.subtitle),
                ),
              );
            },
          ),
        );
      },
    );
  }
}
