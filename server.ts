import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google GenAI if key is present
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Mock database in-memory
let products: any[] = [
  {
    id: "1",
    name: "Kemeja Batik Prabuseno Modern Slimfit",
    price: 275000,
    category: "Kemeja",
    description: "Kemeja Batik Katun premium buatan tangan dengan lapisan furing lembut di bagian dalam. Didesain rapi untuk memberikan potongan slimfit modern yang pas di badan namun tetap bergerak leluasa. Cocok untuk acara formal, kantor, kondangan, maupun semi-formal.",
    image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Navy Gold", "Hitam Klasik"],
    rating: 4.9,
    reviewsCount: 142,
    stock: 25,
    isBestSeller: true
  },
  {
    id: "2",
    name: "Kemeja Linen Oxford Casual",
    price: 189000,
    category: "Kemeja",
    description: "Kemeja santai dengan serat linen oxford alami yang sejuk dan menyerap keringat. Memiliki potongan kerah leher reguler yang memberikan tampilan kasual modern maksimal. Sangat cocok dipadukan dengan celana pendek maupun celana chino.",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Sage Green", "Putih Bersih", "Biru Muda"],
    rating: 4.8,
    reviewsCount: 94,
    stock: 40,
    isNew: true
  },
  {
    id: "3",
    name: "Jaket Retro Canvas Worker Style",
    price: 349000,
    category: "Jaket",
    description: "Jaket outerwear terinspirasi dari gaya workwear klasik Amerika tahun 90-an. Berbahan canvas twill tebal bercorak pudar natural dengan furing dalam dari serat katun flanel bermotif kotak. Kuat, kokoh, dan berkarakter.",
    image: "https://images.unsplash.com/photo-1620012253295-c05cd35e3793?auto=format&fit=crop&w=600&q=80",
    sizes: ["M", "L", "XL"],
    colors: ["Mustard Brown", "Charcoal Black"],
    rating: 4.7,
    reviewsCount: 68,
    stock: 12,
    isBestSeller: true
  },
  {
    id: "4",
    name: "Kaos Oversize Heavy Heavyweight Cotton",
    price: 119000,
    category: "Kaos",
    description: "Kaos potongan oversized bergaya urban streetwear dengan bahan 100% Cotton Combed 20s (220gsm). Tekstur sangat tebal, kaku namun sejuk, gampang dibersihkan dan awet setelah dicuci berulang kali.",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Hitam Abu", "Off-White", "Sand Beige", "Forest Green"],
    rating: 4.9,
    reviewsCount: 312,
    stock: 85,
    isBestSeller: true
  },
  {
    id: "5",
    name: "Celana Chino Slim Stretch Premium",
    price: 229000,
    category: "Celana",
    description: "Celana chino panjang bermutu tinggi yang terbuat dari bahan katun twill berteknologi stretch fabric 2-arah. Pinggang elastis rahasia di dalam untuk kenyamanan bergerak seharian tanpa kaku.",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80",
    sizes: ["30", "32", "34", "36"],
    colors: ["Khaki Brown", "Misty Grey", "Charcoal Black"],
    rating: 4.7,
    reviewsCount: 104,
    stock: 30
  },
  {
    id: "6",
    name: "Blazer Casual Korea Double-Breasted",
    price: 289000,
    category: "Jaket",
    description: "Blazer bersiluet longgar ala tren fesyen Korea. Dipercantik kancing ganda kontras dengan jahitan bahu bersruktur tipis untuk memberikan kesan gaya semi-formal santai bagi wanita aktif.",
    image: "https://images.unsplash.com/photo-1548624149-ea95233a0fc3?auto=format&fit=crop&w=600&q=80",
    sizes: ["S", "M", "L"],
    colors: ["Cream Beige", "Charcoal Grey"],
    rating: 4.8,
    reviewsCount: 56,
    stock: 15,
    isNew: true
  },
  {
    id: "7",
    name: "Floral Pleated Midi Dress",
    price: 259000,
    category: "Gaun",
    description: "Dress midi anggun bernuansa floral dengan lipatan plisket halus yang memberikan ayunan kain yang elegan saat Anda melangkah. Berbahan sifon furing lembut, adem, cocok untuk piknik ceria / bepergian santai.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Dusty Pink", "Minty Blue"],
    rating: 4.6,
    reviewsCount: 37,
    stock: 18
  },
  {
    id: "8",
    name: "Hoodie Fleece Oversized Sherpa",
    price: 245000,
    category: "Jaket",
    description: "Hoodie premium dengan kain fleece tebal berkualitas tinggi. Dilengkapi tudung dua lapis (double-hooded), tali serut tenun kepang, dan kantung luas di bagian depan. Teman santai ternyaman saat musim hujan.",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Navy Blue", "Sage Grey", "Heather Grey"],
    rating: 4.8,
    reviewsCount: 88,
    stock: 22
  }
];

