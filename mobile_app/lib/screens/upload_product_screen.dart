import 'dart:io';

import 'package:flutter/material.dart';
import 'package:google_mlkit_subject_segmentation/google_mlkit_subject_segmentation.dart';
import 'package:image/image.dart' as img;
import 'package:image_cropper/image_cropper.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';

import '../services/local_store_service.dart';

class UploadProductScreen extends StatefulWidget {
  const UploadProductScreen({super.key});

  @override
  State<UploadProductScreen> createState() => _UploadProductScreenState();
}

class _UploadProductScreenState extends State<UploadProductScreen> {
  final _titleController = TextEditingController();
  final _basePriceController = TextEditingController();
  final _promoPriceController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _picker = ImagePicker();

  final List<Map<String, TextEditingController>> _variantRows = [
    {
      'name': TextEditingController(text: 'Standard'),
      'price': TextEditingController(),
      'stock': TextEditingController(text: '10'),
    },
  ];

  String _selectedCategory = 'cat-parfums';
  String _selectedGender = 'femme';
  bool _isFeatured = false;
  bool _isNew = true;

  File? _selectedImage;
  bool _isProcessing = false;

  static const Map<String, String> _categories = {
    'cat-parfums': 'Parfums',
    'cat-perruques': 'Perruques & Mèches',
    'cat-chaussures': 'Chaussures',
    'cat-vetements': 'Vêtements',
    'cat-accessoires': 'Sacs & Accessoires',
  };

  Future<void> _pickAndCropImage(ImageSource source) async {
    final picked = await _picker.pickImage(source: source, imageQuality: 90);
    if (picked == null) return;

    final cropped = await ImageCropper().cropImage(
      sourcePath: picked.path,
      uiSettings: [
        AndroidUiSettings(
          toolbarTitle: 'Ajuster la photo',
          lockAspectRatio: false,
        ),
      ],
    );

    if (cropped != null) {
      setState(() => _selectedImage = File(cropped.path));
    }
  }

