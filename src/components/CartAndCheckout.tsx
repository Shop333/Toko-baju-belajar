import React, { useState, useMemo } from 'react';
import { CartItem, ShippingAddress, ShippingMethod, Order } from '../types';
import { ShoppingBag, X, ArrowRight, ShieldCheck, Trash2, Ticket, ChevronRight, CheckCircle, MapPin, Truck, CreditCard } from 'lucide-react';

interface CartAndCheckoutProps {
  cartItems: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onOrderCreated: (order: Order) => void;
  onClearCart: () => void;
}

const SHIPPING_METHODS: ShippingMethod[] = [
  { provider: 'Regular (J&T Express)', cost: 15000, duration: '2-3 Hari' },
  { provider: 'Express (Sicepat Best)', cost: 22000, duration: '1 Hari' },
  { provider: 'Ekonomis (JNE Oke)', cost: 12000, duration: '3-5 Hari' },
  { provider: 'Instan GoSend / Grab', cost: 35000, duration: '3 Jam' }
];

export default function CartAndCheckout({
  cartItems,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderCreated,
  onClearCart
}: CartAndCheckoutProps) {
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  // Form Fields
  const [address, setAddress] = useState<ShippingAddress>({
    name: '',
    phone: '',
    street: '',
    city: '',
    postalCode: ''
  });
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethod>(SHIPPING_METHODS[0]);
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [finishedOrder, setFinishedOrder] = useState<Order | null>(null);

  // Totals calculations
  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }, [cartItems]);

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Math.round(subtotal * (appliedPromo.discountPercent / 100));
  }, [subtotal, appliedPromo]);

  const total = useMemo(() => {
    return subtotal - discount + selectedShipping.cost;
  }, [subtotal, discount, selectedShipping]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');
    
    const formatted = promoCode.toUpperCase().trim();
    if (formatted === 'NUSANTARA10') {
      setAppliedPromo({ code: 'NUSANTARA10', discountPercent: 10 });
      setPromoSuccess('Promo NUSANTARA10 berhasil digunakan! Diskon 10%');
    } else if (formatted === 'STYLISTRARA') {
      setAppliedPromo({ code: 'STYLISTRARA', discountPercent: 15 });
      setPromoSuccess('Promo STYLISTRARA spesial AI digunakan! Diskon 15%');
    } else if (formatted === 'GRATISONGKIR' || formatted === 'FREE') {
      setAppliedPromo({ code: formatted, discountPercent: 5 }); // 5% off + flat discount suggestion
      setPromoSuccess(`Kupon ${formatted} sukses diaktifkan!`);
    } else {
      setPromoError('Kode promo tidak valid atau kadaluarsa.');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.name || !address.phone || !address.street || !address.city || !address.postalCode) {
      alert('Mohon lengkapi seluruh formulir data pengiriman Anda.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          shippingAddress: address,
          shippingMethod: selectedShipping,
          paymentMethod,
          promoCode: appliedPromo?.code || "",
          subtotal,
          shippingCost: selectedShipping.cost,
          discount,
          total,
          notes
        })
      });

      if (!response.ok) {
        throw new Error('Gagal memproses pesanan di server.');
      }

      const data = await response.json();
      if (data.success && data.order) {
        setFinishedOrder(data.order);
        onOrderCreated(data.order);
        onClearCart();
      } else {
        alert(data.error || 'Terjadi kesalahan sistem pengolahan order.');
      }
    } catch (err: any) {
      console.error(err);
      alert('Koneksi bermasalah. Gagal checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof ShippingAddress, value: string) => {
    setAddress(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Render on order success screen
  if (finishedOrder) {
    return (
      <div className="bg-neutral-50 min-h-screen py-10 px-4 flex items-center justify-center animate-fadeIn">
        <div className="bg-white max-w-lg w-full rounded-2xl border border-neutral-100 p-6 md:p-8 text-center shadow-lg">
          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4 stroke-[1.5]" />
          <h2 className="font-display text-2xl font-bold text-neutral-900 mb-2">
            Pesanan Berhasil Dibuat!
          </h2>
          <p className="text-xs text-neutral-500 mb-6">
            Terima kasih telah berbelanja pakaian Nusantara di butik modern kami. Simpan kode pelacakan order Anda di bawah ini.
          </p>

          <div className="bg-neutral-50 rounded-xl p-4 mb-6 text-left border border-neutral-100">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-xs text-neutral-400">ID Pesanan:</span>
              <span className="text-xs font-bold font-mono text-neutral-900">{finishedOrder.id}</span>
            </div>
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-xs text-neutral-400">Total Pembayaran:</span>
              <span className="text-xs font-extrabold text-amber-900 font-mono">
                Rp {finishedOrder.total.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-xs text-neutral-400">Metode Pembayaran:</span>
              <span className="text-xs font-semibold text-neutral-800">{finishedOrder.paymentMethod}</span>
            </div>
            <hr className="border-neutral-200/60 my-2" />
            <div className="text-[11px] text-neutral-500 leading-relaxed mt-1 bg-amber-500/5 p-2 rounded border border-amber-500/10">
              {finishedOrder.paymentMethod === 'Transfer Bank' ? (
                <span><strong>Instruksi Transfer:</strong> Silakan transfer penuh ke rekening <strong>BCA 8830-5125-99</strong> a/n Butik Nusantara. Konfirmasi otomatis akan terbaca di sistem dalam maksimal 1-2 jam.</span>
              ) : (
                <span>Instruksi pembayaran QRIS / e-Wallet telah dikirimkan secara langsung. Pesanan Anda diproses dengan status: <strong>{finishedOrder.status}</strong>.</span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium py-3 rounded-xl text-xs transition"
            id="btn-goto-main"
          >
            Lanjutkan Belanja Busana
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 px-4 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Proses Belanja</span>
            <h1 className="font-display text-2xl font-black text-neutral-900 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-neutral-800" />
              {isCheckoutMode ? 'Formulir Checkout Pesanan' : 'Tas Keranjang Belanja'}
            </h1>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-200 text-neutral-500 rounded-full transition-colors"
            id="btn-close-cart-page"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white text-center py-20 rounded-2xl border border-neutral-100 shadow-sm max-w-md mx-auto">
            <ShoppingBag className="w-14 h-14 text-neutral-200 mx-auto mb-4" />
            <h3 className="font-display text-lg font-bold text-neutral-800 mb-1">
              Keranjangmu Kosong Melompong
            </h3>
            <p className="text-xs text-neutral-400 mb-6 max-w-xs mx-auto px-4">
              Silakan mampir ke katalog baju modern kami untuk memadupadankan fashion Nusantara kesukaanmu.
            </p>
            <button
              onClick={onClose}
              className="bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition"
              id="btn-visit-catalog"
            >
              Belanja Sekarang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Bagian Kiri: List Barang / Form Pengiriman */}
            <div className="lg:col-span-7 space-y-4">
              {!isCheckoutMode ? (
                // MODE: TAMPILAN KERANJANG BELANJA
                <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                    <span className="text-xs font-bold text-neutral-800">Daftar Busana ({cartItems.length} Item)</span>
                    <button
                      onClick={onClearCart}
                      className="text-xs text-neutral-400 hover:text-rose-600 transition-colors"
                      id="btn-clear-all-cart"
                    >
                      Kosongkan Keranjang
                    </button>
                  </div>

                  <div className="divide-y divide-neutral-100">
                    {cartItems.map((item) => (
                      <div key={item.id} className="py-4 flex gap-4 items-center">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-16 h-20 rounded-xl object-cover border border-neutral-100 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-display font-bold text-xs md:text-sm text-neutral-800 line-clamp-1">
                            {item.product.name}
                          </h4>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            Ukuran: <strong className="text-neutral-700">{item.selectedSize}</strong> | Warna: <strong className="text-neutral-700">{item.selectedColor}</strong>
                          </p>
                          <span className="text-xs font-mono font-bold text-neutral-950 block mt-1">
                            Rp {item.product.price.toLocaleString('id-ID')}
                          </span>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50">
                            <button
                              onClick={() => onUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                              className="px-2 py-0.5 text-xs font-bold hover:bg-neutral-200"
                              id={`btn-cart-${item.id}-minus`}
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-mono font-bold text-neutral-700">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQty(item.id, Math.min(item.product.stock, item.quantity + 1))}
                              className="px-2 py-0.5 text-xs font-bold hover:bg-neutral-200"
                              id={`btn-cart-${item.id}-plus`}
                            >
                              +
                            </button>
                          </div>
                          
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1 text-neutral-400 hover:text-rose-600"
                            id={`btn-remove-${item.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-amber-500/5 rounded-xl p-3 border border-amber-500/10 flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Butik Nusantara memberikan jaminan kualitas bahan pakaian terbaik dengan bahan 100% katun & linen terverifikasi. Kami melayani tukar size gratis jika kekecilan!
                    </p>
                  </div>
                </div>
              ) : (
                // MODE: FORM CHECKOUT PENGIRIMAN
                <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                  {/* Alamat Pengiriman */}
                  <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
                    <h3 className="font-display font-semibold text-neutral-800 text-sm flex items-center gap-2 pb-2 border-b border-neutral-100">
                      <MapPin className="w-4 h-4 text-neutral-700" />
                      Detail Tujuan Pengiriman
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          Nama Lengkap Penerima
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Andi Wijaya"
                          value={address.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs focus:ring-1 focus:ring-neutral-800"
                          id="input-address-name"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          Nomor WhatsApp Aktif
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="Contoh: 081234567890"
                          value={address.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs"
                          id="input-address-phone"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          Alamat Lengkap (Jalan, No Rumah, RT/RW, Kelurahan, Kecamatan)
                        </label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Nama Jalan, Perumahan, Blok, No. Rumah, RT/RW, Kelurahan, Kecamatan"
                          value={address.street}
                          onChange={(e) => handleInputChange('street', e.target.value)}
                          className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs"
                          id="input-address-street"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          Kota / Kabupaten
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Jakarta Pusat atau Bandung"
                          value={address.city}
                          onChange={(e) => handleInputChange('city', e.target.value)}
                          className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs"
                          id="input-address-city"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                          Kode Pos
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Masukkan 5 angka"
                          value={address.postalCode}
                          onChange={(e) => handleInputChange('postalCode', e.target.value)}
                          className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs font-mono"
                          id="input-address-postal"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Kurir Ekspedisi */}
                  <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
                    <h3 className="font-display font-semibold text-neutral-800 text-sm flex items-center gap-2 pb-2 border-b border-neutral-100">
                      <Truck className="w-4 h-4 text-neutral-700" />
                      Pilihan Kurir & Ongkos Kirim (Ongkir)
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {SHIPPING_METHODS.map((method) => (
                        <div
                          key={method.provider}
                          onClick={() => setSelectedShipping(method)}
                          className={`p-3 border rounded-xl cursor-pointer transition-all flex items-center justify-between ${
                            selectedShipping.provider === method.provider
                              ? 'border-neutral-900 bg-neutral-950 text-white shadow-sm'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                          id={`btn-courier-${method.provider.replace(/\s+/g, '-')}`}
                        >
                          <div>
                            <p className="text-xs font-bold">{method.provider}</p>
                            <p className="text-[10px] opacity-70">Estimasi: {method.duration}</p>
                          </div>
                          <span className="font-mono text-xs font-bold">
                            Rp {method.cost.toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Metode Pembayaran */}
                  <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
                    <h3 className="font-display font-semibold text-neutral-800 text-sm flex items-center gap-2 pb-2 border-b border-neutral-100">
                      <CreditCard className="w-4 h-4 text-neutral-700" />
                      Pilih Cara Pembayaran
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {['Transfer Bank', 'GoPay', 'OVO/Dana', 'Kartu Kredit'].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2 px-3 border rounded-xl text-center text-xs font-semibold transition-all ${
                            paymentMethod === method
                              ? 'border-neutral-950 bg-neutral-950 text-white shadow-sm'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                          }`}
                          id={`btn-payment-${method.replace(/\s+/g, '-')}`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                        Catatan Pengiriman Tambahan (Opsional)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Titipkan di pos satpam, atau warna kancing cadangan..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3.5 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs"
                        id="input-delivery-notes"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Bagian Kanan: Ringkasan Belanja / Voucher Promo */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
                <h3 className="font-display font-semibold text-neutral-850 text-sm pb-2 border-b border-neutral-100">
                  Ringkasan Harga Belanja
                </h3>

                {/* Voucher Code Form */}
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Masukkan Kupon Baju"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full pl-8 pr-2 py-2 border border-neutral-200 rounded-xl text-neutral-800 text-xs focus:ring-1 focus:ring-neutral-800"
                      id="input-coupon-code"
                    />
                    <Ticket className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-neutral-400" />
                  </div>
                  <button
                    type="submit"
                    className="bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 transition"
                    id="btn-apply-coupon"
                  >
                    Gunakan
                  </button>
                </form>

                <p className="text-[10px] text-neutral-400 leading-normal">
                  💡 Tips: Coba masukkan kupon <strong>NUSANTARA10</strong> (Diskon 10%) atau minta kupon styling rahasia di obrolan Rara AI Stylist <strong>STYLISTRARA</strong> (Diskon 15%)!
                </p>

                {promoError && <p className="text-red-600 text-[11px] font-medium">{promoError}</p>}
                {promoSuccess && <p className="text-emerald-600 text-[11px] font-bold">{promoSuccess}</p>}

                {/* Price calculations breakdown */}
                <div className="space-y-2.5 pt-2">
                  <div className="flex justify-between text-xs text-neutral-500">
                    <span>Subtotal Produk</span>
                    <span className="font-mono font-medium text-neutral-850">
                      Rp {subtotal.toLocaleString('id-ID')}
                    </span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600">
                      <span>Diskon Promo Kupon</span>
                      <span className="font-mono font-bold">
                        - Rp {discount.toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}

                  {isCheckoutMode && (
                    <div className="flex justify-between text-xs text-neutral-500">
                      <span>Ongkos Kirim ({selectedShipping.provider.split(' ')[0]})</span>
                      <span className="font-mono font-medium text-neutral-850">
                        Rp {selectedShipping.cost.toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}

                  <hr className="border-neutral-100 my-2" />

                  <div className="flex justify-between text-xs font-bold text-neutral-900 pt-1.5">
                    <span className="text-sm">Total Tagihan</span>
                    <span className="font-mono text-base font-black text-amber-950">
                      Rp {total.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {isCheckoutMode ? (
                  <button
                    onClick={handleCheckoutSubmit}
                    disabled={isSubmitting}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-3 px-4 rounded-xl text-xs md:text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-50"
                    id="btn-confirm-and-pay"
                  >
                    {isSubmitting ? 'Sedang Memproses Pesanan...' : '🚀 Buat Pesanan Sekarang'}
                  </button>
                ) : (
                  <button
                    onClick={() => setIsCheckoutMode(true)}
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-semibold py-3 px-4 rounded-xl text-xs md:text-sm flex items-center justify-center gap-2 transition-all shadow-md"
                    id="btn-proceed-to-checkout"
                  >
                    Lanjut Pengiriman & Checkout
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {isCheckoutMode && (
                  <button
                    type="button"
                    onClick={() => setIsCheckoutMode(false)}
                    className="w-full text-center text-xs text-neutral-400 hover:text-neutral-700 py-1 transition-colors"
                    id="btn-back-to-cart-step"
                  >
                    Kembali Ubah Keranjang
                  </button>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
