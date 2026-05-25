import React, { useState, useEffect } from 'react';
import { Product, Order } from '../types';
import { Plus, Edit2, Trash2, Check, RotateCcw, Package, DollarSign, ListOrdered, FileEdit, Truck, X } from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  onRefreshProducts: () => void;
  onRefreshOrders: () => void;
}

export default function AdminDashboard({
  products,
  orders,
  onRefreshProducts,
  onRefreshOrders
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [isResetting, setIsResetting] = useState(false);

  // Form State for Products
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Resi/Tracking State for Orders
  const [writingResiOrderId, setWritingResiOrderId] = useState<string | null>(null);
  const [resiText, setResiText] = useState('');

  // Calculations for KPI Summary
  const totalSalesRevenue = orders
    .filter(o => o.status !== 'Dibatalkan')
    .reduce((acc, o) => acc + o.total, 0);

  const pendingPayments = orders
    .filter(o => o.status === 'Menunggu Pembayaran')
    .length;

  const processedOrders = orders
    .filter(o => o.status === 'Diproses')
    .length;

  const handleResetDatabase = async () => {
    if (!confirm('Apakah Anda yakin ingin menyetel ulang database produk butik ke setelan default?')) return;
    setIsResetting(true);
    try {
      const res = await fetch('/api/products/reset', { method: 'POST' });
      if (res.ok) {
        onRefreshProducts();
        alert('Database produk berhasil disetel ulang ke default.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!editingProduct?.name || !editingProduct?.price || !editingProduct?.category) {
      setFormError('Nama, Kategori, dan Harga wajib diisi.');
      return;
    }

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setFormSuccess('Produk pakaian berhasil disimpan!');
        setEditingProduct(null);
        onRefreshProducts();
      } else {
        setFormError(data.error || 'Gagal menyimpan perubahan.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Koneksi internet bermasalah.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Apakah kamu yakin ingin menghapus produk pakaian ini dari rak toko?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onRefreshProducts();
      } else {
        alert('Gagal menghapus produk ini.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string, customResi?: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          resi: customResi
        })
      });

      if (response.ok) {
        onRefreshOrders();
        setWritingResiOrderId(null);
        setResiText('');
      } else {
        alert('Gagal memperbarui status order.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-100 p-4 md:p-8 shadow-sm">
      
      {/* KPI Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Total Pembelian</p>
            <p className="font-mono text-lg font-black text-neutral-900 mt-1">
              Rp {totalSalesRevenue.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Total Pesanan</p>
            <p className="font-mono text-lg font-black text-neutral-900 mt-1">
              {orders.length} Transaksi
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ListOrdered className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Menunggu Bayar</p>
            <p className="font-mono text-lg font-black text-amber-900 mt-1">
              {pendingPayments} Pembayaran
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Perlu Dikirim</p>
            <p className="font-mono text-lg font-black text-rose-900 mt-1">
              {processedOrders} Paket
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Admin Panel Header & Nav */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 mb-6 border-b border-neutral-100 gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-neutral-850">
            Sistem Management Butik
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Layanan pengelolaan katalog busana dan pemrosesan pesanan kurir nasional.
          </p>
        </div>

        {/* Reset & Quick Add */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResetDatabase}
            disabled={isResetting}
            className="flex items-center gap-1.5 px-3 py-2 border border-neutral-200 rounded-xl text-[11px] font-bold text-neutral-600 hover:bg-neutral-50 transition"
            id="btn-admin-reset-db"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Setel Ulang DB
          </button>

          <button
            onClick={() => setEditingProduct({
              name: '',
              price: 150000,
              category: 'Kaos',
              description: '',
              sizes: ['S', 'M', 'L', 'XL'],
              colors: ['Hitam', 'Putih'],
              stock: 10,
              image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
              isNew: true
            })}
            className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-[11px] font-bold shadow-sm transition"
            id="btn-admin-add-product"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Busana Baru
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-neutral-100 mb-6">
        <button
          onClick={() => { setActiveTab('products'); setEditingProduct(null); }}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition ${
            activeTab === 'products'
              ? 'border-neutral-900 text-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
          id="btn-tab-admin-products"
        >
          Etalase Produk ({products.length})
        </button>
        <button
          onClick={() => { setActiveTab('orders'); }}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition ${
            activeTab === 'orders'
              ? 'border-neutral-900 text-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
          id="btn-tab-admin-orders"
        >
          Daftar Invoice Pesanan ({orders.length})
        </button>
      </div>

      {/* Editing Form Overlay / Embedded Panel */}
      {editingProduct && (
        <div className="mb-8 p-6 bg-neutral-50 rounded-2xl border border-neutral-200 animate-fadeIn">
          <div className="flex justify-between items-center pb-4 mb-4 border-b border-neutral-200/60">
            <h3 className="font-display font-bold text-sm text-neutral-800">
              {editingProduct.id ? 'Edit Detail Busana' : 'Buat Item Busana Baru'}
            </h3>
            <button
              onClick={() => setEditingProduct(null)}
              className="text-neutral-400 hover:text-neutral-700"
              id="btn-cancel-product-form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Nama Produk Pakaian</label>
              <input
                type="text"
                required
                placeholder="Contoh: Kemeja Linen Premium"
                value={editingProduct.name || ''}
                onChange={(e) => setEditingProduct(p => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-white"
                id="form-product-name"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Kategori</label>
              <select
                value={editingProduct.category || 'Kaos'}
                onChange={(e) => setEditingProduct(p => ({ ...p, category: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-white"
                id="form-product-category"
              >
                <option value="Kaos">Kaos</option>
                <option value="Kemeja">Kemeja</option>
                <option value="Celana">Celana</option>
                <option value="Jaket">Jaket</option>
                <option value="Gaun">Gaun</option>
                <option value="Aksesoris">Aksesoris</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Harga (Rupiah)</label>
              <input
                type="number"
                required
                value={editingProduct.price || 0}
                onChange={(e) => setEditingProduct(p => ({ ...p, price: Number(e.target.value) }))}
                className="w-full px-3 py-2 border rounded-lg bg-white font-mono"
                id="form-product-price"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-neutral-700 mb-1">URL Foto Produk (Dari Unsplash dll.)</label>
              <input
                type="text"
                placeholder="Masukkan URL Gambar"
                value={editingProduct.image || ''}
                onChange={(e) => setEditingProduct(p => ({ ...p, image: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-white"
                id="form-product-image"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Stok Awal</label>
              <input
                type="number"
                value={editingProduct.stock === undefined ? 10 : editingProduct.stock}
                onChange={(e) => setEditingProduct(p => ({ ...p, stock: Number(e.target.value) }))}
                className="w-full px-3 py-2 border rounded-lg bg-white font-mono"
                id="form-product-stock"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block font-bold text-neutral-700 mb-1">Deskripsi & Bahan Pakaian</label>
              <textarea
                rows={3}
                placeholder="Tulis spesifikasi bahan kaku/lemes, gramasi ketebalan, rasa sejuk dipakai..."
                value={editingProduct.description || ''}
                onChange={(e) => setEditingProduct(p => ({ ...p, description: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg bg-white"
                id="form-product-desc"
              />
            </div>

            <div className="flex flex-wrap gap-4 items-center py-2 md:col-span-3">
              <label className="flex items-center gap-1.5 font-bold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!editingProduct.isNew}
                  onChange={(e) => setEditingProduct(p => ({ ...p, isNew: e.target.checked }))}
                  className="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                />
                Tandai Baru (New Label)
              </label>

              <label className="flex items-center gap-1.5 font-bold text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!editingProduct.isBestSeller}
                  onChange={(e) => setEditingProduct(p => ({ ...p, isBestSeller: e.target.checked }))}
                  className="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                />
                Tandai Terlaris (Best Seller Label)
              </label>
            </div>

            {formError && <p className="text-red-600 text-[11px] font-bold md:col-span-3">{formError}</p>}
            {formSuccess && <p className="text-emerald-600 text-[11px] font-bold md:col-span-3">{formSuccess}</p>}

            <div className="md:col-span-3 flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 border rounded-xl hover:bg-neutral-150 transition font-semibold"
                id="btn-form-cancel"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-neutral-900 text-white rounded-xl hover:bg-neutral-850 font-bold transition shadow-sm"
                id="btn-form-save"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Products: Render Stock Rows */}
      {activeTab === 'products' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-neutral-50 text-neutral-400 font-bold border-b border-neutral-100">
                <th className="py-3 px-4">Busana</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Harga</th>
                <th className="py-3 px-4">Stok Rak</th>
                <th className="py-3 px-4 text-center">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-150">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-8 h-10 rounded object-cover border"
                    />
                    <div>
                      <span className="font-bold text-neutral-850 block">{p.name}</span>
                      <span className="text-[10px] text-neutral-400 font-mono">ID: {p.id}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 bg-neutral-100 font-medium text-neutral-600 rounded">
                      {p.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-800">
                    Rp {p.price.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`font-mono font-bold ${p.stock <= 5 ? 'text-red-600' : 'text-neutral-700'}`}>
                      {p.stock} pcs
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setEditingProduct(p)}
                        className="p-1 px-2.5 bg-neutral-50 border hover:bg-neutral-100 text-neutral-600 rounded flex items-center gap-1"
                        id={`btn-edit-${p.id}`}
                      >
                        <Edit2 className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1 px-2 text-rose-50 border border-transparent bg-rose-50 hover:bg-rose-100 text-rose-600 rounded"
                        id={`btn-delete-${p.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab Orders: Render Live Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-neutral-400">
              Belum ada pesanan masuk dari pembeli.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-white border border-neutral-150 rounded-xl p-4 md:p-6 space-y-4"
                  id={`admin-order-card-${o.id}`}
                >
                  {/* Order Card Head */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-dashed border-neutral-100 gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-neutral-900">{o.id}</span>
                        <span className="text-[10px] text-neutral-400">
                          {new Date(o.createdAt).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <p className="text-[10px] text-neutral-500 mt-0.5">
                        Penerima: <strong className="text-neutral-700">{o.shippingAddress.name}</strong> ({o.shippingAddress.phone})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        o.status === 'Menunggu Pembayaran' ? 'bg-amber-100 text-amber-700' :
                        o.status === 'Diproses' ? 'bg-blue-100 text-blue-700' :
                        o.status === 'Dikirim' ? 'bg-indigo-100 text-indigo-700' :
                        o.status === 'Selesai' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {o.status}
                      </span>

                      {/* Dropdown status update of this transaction */}
                      <select
                        value={o.status}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="bg-neutral-50 text-[11px] font-medium border border-neutral-200 p-1 rounded focus:outline-none"
                        id={`select-status-${o.id}`}
                      >
                        <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                        <option value="Diproses">Diproses</option>
                        <option value="Dikirim">Dikirim</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Dibatalkan">Dibatalkan</option>
                      </select>
                    </div>
                  </div>

                  {/* Order details & Addresses */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-400 uppercase tracking-widest text-[9px]">Tujuan Pengiriman</span>
                      <p className="text-neutral-700 leading-normal">
                        {o.shippingAddress.street}, {o.shippingAddress.city}, {o.shippingAddress.postalCode}
                      </p>
                      <p className="text-neutral-400 text-[10px] italic">
                        Metode: {o.shippingMethod.provider} (Ongkir Rp {o.shippingMethod.cost.toLocaleString('id-ID')})
                      </p>
                    </div>

                    {/* Bought items */}
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-400 uppercase tracking-widest text-[9px]">Daftar Baju Dipesan</span>
                      <div className="space-y-1">
                        {o.items.map((item, id) => (
                          <div key={id} className="flex justify-between text-neutral-700">
                            <span>{item.product.name} ({item.selectedSize} - {item.selectedColor})</span>
                            <span className="font-bold shrink-0 text-neutral-900 font-mono">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                      {o.notes && (
                        <p className="text-amber-800 bg-amber-500/5 p-1 border border-amber-500/15 rounded text-[10px] mt-1">
                          Catatan: "{o.notes}"
                        </p>
                      )}
                    </div>

                    {/* Transaction breakdown & Resi assignment */}
                    <div className="space-y-2">
                      <div className="bg-neutral-50 p-2.5 rounded border border-neutral-100">
                        <div className="flex justify-between text-[10px] text-neutral-400">
                          <span>Subtotal Produk:</span>
                          <span className="font-mono">Rp {o.subtotal.toLocaleString('id-ID')}</span>
                        </div>
                        {o.discount > 0 && (
                          <div className="flex justify-between text-[10px] text-red-500">
                            <span>Diskon {o.promoCode && `(${o.promoCode})`}:</span>
                            <span className="font-mono">- Rp {o.discount.toLocaleString('id-ID')}</span>
                          </div>
                        )}
                        <hr className="my-1.5" />
                        <div className="flex justify-between font-bold text-neutral-950">
                          <span>Total Tagihan:</span>
                          <span className="font-mono">Rp {o.total.toLocaleString('id-ID')}</span>
                        </div>
                      </div>

                      {/* Resi Tracking Form */}
                      <div>
                        {o.resi ? (
                          <p className="text-[10px] text-indigo-700 bg-indigo-50/70 p-1.5 border border-indigo-200 rounded flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5" />
                            No. Resi: <strong className="font-mono">{o.resi}</strong>
                          </p>
                        ) : (
                          <div>
                            {writingResiOrderId === o.id ? (
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Masukkan No. Resi"
                                  value={resiText}
                                  onChange={(e) => setResiText(e.target.value)}
                                  className="px-2 py-1 border text-[10px] rounded flex-1"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdateOrderStatus(o.id, 'Dikirim', resiText)}
                                  className="bg-neutral-900 text-white px-2 py-1 rounded text-[10px] font-bold hover:bg-neutral-800"
                                >
                                  Kirim
                                </button>
                                <button
                                  onClick={() => setWritingResiOrderId(null)}
                                  className="px-1 border rounded text-neutral-500"
                                >
                                  X
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => { setWritingResiOrderId(o.id); setResiText(''); }}
                                className="text-[10px] text-neutral-700 hover:text-white border hover:bg-neutral-900 px-3 py-1 rounded-lg w-full text-center font-bold flex items-center justify-center gap-1 transition-all"
                              >
                                <Truck className="w-3 h-3" />
                                Input No. Resi & Kirim Paket
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