  Future<void> _removeBackground() async {
    if (_selectedImage == null) return;
    setState(() => _isProcessing = true);

    try {
      final inputImage = InputImage.fromFile(_selectedImage!);
      final segmenter = SubjectSegmenter(
        options: SubjectSegmenterOptions(
          enableForegroundBitmap: true,
          enableForegroundConfidenceMask: false,
          enableMultipleSubjects: SubjectResultOptions(
            enableConfidenceMask: false,
            enableSubjectBitmap: false,
          ),
        ),
      );

      final result = await segmenter.processImage(inputImage);
      await segmenter.close();

      if (result.foregroundBitmap != null) {
        final decoded = img.decodeImage(result.foregroundBitmap!);
        if (decoded != null) {
          final dir = await getTemporaryDirectory();
          final outFile = File(
            '${dir.path}/nobg_${DateTime.now().millisecondsSinceEpoch}.png',
          );
          await outFile.writeAsBytes(img.encodePng(decoded));
          setState(() => _selectedImage = outFile);
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Erreur détourage : $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  void _saveProductLocally() {
    if (_selectedImage == null ||
        _titleController.text.trim().isEmpty ||
        _basePriceController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Veuillez renseigner le titre, le prix et choisir une photo.'),
        ),
      );
      return;
    }

    final basePrice = double.tryParse(_basePriceController.text.trim()) ?? 0;
    final variants = _variantRows.map((row) {
      return ProductVariant(
        name: row['name']!.text.trim().isEmpty
            ? 'Standard'
            : row['name']!.text.trim(),
        price: double.tryParse(row['price']!.text.trim()) ?? basePrice,
        stock: int.tryParse(row['stock']!.text.trim()) ?? 0,
      );
    }).toList();

    final totalStock = variants.fold<int>(0, (sum, v) => sum + v.stock);

    LocalStoreService.instance.addProduct(
      title: _titleController.text.trim(),
      categoryId: _selectedCategory,
      gender: _selectedGender,
      basePrice: basePrice,
      promoPrice: double.tryParse(_promoPriceController.text.trim()),
      description: _descriptionController.text.trim(),
      stockQuantity: totalStock,
      variantName: variants.map((v) => v.name).join(', '),
      variants: variants,
      isFeatured: _isFeatured,
      isNew: _isNew,
      imageFile: _selectedImage,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Produit enregistré en local !')),
    );
    _titleController.clear();
    _basePriceController.clear();
    _promoPriceController.clear();
    _descriptionController.clear();
    setState(() => _selectedImage = null);
  }

  @override
  void dispose() {
    _titleController.dispose();
    _basePriceController.dispose();
    _promoPriceController.dispose();
    _descriptionController.dispose();
    for (final row in _variantRows) {
      row['name']?.dispose();
      row['price']?.dispose();
      row['stock']?.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Ajouter un produit (Local)')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            height: 220,
            decoration: BoxDecoration(
              color: Colors.grey.shade200,
              borderRadius: BorderRadius.circular(12),
            ),
            child: _selectedImage != null
                ? ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.file(_selectedImage!, fit: BoxFit.contain),
                  )
                : const Center(child: Text('Aucune photo sélectionnée')),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => _pickAndCropImage(ImageSource.camera),
                  icon: const Icon(Icons.camera_alt),
                  label: const Text('Caméra'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () => _pickAndCropImage(ImageSource.gallery),
                  icon: const Icon(Icons.photo_library),
                  label: const Text('Galerie'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          ElevatedButton.icon(
            onPressed:
                (_selectedImage != null && !_isProcessing) ? _removeBackground : null,
            icon: _isProcessing
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.auto_fix_high),
            label: const Text('Enlever l\'arrière-plan'),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _titleController,
            decoration: const InputDecoration(
              labelText: 'Titre du produit *',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            value: _selectedCategory,
            decoration: const InputDecoration(
              labelText: 'Catégorie',
              border: OutlineInputBorder(),
            ),
            items: _categories.entries
                .map((e) => DropdownMenuItem(value: e.key, child: Text(e.value)))
                .toList(),
            onChanged: (val) {
              if (val != null) setState(() => _selectedCategory = val);
            },
          ),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            value: _selectedGender,
            decoration: const InputDecoration(
              labelText: 'Genre',
              border: OutlineInputBorder(),
            ),
            items: const [
              DropdownMenuItem(value: 'femme', child: Text('Femme')),
              DropdownMenuItem(value: 'homme', child: Text('Homme')),
              DropdownMenuItem(value: 'mixte', child: Text('Mixte')),
            ],
            onChanged: (val) {
              if (val != null) setState(() => _selectedGender = val);
            },
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _basePriceController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Prix de base (FCFA) *',
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _promoPriceController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Prix promo (optionnel)',
                    border: OutlineInputBorder(),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Déclinaisons & Stock',
                style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
              ),
              TextButton.icon(
                onPressed: () {
                  setState(() {
                    _variantRows.add({
                      'name': TextEditingController(),
                      'price': TextEditingController(),
                      'stock': TextEditingController(text: '5'),
                    });
                  });
                },
                icon: const Icon(Icons.add, size: 18),
                label: const Text('Ajouter'),
              ),
            ],
          ),
          ..._variantRows.asMap().entries.map((entry) {
            final idx = entry.key;
            final row = entry.value;
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(
                children: [
                  Expanded(
                    flex: 3,
                    child: TextField(
                      controller: row['name'],
                      decoration: const InputDecoration(
                        labelText: 'Déclinaison (ex: 50ml, M)',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    flex: 2,
                    child: TextField(
                      controller: row['price'],
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(
                        labelText: 'Prix',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    flex: 2,
                    child: TextField(
                      controller: row['stock'],
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(
                        labelText: 'Stock',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                  ),
                  if (_variantRows.length > 1)
                    IconButton(
                      icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                      onPressed: () {
                        setState(() {
                          row['name']?.dispose();
                          row['price']?.dispose();
                          row['stock']?.dispose();
                          _variantRows.removeAt(idx);
                        });
                      },
                    ),
                ],
              ),
            );
          }),
          const SizedBox(height: 12),
          TextField(
            controller: _descriptionController,
            maxLines: 3,
            decoration: const InputDecoration(
              labelText: 'Description',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 8),
          SwitchListTile(
            title: const Text('Nouveauté'),
            value: _isNew,
            onChanged: (val) => setState(() => _isNew = val),
          ),
          SwitchListTile(
            title: const Text('Produit en vedette'),
            value: _isFeatured,
            onChanged: (val) => setState(() => _isFeatured = val),
          ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: _saveProductLocally,
            child: const Text('Enregistrer le produit (Local)'),
          ),
        ],
      ),
    );
  }
}
