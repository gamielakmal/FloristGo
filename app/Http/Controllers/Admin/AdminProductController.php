<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminProductController extends Controller
{
    // Daftar produk & kategori
    public function index(Request $request)
    {
        $products = Product::with(['category', 'reviews.user'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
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
        $product = Product::with(['category', 'reviews.user'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->findOrFail($id);

        $sameCategory = Product::with(['category', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('is_active', true)
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->latest('id')
            ->take(4)
            ->get();

        $needed = 4 - $sameCategory->count();
        if ($needed > 0) {
            $otherCategory = Product::with(['category', 'reviews'])
                ->withAvg('reviews', 'rating')
                ->withCount('reviews')
                ->where('is_active', true)
                ->where('category_id', '!=', $product->category_id)
                ->where('id', '!=', $product->id)
                ->latest('id')
                ->take($needed)
                ->get();
            $relatedProducts = $sameCategory->merge($otherCategory);
        } else {
            $relatedProducts = $sameCategory;
        }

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

        // Cek status hero banner
        $isHero = filter_var($request->input('is_hero', false), FILTER_VALIDATE_BOOLEAN);
        if ($isHero) {
            Product::query()->update(['is_hero' => false]);
        }

        // Cari ID sekuensial terkecil yang belum terpakai (gap-filling / reuse ID)
        $existingIds = Product::orderBy('id')->pluck('id')->toArray();
        $nextId = 1;
        while (in_array($nextId, $existingIds)) {
            $nextId++;
        }

        // Simpan produk
        $product = new Product();
        $product->id = $nextId;
        $product->category_id = $validated['category_id'];
        $product->name = $validated['name'];
        $product->slug = $slug;
        $product->harga = $validated['harga'];
        $product->stock = $validated['stock'] ?? 10;
        $product->description = $validated['description'] ?? null;
        $product->care_instructions = $careInstructions ?: null;
        $product->spesifikasi = $spesifikasi ?: null;
        $product->badge = $validated['badge'] ?? null;
        $product->is_hero = $isHero;
        $product->img = $imgPath;
        $product->is_active = true;
        $product->save();

        // Sesuaikan auto increment tabel produk
        $maxId = (int) (Product::max('id') ?: 0);
        try {
            \Illuminate\Support\Facades\DB::statement('ALTER TABLE products AUTO_INCREMENT = ' . ($maxId + 1));
        } catch (\Throwable $e) {}

        $product->load('category');

        if ($request->wantsJson() && !$request->header('X-Inertia')) {
            return response()->json([
                'success' => true,
                'message' => 'Produk bunga berhasil ditambahkan ke database toko!',
                'product' => $product,
            ]);
        }

        return redirect()->route('admin.shop')->with('status', "Produk \"{$product->name}\" berhasil ditambahkan ke katalog toko!");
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
            $oldImg = $product->img;
            $file = $request->file('image_file');
            $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('images/products'), $filename);
            $product->img = '/images/products/' . $filename;
            $this->deleteProductImageFile($oldImg, $product->id);
        } elseif (!empty($validated['img'])) {
            $oldImg = $product->img;
            $product->img = $validated['img'];
            if ($oldImg !== $validated['img']) {
                $this->deleteProductImageFile($oldImg, $product->id);
            }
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
        if ($request->has('is_hero')) {
            $isHero = filter_var($request->input('is_hero'), FILTER_VALIDATE_BOOLEAN);
            if ($isHero) {
                Product::where('id', '!=', $product->id)->update(['is_hero' => false]);
            }
            $product->is_hero = $isHero;
        }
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
        $imgToDelete = $product->img;
        $product->delete();

        // Hapus file fisik gambar jika merupakan gambar yang diunggah
        $this->deleteProductImageFile($imgToDelete, $product->id);

        // Reset auto_increment table produk agar id baru otomatis mengisi kembali ID yang kosong
        $maxId = (int) (Product::max('id') ?: 0);
        try {
            DB::statement('ALTER TABLE products AUTO_INCREMENT = ' . ($maxId + 1));
        } catch (\Throwable $e) {}

        if ($request->wantsJson() && !$request->header('X-Inertia')) {
            return response()->json([
                'success' => true,
                'message' => "Produk \"{$namaProduk}\" berhasil dihapus dari database.",
            ]);
        }

        return redirect()->route('admin.shop')->with('status', "Produk \"{$namaProduk}\" berhasil dihapus dari katalog toko.");
    }

    // Toggle hero banner
    public function toggleHero(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $newStatus = !$product->is_hero;
        if ($newStatus) {
            Product::where('id', '!=', $product->id)->update(['is_hero' => false]);
        }
        $product->is_hero = $newStatus;
        $product->save();

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'is_hero' => $product->is_hero,
                'message' => $product->is_hero
                    ? "Produk \"{$product->name}\" sekarang ditampilkan di Banner Utama (Hero)!"
                    : "Produk \"{$product->name}\" dilepas dari Banner Utama (Hero).",
            ]);
        }

        return back()->with('status', $product->is_hero
            ? "Produk \"{$product->name}\" sekarang ditampilkan di Banner Hero!"
            : "Produk \"{$product->name}\" dilepas dari Banner Hero.");
    }

    /**
     * Hapus file fisik gambar produk dari public/images/products jika merupakan file upload custom,
     * tidak termasuk preset bawaan/seeder, dan tidak dipakai oleh produk lain.
     */
    protected function deleteProductImageFile(?string $imgPath, $excludeProductId = null): void
    {
        if (empty($imgPath)) {
            return;
        }

        // Ambil path relatif bersih
        $cleanPath = ltrim(parse_url($imgPath, PHP_URL_PATH) ?? $imgPath, '/\\');
        $normalizedPath = str_replace('\\', '/', $cleanPath);

        if (!str_starts_with($normalizedPath, 'images/products/')) {
            return;
        }

        $filename = basename($normalizedPath);

        // Daftar file preset bawaan yang TIDAK BOLEH dihapus
        $protectedPresets = [
            'buket-mawar-hati.jpg',
            'buket-mawar-lily-pink.jpg',
            'buket-mawar-merah.jpg',
            'buket-uang-kipas.jpg',
            'bunga-papan-dirgahayu.jpg',
            'bunga-papan-duka-cita.jpg',
            'bunga-papan-pelantikan.jpg',
            'bunga-papan-pernikahan.jpg',
            'bunga-papan-selamat-mewah.jpg',
            'bunga-papan-selamat-sukses.jpg',
            'bunga-papan-ulang-tahun.jpg',
            'standing-flower-duka-cita.jpg',
            'standing-flower-mawar-lily.jpg',
            'custom-bouquet.jpg',
        ];

        if (in_array(strtolower($filename), $protectedPresets, true)) {
            return;
        }

        // Cek apakah masih digunakan oleh produk lain
        try {
            $query = Product::where(function ($q) use ($imgPath, $normalizedPath) {
                $q->where('img', $imgPath)
                  ->orWhere('img', '/' . $normalizedPath)
                  ->orWhere('img', 'LIKE', '%' . $imgPath);
            });

            if ($excludeProductId) {
                $query->where('id', '!=', $excludeProductId);
            }

            if ($query->exists()) {
                return; // Masih dipakai produk lain
            }
        } catch (\Throwable $e) {
            // Lanjut hapus jika query gagal
        }

        $fullPath = public_path($normalizedPath);
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }
}