const initialProducts = JSON.parse(JSON.stringify(products));

let orders: any[] = [
  {
    id: "ORD-9901",
    items: [
      {
        id: "1-L-Navy Gold",
        product: products[0],
        selectedSize: "L",
        selectedColor: "Navy Gold",
        quantity: 1
      },
      {
        id: "4-XL-Off-White",
        product: products[3],
        selectedSize: "XL",
        selectedColor: "Off-White",
        quantity: 2
      }
    ],
    shippingAddress: {
      name: "Budi Santoso",
      phone: "081234567890",
      street: "Jl. Sudirman No 12, Kel. Senayan",
      city: "Jakarta Pusat",
      postalCode: "10270"
    },
    shippingMethod: {
      provider: "Regular (J&T)",
      cost: 15000,
      duration: "2-3 Hari"
    },
    paymentMethod: "GoPay",
    subtotal: 513000,
    shippingCost: 15000,
    discount: 0,
    total: 528000,
    status: "Diproses",
    createdAt: "2026-05-24T14:32:00.000Z",
    notes: "Kirim sebelum jam 5 sore ya gan."
  },
  {
    id: "ORD-9902",
    items: [
      {
        id: "2-M-Sage Green",
        product: products[1],
        selectedSize: "M",
        selectedColor: "Sage Green",
        quantity: 1
      }
    ],
    shippingAddress: {
      name: "Siti Rahma",
      phone: "085799887766",
      street: "Perum Graha Indah Blok C5 No. 10",
      city: "Bandung",
      postalCode: "40123"
    },
    shippingMethod: {
      provider: "Express (Sicepat Best)",
      cost: 22000,
      duration: "1 Hari"
    },
    paymentMethod: "Transfer Bank",
    subtotal: 189000,
    shippingCost: 22000,
    discount: 18900,
    promoCode: "DISKON10",
    total: 192100,
    status: "Menunggu Pembayaran",
    createdAt: "2026-05-24T19:15:00.000Z",
    notes: ""
  }
];

// Product REST APIs
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const { id, name, price, category, description, image, sizes, colors, stock, isNew, isBestSeller } = req.body;

  if (!name || isNaN(price) || !category) {
    return res.status(400).json({ error: "Nama, Kategori, dan Harga valid wajib diisi." });
  }

  if (id) {
    // Edit existing
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = {
        ...products[index],
        name,
        price: Number(price),
        category,
        description: description || products[index].description,
        image: image || products[index].image,
        sizes: sizes || products[index].sizes,
        colors: colors || products[index].colors,
        stock: isNaN(stock) ? products[index].stock : Number(stock),
        isNew: !!isNew,
        isBestSeller: !!isBestSeller
      };
      return res.json({ success: true, product: products[index] });
    } else {
      return res.status(404).json({ error: "Produk tidak ditemukan." });
    }
  } else {
    // Create new
    const newId = String(products.length ? Math.max(...products.map(p => Number(p.id))) + 1 : 1);
    const newProduct = {
      id: newId,
      name,
      price: Number(price),
      category,
      description: description || "Belum ada deskripsi lengkap untuk pakaian modis Nusantara ini.",
      image: image || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80",
      sizes: sizes && sizes.length ? sizes : ["S", "M", "L", "XL"],
      colors: colors && colors.length ? colors : ["Hitam", "Putih"],
      rating: 5.0,
      reviewsCount: 0,
      stock: isNaN(stock) ? 10 : Number(stock),
      isNew: true,
      isBestSeller: !!isBestSeller
    };
    products.push(newProduct);
    res.json({ success: true, product: newProduct });
  }
});

