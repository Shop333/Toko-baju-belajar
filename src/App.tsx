import React, { useState, useEffect } from 'react';
import { Product, CartItem, Order } from './types';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import CartAndCheckout from './components/CartAndCheckout';
import AIStylistChat from './components/AIStylistChat';
import AdminDashboard from './components/AdminDashboard';
import { ShoppingBag, Sparkles, LayoutDashboard, Shirt, Info, RefreshCw, X, MessageSquare, Menu } from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Navigation & Views
  const [activeView, setActiveView] = useState<'catalog' | 'detail' | 'cart' | 'admin'>('catalog');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isStylistOpen, setIsStylistOpen] = useState(false);
  
  // UI Toast list
  const [toasts, setToasts] = useState<{ id: string; text: string }[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load backend statistics
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (err) {
      console.error("Gagal memuat produk dari server:", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Gagal memuat orders dari server:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    
    // Load local cart if present
    const savedCart = localStorage.getItem('nusantara_style_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  // Save cart to localStorage on change
  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('nusantara_style_cart', JSON.stringify(newCart));
  };

  const addToast = (text: string) => {
    const id = String(Date.now());
    setToasts(prev => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Cart operations
  const handleAddToCart = (item: CartItem) => {
    const existingIndex = cart.findIndex(c => c.id === item.id);
    if (existingIndex !== -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += item.quantity;
      saveCart(updated);
    } else {
      saveCart([...cart, item]);
    }
    addToast(`🛒 ${item.product.name} (${item.selectedSize}) masuk keranjang!`);
  };

  const handleUpdateQty = (cartItemId: string, newQty: number) => {
    const updated = cart.map(item => {
      if (item.id === cartItemId) {
        return { ...item, quantity: newQty };
      }
      return item;
    });
    saveCart(updated);
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    const updated = cart.filter(item => item.id !== cartItemId);
    saveCart(updated);
    addToast('🗑️ Barang dihapus dari tas keranjang.');
  };

  const handleClearCart = () => {
    saveCart([]);
  };

  const handleOrderCreated = (newOrder: Order) => {
    // Add newly created order immediately in state to reflect in admin dashboard
    setOrders(prev => [newOrder, ...prev]);
    // Refresh products since stocks were deducted
    fetchProducts();
    addToast(`🎉 Pesanan ${newOrder.id} sukses dikirim ke kurir!`);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveView('detail');
    // Auto-scroll to top of product detail
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col font-sans select-none antialiased">
      
      {/* Toast Notifikasi */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="bg-neutral-900 border border-neutral-800 text-white rounded-xl shadow-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 max-w-sm animate-slideLeft pointer-events-auto"
          >
            {toast.text}
          </div>
        ))}
      </div>

      {/* Premium Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-150 backdrop-blur-md bg-white/95 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div
            onClick={() => { setActiveView('catalog'); setSelectedProduct(null); }}
            className="flex items-center gap-2.5 cursor-pointer"
            id="brand-logo"
          >
            <div className="w-9 h-9 rounded-xl bg-neutral-950 flex items-center justify-center text-white scale-95 hover:scale-100 transition-transform">
              <Shirt className="w-5 h-5 text-amber-500 stroke-[1.5]" />
            </div>
            <div>
              <span className="font-display font-black text-sm md:text-base text-neutral-950 uppercase tracking-tight block">
                Nusantara <span className="text-amber-700">Style</span>
              </span>
              <span className="text-[9px] text-neutral-400 font-mono tracking-widest block -mt-1 uppercase">Batik & Modern Wear</span>
            </div>
          </div>

          {/* Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-neutral-600">
            <button
              onClick={() => { setActiveView('catalog'); setSelectedProduct(null); }}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeView === 'catalog' || activeView === 'detail'
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'hover:bg-neutral-50 hover:text-neutral-900'
              }`}
              id="header-nav-katalog"
            >
              Etalase Busana
            </button>
            
            <button
              onClick={() => setIsStylistOpen(true)}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                isStylistOpen
                  ? 'bg-amber-100 text-amber-900 font-bold'
                  : 'hover:bg-amber-500/10 text-neutral-700 hover:text-amber-800'
              }`}
              id="header-nav-stylist"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Tanya AI Stylist Rara
            </button>

            <button
              onClick={() => setActiveView('admin')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                activeView === 'admin'
                  ? 'bg-neutral-900 text-white shadow-sm'
                  : 'hover:bg-neutral-50 hover:text-neutral-900'
              }`}
              id="header-nav-admin"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Panel Admin & Kurir
            </button>
          </nav>

          {/* Keranjang & Handphone Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveView('cart')}
              className={`relative p-3.5 rounded-full transition-all flex items-center justify-center ${
                activeView === 'cart'
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'bg-neutral-50 border border-neutral-150 text-neutral-700 hover:bg-neutral-100'
              }`}
              id="header-btn-cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-neutral-950 font-black font-mono text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-neutral-50 border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
              id="btn-mobile-menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-150 bg-white py-3 px-4 flex flex-col gap-2.5 animate-slideDown">
            <button
              onClick={() => { setActiveView('catalog'); setSelectedProduct(null); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-3 hover:bg-neutral-50 rounded-lg text-xs font-bold text-neutral-700"
              id="mob-nav-katalog"
            >
              Etalase Busana
            </button>
            <button
              onClick={() => { setIsStylistOpen(true); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg text-xs font-extrabold text-amber-900 flex items-center gap-2"
              id="mob-nav-stylist"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              Konsultasi AI Stylist (Rara)
            </button>
            <button
              onClick={() => { setActiveView('admin'); setMobileMenuOpen(false); }}
              className="w-full text-left py-2 px-3 hover:bg-neutral-50 rounded-lg text-xs font-bold text-neutral-700 flex items-center gap-2"
              id="mob-nav-admin"
            >
              <LayoutDashboard className="w-4 h-4 text-neutral-500" />
              Kelola Dashboard Penjualan
            </button>
          </div>
        )}
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex gap-8 items-start relative">
        <div className="flex-1 min-w-0">
          {activeView === 'catalog' && (
            <ProductCatalog
              products={products}
              onSelectProduct={handleSelectProduct}
              onOpenStylist={() => setIsStylistOpen(true)}
            />
          )}

          {activeView === 'detail' && selectedProduct && (
            <ProductDetail
              product={selectedProduct}
              onBack={() => { setActiveView('catalog'); setSelectedProduct(null); }}
              onAddToCart={handleAddToCart}
              onOpenStylist={() => setIsStylistOpen(true)}
            />
          )}

          {activeView === 'cart' && (
            <CartAndCheckout
              cartItems={cart}
              onClose={() => setActiveView('catalog')}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveCartItem}
              onOrderCreated={handleOrderCreated}
              onClearCart={handleClearCart}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              products={products}
              orders={orders}
              onRefreshProducts={fetchProducts}
              onRefreshOrders={fetchOrders}
            />
          )}
        </div>

        {/* AI Stylist Dialogue Panel (Floating Sidebar Side-by-Side on Desktop) */}
        {isStylistOpen && (
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl h-screen md:sticky md:top-24 md:h-[calc(100vh-120px)] md:z-20 md:w-96 md:shrink-0">
            <AIStylistChat
              products={products}
              onClose={() => setIsStylistOpen(false)}
              onSelectProduct={handleSelectProduct}
            />
          </div>
        )}
      </main>

      {/* Persistent Floating Chat Trigger (When chat drawer is closed) */}
      {!isStylistOpen && (
        <button
          onClick={() => {
            setIsStylistOpen(true);
            addToast('✨ Rara siap padu padan gaya kencang!');
          }}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-neutral-900 to-amber-950 text-white rounded-2xl p-4 shadow-2xl hover:scale-105 active:scale-95 flex items-center gap-2.5 transition-all text-xs font-bold ring-4 ring-white"
          id="btn-floating-stylist-trigger"
        >
          <div className="relative">
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          </div>
          Tanya AI Stylist Rara ✨
        </button>
      )}

      {/* Premium Footer */}
      <footer className="bg-white border-t border-neutral-150 py-10 mt-auto text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="space-y-2">
            <h4 className="font-display font-black text-neutral-900 uppercase">Nusantara Style Butik</h4>
            <p className="text-neutral-400 leading-relaxed max-w-xs mx-auto md:mx-0">
              Pelopor busana batik modern dan wastra terkurasi asli Indonesia. Menggabungkan estetika warisan budaya dengan kenyamanan kasual masa kini.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-display font-bold text-neutral-800 uppercase">Jaminan Kepuasan Pelanggan</h4>
            <p className="leading-relaxed">
              📍 Pengiriman express ke seluruh wilayah Nusantara.<br/>
              🔄 Garansi ganti ukuran baju jika tidak pass dalam 7 hari kerja.<br/>
              🔑 Keamanan data transaksi 100% terenkripsi di server kami.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-display font-bold text-neutral-800 uppercase">Hubungi Support Kami</h4>
            <p className="leading-relaxed">
              💬 Hubungi CS WhatsApp: <strong>0812-9988-1502</strong> (Senin - Minggu jam 08:00 - 21:00).<br/>
              📩 Email: <strong>support@nusantarastyle.co.id</strong>
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-neutral-100 text-center font-mono text-[10px] text-neutral-400">
          © {new Date().getFullYear()} Nusantara Style Limited. All rights reserved. Made for Indonesian Fashion Connoisseur.
        </div>
      </footer>

    </div>
  );
}
