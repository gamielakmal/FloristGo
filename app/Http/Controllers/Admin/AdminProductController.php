<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminProductController extends Controller
{
    // Daftar produk & kategori
    public function index(Request $request)
    {
        $products = Product::with('category')
            ->latest('id')
            ->get();

        $categories = Category::all();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'products' => $products,
                'categories' => $categories,
            ]);
        }

        return Inertia::render('Admin/ShopAdmin', [
            'products' => $products,
            'categories' => $categories,
            'status' => session('status'),
        ]);
    }

    // Halaman tambah produk baru
    public function create()
    {
        $categories = Category::all();

        return Inertia::render('Admin/ProductCreateAdmin', [
            'categories' => $categories,
        ]);
    }

    // Detail produk admin
    public function show($id)
    {
        $product = Product::with('category')->findOrFail($id);

        $relatedProducts = Product::with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->take(4)
            ->get();

        return Inertia::render('Admin/ProductDetailAdmin', [
            'product' => $product,
            'relatedProducts' => $relatedProducts,
            'status' => session('status'),
        ]);
    }

    // Halaman edit produk admin
    public function edit($id)
    {
        $product = Product::with('category')->findOrFail($id);
        $categories = Category::all();

        return Inertia::render('Admin/ProductEditAdmin', [
            'product' => $product,
            'categories' => $categories,
            'status' => session('status'),
        ]);
    }

    // Tambah produk baru
    public function store(Request $request)
    {
        // Format harga
        if ($request->has('harga')) {
            $raw = (string) $request->input('harga');
            $cleaned = str_replace(['Rp', ' '], '', $raw);
            $cleaned = str_replace('.', '', $cleaned);
            $cleaned = str_replace(',', '.', $cleaned);
            $request->merge(['harga' => $cleaned]);
        }

        // Validasi input
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'harga' => 'required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'care_instructions' => 'nullable',
            'spesifikasi' => 'nullable',
            'badge' => 'nullable|string|max:50',
            'img' => 'nullable|string',
            'image_file' => 'nullable|image|mimes:jpeg,png,jpg,webp,gif|max:5120',
        ]);

        // Buat slug
        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug;
        $counter = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        // Upload foto file fisik jika ada
        $imgPath = '/images/products/classic-mawar.jpg';
        if ($request->hasFile('image_file')) {
            $file = $request->file('image_file');
            $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('images/products'), $filename);
            $imgPath = '/images/products/' . $filename;
        } elseif (!empty($validated['img'])) {
            $imgPath = $validated['img'];
        }

        // Parse instruksi perawatan
        $careInstructions = $request->input('care_instructions');
        if (is_string($careInstructions)) {
            $decoded = json_decode($careInstructions, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $careInstructions = $decoded;
            } else {
                $careInstructions = array_filter(array_map('trim', explode("\n", $careInstructions)));
            }
        }
        if (is_array($careInstructions)) {
            $careInstructions = array_values(array_filter($careInstructions, fn ($item) => !empty(trim((string)$item))));
        }

        // Parse spesifikasi
        $spesifikasi = $request->input('spesifikasi');
        if (is_string($spesifikasi)) {
            $decoded = json_decode($spesifikasi, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $spesifikasi = $decoded;
            }
        }

        // Simpan produk
        $product = Product::create([
            'category_id' => $validated['category_id'],
            'name' => $validated['name'],
            'slug' => $slug,
            'harga' => $validated['harga'],
            'stock' => $validated['stock'] ?? 10,
            'description' => $validated['description'] ?? null,
            'care_instructions' => $careInstructions ?: null,
            'spesifikasi' => $spesifikasi ?: null,
            'badge' => $validated['badge'] ?? null,
            'img' => $imgPath,
            'is_active' => true,
        ]);

        $product->load('category');

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Produk bunga berhasil ditambahkan ke database toko!',
                'product' => $product,
            ]);
        }

        return redirect()->route('admin.products.show', $product->id)->with('status', 'Produk bunga berhasil ditambahkan ke katalog!');
    }

    // Ubah data produk
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        // Format harga
        if ($request->has('harga')) {
            $raw = (string) $request->input('harga');
            $cleaned = str_replace(['Rp', ' '], '', $raw);
            $cleaned = str_replace('.', '', $cleaned);
            $cleaned = str_replace(',', '.', $cleaned);
            $request->merge(['harga' => $cleaned]);
        }

        // Validasi input
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'harga' => 'required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'care_instructions' => 'nullable',
            'spesifikasi' => 'nullable',
            'badge' => 'nullable|string|max:50',
            'img' => 'nullable|string',
            'image_file' => 'nullable|image|mimes:jpeg,png,jpg,webp,gif|max:5120',
        ]);

        // Update slug jika nama berubah
        if ($product->name !== $validated['name']) {
            $baseSlug = Str::slug($validated['name']);
            $slug = $baseSlug;
            $counter = 1;
            while (Product::where('slug', $slug)->where('id', '!=', $product->id)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $product->slug = $slug;
        }

        // Upload foto file fisik jika ada
        if ($request->hasFile('image_file')) {
            $file = $request->file('image_file');
            $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('images/products'), $filename);
            $product->img = '/images/products/' . $filename;
        } elseif (!empty($validated['img'])) {
            $product->img = $validated['img'];
        }

        // Parse instruksi perawatan
        $careInstructions = $request->input('care_instructions');
        if (is_string($careInstructions)) {
            $decoded = json_decode($careInstructions, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $careInstructions = $decoded;
            } else {
                $careInstructions = array_filter(array_map('trim', explode("\n", $careInstructions)));
            }
        }
        if (is_array($careInstructions)) {
            $careInstructions = array_values(array_filter($careInstructions, fn ($item) => !empty(trim((string)$item))));
        }

        // Parse spesifikasi
        $spesifikasi = $request->input('spesifikasi');
        if (is_string($spesifikasi)) {
            $decoded = json_decode($spesifikasi, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $spesifikasi = $decoded;
            }
        }

        // Simpan perubahan
        $product->category_id = $validated['category_id'];
        $product->name = $validated['name'];
        $product->harga = $validated['harga'];
        $product->stock = $validated['stock'] ?? 0;
        $product->description = $validated['description'] ?? null;
        $product->care_instructions = $careInstructions ?: null;
        $product->spesifikasi = $spesifikasi ?: null;
        $product->badge = $validated['badge'] ?? null;
        $product->save();

        $product->load('category');

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Data produk berhasil diperbarui di database!',
                'product' => $product,
            ]);
        }

        return redirect()->route('admin.products.show', $product->id)->with('status', 'Perubahan data produk berhasil disimpan!');
    }

    // Hapus produk
    public function destroy(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $namaProduk = $product->name;
        $product->delete();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => "Produk \"{$namaProduk}\" berhasil dihapus dari database.",
            ]);
        }

        return redirect()->route('admin.shop')->with('status', "Produk \"{$namaProduk}\" berhasil dihapus.");
    }
}
