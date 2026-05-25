import React, { useState } from 'react';
import { Product, CartItem } from '../types';
import { Star, ShieldCheck, Truck, RefreshCw, ShoppingBag, ArrowLeft, Heart, Check } from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (cartItem: CartItem) => void;
  onOpenStylist: () => void;
}

export default function ProductDetail({ product, onBack, onAddToCart, onOpenStylist }: ProductDetailProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Default');
  const [quantity, setQuantity] = useState(1);
  const [favorited, setFavorited] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;

    // Composite ID to prevent grouping of different sizes/colors into the same cart entry
    const id = `${product.id}-${selectedSize}-${selectedColor}`;
    
    onAddToCart({
      id,
      product,
      selectedSize,
      selectedColor,
      quantity
    });

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2000);
  };

  return (
    <div className="w-full">
      {/* Tombol Back */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-6 font-medium text-xs transition-colors"
        id="btn-back-to-catalog"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Katalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bg-white p-4 md:p-8 rounded-2xl border border-neutral-100">
        
        {/* Kolom Kiri: Galeri Foto */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[3/4] bg-neutral-50 rounded-2xl overflow-hidden border border-neutral-100 shadow-sm">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.isNew && (
                <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider">
                  New Origin
                </span>
              )}
              {product.isBestSeller && (
                <span className="bg-amber-500 text-neutral-950 text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-wider">
                  Terlaris
                </span>
              )}
            </div>
          </div>
          <p className="text-[10px] text-center text-neutral-400 mt-2">
            *Warna produk dapat sedikit berbeda karena efek pencahayaan studio.
          </p>
        </div>

        {/* Kolom Kanan: Detail & Konfigurasi Pembelian */}
        <div className="lg:col-span-7 flex flex-col">
          <span className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1.5">
            {product.category}
          </span>
          <h1 className="font-display text-2xl font-bold text-neutral-900 tracking-tight leading-snug mb-2">
            {product.name}
          </h1>

          {/* Review Stats */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-neutral-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-neutral-700 font-mono">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-neutral-400">|</span>
            <span className="text-xs text-neutral-500 hover:underline cursor-pointer">
              {product.reviewsCount} Ulasan Terverifikasi
            </span>
          </div>

          {/* Pricing */}
          <div className="p-4 bg-neutral-50 rounded-xl mb-6">
            <p className="text-[10px] text-neutral-400 uppercase tracking-wider mb-0.5">Harga Terbaik</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl md:text-2xl font-black text-neutral-900">
                Rp {product.price.toLocaleString('id-ID')}
              </span>
              <span className="text-[10px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">
                Hemat Rp30.000
              </span>
            </div>
          </div>

          {/* Deskripsi */}
          <div className="mb-6">
            <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              Deskripsi Produk
            </h3>
            <p className="text-xs md:text-sm text-neutral-600 leading-relaxed">
              {product.description}
            </p>
          </div>

          <hr className="border-neutral-100 my-2" />

          {/* Size Selector */}
          <div className="my-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-neutral-700">Pilih Ukuran (Size)</span>
              <button 
                onClick={onOpenStylist}
                className="text-[10px] text-amber-700 hover:underline font-medium"
              >
                Bingung ukuran? Tanya Rara AI Stylist
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[44px] h-10 border rounded-xl text-xs font-medium transition-all ${
                    selectedSize === sz
                      ? 'bg-neutral-950 border-neutral-950 text-white shadow-sm'
                      : 'bg-white border-neutral-200 text-neutral-800 hover:bg-neutral-50'
                  }`}
                  id={`btn-size-${sz}`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="my-4">
            <span className="text-xs font-semibold text-neutral-700 block mb-2">Pilih Varian Warna</span>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-3.5 py-2 border rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                    selectedColor === color
                      ? 'bg-neutral-950 border-neutral-950 text-white shadow-sm'
                      : 'bg-white border-neutral-200 text-neutral-800 hover:bg-neutral-50'
                  }`}
                  id={`btn-color-${color.replace(/\s+/g, '-')}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-neutral-300" style={{
                    backgroundColor: color.toLowerCase().includes('navy') ? '#1e3a8a' :
                                    color.toLowerCase().includes('hitam') || color.toLowerCase().includes('charcoal') ? '#171717' :
                                    color.toLowerCase().includes('hijau') || color.toLowerCase().includes('sage') ? '#84a98c' :
                                    color.toLowerCase().includes('putih') || color.toLowerCase().includes('white') ? '#ffffff' :
                                    color.toLowerCase().includes('mustard') || color.toLowerCase().includes('brown') ? '#d97706' :
                                    color.toLowerCase().includes('pink') ? '#ec4899' :
                                    color.toLowerCase().includes('blue') ? '#3b82f6' : '#d4d4d4'
                  }}></span>
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Stock and Quantity */}
          <div className="my-4 flex items-center justify-between gap-4 p-3 bg-neutral-50 rounded-xl">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-neutral-700">Kuantitas</span>
              <span className={`text-[10px] ${product.stock <= 5 ? 'text-red-600 font-bold' : 'text-neutral-500'}`}>
                Sisa Stok: {product.stock} pcs
              </span>
            </div>
            
            <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-white">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={product.stock <= 0}
                className="px-3 py-1 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-sm font-bold transition-colors disabled:opacity-50"
                id="btn-qty-minus"
              >
                -
              </button>
              <span className="px-4 py-1 text-xs font-bold text-neutral-800 font-mono w-10 text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={product.stock <= 0 || quantity >= product.stock}
                className="px-3 py-1 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-sm font-bold transition-colors disabled:opacity-50"
                id="btn-qty-plus"
              >
                +
              </button>
            </div>
          </div>

          {/* Form Actions (Add to Cart / Buy Now) */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`flex-1 min-h-[46px] rounded-xl font-medium text-xs md:text-sm flex items-center justify-center gap-2 transition-all ${
                product.stock <= 0
                  ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                  : addedSuccess
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-neutral-900 border border-neutral-900 hover:bg-neutral-800 text-white shadow-md'
              }`}
              id="btn-add-to-cart"
            >
              {addedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Berhasil Masuk Keranjang!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  {product.stock <= 0 ? 'Stok Busana Habis' : 'Masukkan Keranjang'}
                </>
              )}
            </button>

            <button
              onClick={() => setFavorited(!favorited)}
              className={`px-4 py-3 rounded-xl border transition-all flex items-center justify-center ${
                favorited 
                  ? 'bg-rose-50 border-rose-200 text-rose-500' 
                  : 'bg-white border-neutral-200 text-neutral-500 hover:bg-neutral-50'
              }`}
              id="btn-toggle-favorite"
            >
              <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Jaminan Butik */}
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-6">
            <div className="text-center">
              <ShieldCheck className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-neutral-700">100% Produk Ori</p>
              <p className="text-[9px] text-neutral-400">Garansi Butik Nusantara</p>
            </div>
            <div className="text-center">
              <Truck className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-neutral-700">Pengiriman Cepat</p>
              <p className="text-[9px] text-neutral-400">Kirim Seluruh Indonesia</p>
            </div>
            <div className="text-center">
              <RefreshCw className="w-5 h-5 text-neutral-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-neutral-700">7 Hari Tukar Ukuran</p>
              <p className="text-[9px] text-neutral-400">Syarat & Ketentuan Berlaku</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
