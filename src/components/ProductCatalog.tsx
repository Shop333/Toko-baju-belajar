import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { Search, SlidersHorizontal, Star, Sparkles, Tag } from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onOpenStylist: () => void;
}

export default function ProductCatalog({ products, onSelectProduct, onOpenStylist }: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [priceRange, setPriceRange] = useState<number>(400000);
  const [sortBy, setSortBy] = useState<'latest' | 'price-low' | 'price-high' | 'rating'>('latest');
  const [showFilters, setShowFilters] = useState(false);

  const categories = useMemo(() => {
    return ['Semua', ...Array.from(new Set(products.map(p => p.category)))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
        const matchesPrice = p.price <= priceRange;
        return matchesSearch && matchesCategory && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        // Default (latest order / mock logic)
        return Number(b.id) - Number(a.id);
      });
  }, [products, searchQuery, selectedCategory, priceRange, sortBy]);

  return (
    <div className="w-full">
      {/* Banner Promosi */}
      <div className="relative mb-8 rounded-2xl overflow-hidden bg-gradient-to-r from-neutral-900 via-neutral-800 to-amber-950 text-white p-6 md:p-10 shadow-lg">
        <div className="relative z-10 max-w-xl">
          <span className="bg-amber-500/20 text-amber-400 text-xs px-3 py-1 rounded-full font-medium tracking-wider uppercase mb-3 inline-block">
            Koleksi Terbaru 2026
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-3 tracking-tight">
            Gaya Autentik Nusantara, Sentuhan Modern Masa Kini
          </h1>
          <p className="text-sm text-neutral-300 mb-6 leading-relaxed">
            Dapatkan pengalaman fesyen eksklusif menggunakan material terpilih dan rancangan desainer lokal berkelas. Sila konsultasi padu padan dengan asisten AI Stylist kami!
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                const spec = document.getElementById('katalog-mulai');
                spec?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white text-neutral-950 hover:bg-neutral-100 px-5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 shadow-sm"
              id="btn-temukan-koleksi"
            >
              Jelajahi Produk
            </button>
            <button
              onClick={onOpenStylist}
              className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 flex items-center gap-2 shadow-sm animate-pulse"
              id="btn-stylist-banner"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tanya AI Stylist Rara
            </button>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-15 md:opacity-30 transform translate-y-1/4 translate-x-1/10 pointer-events-none">
          <Tag className="w-72 h-72 text-amber-500 stroke-[0.5]" />
        </div>
      </div>

      <div id="katalog-mulai" className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Cari batik, kemeja, celana, jaket..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-800 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-800/20 focus:border-neutral-600 transition-all"
            id="input-cari-produk"
          />
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-neutral-400" />
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium transition-all ${
              showFilters 
                ? 'bg-neutral-900 border-neutral-950 text-white shadow-sm' 
                : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
            }`}
            id="btn-toggle-filter"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
            {priceRange < 400000 && (
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-white border border-neutral-200 text-neutral-700 px-3 py-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-neutral-800/20"
            id="select-sorting"
          >
            <option value="latest">Terbaru</option>
            <option value="price-low">Harga: Rendah ke Tinggi</option>
            <option value="price-high">Harga: Tinggi ke Rendah</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Advanced Filter Panel */}
      {showFilters && (
        <div className="mb-6 p-4 bg-neutral-50 rounded-2xl border border-neutral-200/85 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-2">
              Kategori Busana
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-neutral-900 text-white shadow-sm'
                      : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                  id={`btn-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-neutral-700">
                Batas Harga Maksimal
              </label>
              <span className="text-xs font-mono font-bold text-neutral-900">
                Rp {priceRange.toLocaleString('id-ID')}
              </span>
            </div>
            <input
              type="range"
              min="50000"
              max="400000"
              step="10000"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
              id="slider-harga"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 font-mono mt-1">
              <span>Rp 50.000</span>
              <span>Rp 400.000</span>
            </div>
          </div>
        </div>
      )}

      {/* Categories Horizontal Tabs */}
      {!showFilters && (
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 -mx-4 px-4 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-neutral-950 text-white shadow-md'
                  : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border border-neutral-100'
              }`}
              id={`tab-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Grid Produk */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
          <SlidersHorizontal className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <h3 className="font-display font-semibold text-neutral-700 mb-1">
            Tidak ditemukan produk yang cocok
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mx-auto">
            Cobalah untuk membersihkan filter atau memasukkan kata pencarian lain.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Semua');
              setPriceRange(400000);
            }}
            className="mt-4 px-4 py-2 bg-neutral-900 text-white text-xs font-medium rounded-xl hover:bg-neutral-800 transition-colors"
            id="btn-reset-filter"
          >
            Hapus Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelectProduct(p)}
              className="group bg-white rounded-2xl border border-neutral-100 overflow-hidden cursor-pointer hover:shadow-md transition-all duration-300 flex flex-col h-full"
              id={`card-product-${p.id}`}
            >
              {/* Product Image Cover */}
              <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Promo / New Badges */}
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
                  {p.isNew && (
                    <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                      New
                    </span>
                  )}
                  {p.isBestSeller && (
                    <span className="bg-amber-500 text-neutral-950 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                      Best Seller
                    </span>
                  )}
                </div>

                {/* Cover detail button on hover */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white text-xs font-medium block text-center">
                    Lihat Pilihan
                  </span>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4 flex flex-col flex-1">
                <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-widest mb-1 block">
                  {p.category}
                </span>
                <h3 className="font-display font-semibold text-xs md:text-sm text-neutral-800 group-hover:text-amber-800 transition-colors line-clamp-2 mb-1.5">
                  {p.name}
                </h3>
                
                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-[11px] font-bold text-neutral-700">
                    {p.rating.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    ({p.reviewsCount})
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between pt-2 border-t border-neutral-50">
                  <span className="font-mono text-xs md:text-sm font-bold text-neutral-950">
                    Rp {p.price.toLocaleString('id-ID')}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    p.stock > 0 
                      ? 'bg-neutral-100 text-neutral-600' 
                      : 'bg-rose-100 text-rose-600 font-medium'
                  }`}>
                    {p.stock > 0 ? `Stok ${p.stock}` : 'Habis'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