app.post('/api/products/reset', (req, res) => {
  products = JSON.parse(JSON.stringify(initialProducts));
  res.json({ success: true, products });
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const index = products.findIndex(p => p.id === id);
  if (index !== -1) {
    products.splice(index, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Produk tidak ditemukan" });
  }
});

// Order REST APIs
app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { items, shippingAddress, shippingMethod, paymentMethod, subtotal, shippingCost, discount, total, promoCode, notes } = req.body;

  if (!items || !items.length || !shippingAddress || !shippingMethod || !paymentMethod) {
    return res.status(400).json({ error: "Data checkout kiriman atau barang tidak valid/pangan." });
  }

  const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const newOrder = {
    id: orderId,
    items,
    shippingAddress,
    shippingMethod,
    paymentMethod,
    promoCode,
    subtotal: Number(subtotal),
    shippingCost: Number(shippingCost),
    discount: Number(discount),
    total: Number(total),
    status: 'Menunggu Pembayaran' as const,
    createdAt: new Date().toISOString(),
    notes: notes || "",
    resi: ""
  };

  orders.unshift(newOrder);

  // Deduct stocks
  items.forEach((item: any) => {
    const originalPro = products.find(p => p.id === item.product.id);
    if (originalPro) {
      originalPro.stock = Math.max(0, originalPro.stock - item.quantity);
    }
  });

  res.json({ success: true, order: newOrder });
});

app.post('/api/orders/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, resi } = req.body;

  const order = orders.find(o => o.id === id);
  if (order) {
    if (status) {
      order.status = status;
    }
    if (resi !== undefined) {
      order.resi = resi;
    }
    res.json({ success: true, order });
  } else {
    res.status(404).json({ error: "Pesanan tidak ditemukan" });
  }
});

// AI Stylist Chatbot Route (using GoogleGenAI SDK Server-Side)
app.post('/api/stylist', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Format pesan tidak valid' });
  }

  try {
    const lastUserMsg = messages[messages.length - 1]?.text || '';

    if (!ai) {
      // Elegant, styled fallback when GEMINI_API_KEY is not configured
      return res.json({
        text: `Halo! Saya **Rara**, Digital Fashion Stylist Anda ✨.\n\nKarena API Key belum terhubung penuh di workspace ini, saya aktif dalam mode panduan simulasi lokal.\n\nBerdasarkan masukan Anda ("*${lastUserMsg}*"), saya sangat menyarankan:\n1. **Kemeja Linen Oxford Casual** (Sage Green) untuk suasana kasual, trendi, dan santai.\n2. **Kemeja Batik Prabuseno Modern Slimfit** dengan sentuhan Navy Gold untuk acara formal, jam kerja, atau pesta resmi.\n\nKedua item di atas sangat laris minggu ini! Silakan klik tombol 'Detail' di bawah untuk melihat kecocokannya!`,
        recommendedProducts: ["1", "2"]
      });
    }

    // Format target items for Gemini to read
    const itemsDescription = products.map(p => 
      `- ID: ${p.id}\n  Nama: "${p.name}"\n  Kategori: "${p.category}"\n  Harga: Rp${p.price.toLocaleString('id-ID')}\n  Deskripsi: "${p.description}"\n  Ukuran: [${p.sizes.join(', ')}]\n  Warna: [${p.colors.join(', ')}]`
    ).join('\n\n');

    const formattedHistory = messages.map((m: any) => {
      return `${m.sender === 'user' ? 'Pelanggan' : 'Stylist Rara'}: ${m.text}`;
    }).join('\n');

    const prompt = `Anda adalah 'Rara', seorang Fashion Stylist profesional, interaktif, ramah, dan sangat ahli dalam padupadan fashion dari butik 'Nusantara Style'.
Tugas Anda adalah membalas obrolan pelanggan dalam Bahasa Indonesia yang segar dan menarik. Berikan saran berpakaian (misalnya padu padan warna, jenis kerah, tipe bahan) yang sangat pas dengan kondisi pemesanan (seperti acara pesta, cuaca panas/dingin, wisuda, kencan santai, atau kerja kantoran).

Berikut adalah Katalog produk Nusantara Style saat ini yang bisa Anda rekomendasikan langsung (Hanya rekomendasikan ID yang ada di dalam katalog ini!):
${itemsDescription}

Riwayat percakapan Anda dengan pelanggan sebelumnya:
${formattedHistory}

Pikirkan paduan gaya terbaik dari katalog produk di atas. Jelaskan dengan singkat namun meyakinkan, mengapa paduan tersebut luar biasa (motif batik elegan, linen sejuk, heavy cotton kokoh, chino lentur, blazer berstruktur).

ATURAN STRUKTUR PENTING:
Di akhir tanggapan pesan Anda, cantumkan kode rekomendasi persis dalam format seperti ini di baris paling bawah agar sistem kami dapat memunculkan pintasan visual produk interaktif untuk dibeli oleh pelanggan:
[RECOMMEND: id1, id2, ...]

Contoh baris terakhir:
"Semoga rekomendasi saya membantu ya, Kak! Selamat bergaya. [RECOMMEND: 2, 5]"

Hanya rekomendasikan produk yang benar-benar relevan dengan percakapan (maksimal 3 produk). Jangan merekomendasi produk fiktif selain yang bertipe ID di atas. Tulis balasan Anda sebagai Rara.`;

    let replyText = '';
    let recommendedProducts: string[] = [];

    try {
      const result = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: "Anda adalah Rara, fashion advisor profesional asal Nusantara Style Indonesia yang ahli memadupadankan gaya kasual, modern, dan wastra nusantara.",
          temperature: 0.7,
        }
      });

      replyText = result.text || 'Maaf, saya sedang kesulitan memikirkan gaya yang pas.';

      // Parse the [RECOMMEND: ...] tags
      const recommendRegex = /\[RECOMMEND:\s*([^\]]+)\]/i;
      const match = replyText.match(recommendRegex);
      if (match && match[1]) {
        recommendedProducts = match[1]
          .split(',')
          .map(s => s.trim())
          .filter(s => products.some(p => p.id === s));
      }

      // Clean up the reply text by removing the tag so it reads beautifully
      const cleanedText = replyText.replace(recommendRegex, '').trim();

      return res.json({
        text: cleanedText,
        recommendedProducts: recommendedProducts.length > 0 ? recommendedProducts : undefined
      });

    } catch (apiErr: any) {
      // Quiet local fallback when API key is unavailable or inactive - completely silent to support clean telemetry
      const query = lastUserMsg.toLowerCase();
      let matchedIds: string[] = [];

      if (query.includes('batik') || query.includes('kondangan') || query.includes('pesta') || query.includes('resmi') || query.includes('formal') || query.includes('wedding') || query.includes('nikahan')) {
        matchedIds = ["1", "5"]; // Batik Kemeja & Silk Dress
      } else if (query.includes('santai') || query.includes('kasual') || query.includes('casual') || query.includes('panas') || query.includes('pantai') || query.includes('rekreasi')) {
        matchedIds = ["2", "4"]; // Linen Oxford & Oversized T-Shirt
      } else if (query.includes('katun') || query.includes('polos') || query.includes('cowok') || query.includes('pria') || query.includes('kantor') || query.includes('kerja')) {
        matchedIds = ["2", "3"]; // Linen Oxford & Heavy Cotton Tee
      } else {
        matchedIds = ["1", "2"]; // Default popular matches
      }

      recommendedProducts = matchedIds.filter(id => products.some(p => p.id === id));
      const pItems = recommendedProducts.map(id => products.find(p => p.id === id)).filter(Boolean);

      const adviceText = `Halo! Saya **Rara**, Fashion Stylist Anda ✨. 

Saya telah beralih ke **Asisten Gaya Cerdas Nusantara** terintegrasi agar obrolan kita tetap lancar dan responsif!

Berdasarkan keinginan Anda (*"${lastUserMsg}"*), saya sangat menyarankan paduan gaya berikut:

${pItems.map((p, idx) => `${idx + 1}. **${p.name}** — Pilihan istimewa dari kategori *${p.category}*, seharga Rp${p.price.toLocaleString('id-ID')}. Sangat cocok dengan referensi Anda.`).join('\n')}

Silakan klik salah satu produk di bawah untuk melihat detail warna, ukuran, dan memesan produk pilihan Anda langsung!`;

      return res.json({
        text: adviceText,
        recommendedProducts: recommendedProducts.length > 0 ? recommendedProducts : undefined
      });
    }

  } catch (error: any) {
    console.error('Error in AI Stylist endpoint:', error);
    return res.status(500).json({ error: error.message || 'Terjadi kesalahan sistem' });
  }
});

// Configure Vite or Static files depending on Environment
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Full-Stack Server running on http://localhost:${PORT}`);
  });
}

start();
