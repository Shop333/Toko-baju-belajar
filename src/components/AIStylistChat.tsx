import React, { useState, useRef, useEffect } from 'react';
import { StylistMessage, Product } from '../types';
import { Sparkles, Send, X, Bot, User, HelpCircle, Loader2, ArrowRight } from 'lucide-react';

interface AIStylistChatProps {
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const QUICK_PROMPTS = [
  'Baju apa yang pas untuk kondangan formal? ✨',
  'Saya butuh padu padan kasual yang sejuk untuk cuaca panas ☀️',
  'Ada saran pakaian semi-formal untuk kuliah/kerja kantoran? 🎒',
  'Apakah ada diskon rahasia hari ini? 🤫'
];

export default function AIStylistChat({ products, onClose, onSelectProduct }: AIStylistChatProps) {
  const [messages, setMessages] = useState<StylistMessage[]>([
    {
      id: 'welcome',
      sender: 'stylist',
      text: 'Halo! Saya **Rara**, Asisten Fashion & Stylist Pribadi Anda di Nusantara Style ✨.\n\nBingung memilih pakaian atau ukuran yang pas untuk acara tertentu? Tuliskan saja keinginan Anda (misal: *"Saya ingin kondangan minggu besok"* atau *"Bahan kaos tertebal apa ya?"*), dan saya akan siapkan padu padan terbaik langsung untuk Anda!',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: StylistMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi AI Stylist Kami');
      }

      const data = await response.json();
      
      const assistantMsg: StylistMessage = {
        id: String(Date.now() + 1),
        sender: 'stylist',
        text: data.text || 'Maaf kak, saya sedang mengalami kendala memikirkan gaya yang pas.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        recommendedProducts: data.recommendedProducts
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      
      const errorMsg: StylistMessage = {
        id: String(Date.now() + 2),
        sender: 'stylist',
        text: 'Aduh maaf kak, sambungan internet saya sedang tersendat. Namun untuk gaya kasual harian, Kakak bisa cek **Kemeja Linen Oxford Casual** yang sangat elegan dan adem!',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        recommendedProducts: ["2"]
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-neutral-150 shadow-2xl animate-slideLeft">
      {/* Header Stylist */}
      <div className="p-4 bg-gradient-to-r from-neutral-900 to-amber-950 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500 flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xs md:text-sm tracking-tight flex items-center gap-1.5">
              Rara AI Stylist
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </h3>
            <p className="text-[10px] text-neutral-300">Konsultasi Busana Nusantara</p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="p-1 px-2.5 hover:bg-white/10 text-neutral-300 hover:text-white rounded-lg transition"
          id="btn-close-stylist-pane"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Area Chat Bubble */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50/55 scrollbar-thin">
        {messages.map((msg) => {
          const isMe = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                isMe ? 'bg-neutral-900 text-white' : 'bg-amber-100 text-amber-800'
              }`}>
                {isMe ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div className="space-y-1.5">
                <div className={`p-3 rounded-2xl text-xs md:text-sm leading-relaxed ${
                  isMe 
                    ? 'bg-neutral-900 text-white rounded-tr-none' 
                    : 'bg-white border border-neutral-100/90 text-neutral-800 rounded-tl-none shadow-sm'
                }`}>
                  {/* Basic markdown parsing (bold and italics) for design aesthetics */}
                  <p className="whitespace-pre-line">
                    {msg.text.split('\n').map((line, li) => {
                      // replace **text** with bold tags
                      const parts = line.split('**');
                      return (
                        <span key={li} className="block mb-1">
                          {parts.map((p, pi) => {
                            if (pi % 2 === 1) return <strong key={pi} className="font-bold underline text-amber-900 dark:text-amber-500">{p}</strong>;
                            return p;
                          })}
                        </span>
                      );
                    })}
                  </p>
                </div>

                {/* Recommended Product Shortcut Card! */}
                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div className="p-3 bg-white border border-dashed border-amber-300 rounded-xl space-y-2 mt-1 shadow-xs">
                    <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      Rekomendasi Busana Terkait:
                    </p>
                    <div className="space-y-2">
                      {msg.recommendedProducts.map((pId) => {
                        const recProduct = products.find(p => p.id === pId);
                        if (!recProduct) return null;
                        return (
                          <div
                            key={pId}
                            onClick={() => onSelectProduct(recProduct)}
                            className="flex items-center gap-2.5 p-1.5 hover:bg-neutral-50 rounded-lg cursor-pointer transition text-left"
                            id={`stylist-rec-${pId}`}
                          >
                            <img
                              src={recProduct.image}
                              alt={recProduct.name}
                              className="w-10 h-12 object-cover rounded border"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-[11px] font-bold text-neutral-800 truncate">
                                {recProduct.name}
                              </h4>
                              <p className="text-[10px] font-mono text-neutral-500 font-bold">
                                Rp {recProduct.price.toLocaleString('id-ID')}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <span className="text-[9px] text-neutral-400 block px-1 text-right">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-2.5 max-w-[80%] mr-auto items-center">
            <div className="w-7 h-7 rounded-sm bg-neutral-100 flex items-center justify-center">
              <Loader2 className="w-3.5 h-3.5 text-neutral-400 animate-spin" />
            </div>
            <div className="p-3 bg-white border border-neutral-100 rounded-2xl rounded-tl-none">
              <span className="text-[11px] text-neutral-400 animate-pulse">Rara sedang menyusun ide baju terbaik...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Pilihan Tombol Cepat */}
      <div className="p-3 bg-neutral-50 border-t border-neutral-100">
        <p className="text-[10px] font-bold text-neutral-500 mb-1.5 flex items-center gap-1 px-1">
          <HelpCircle className="w-3 h-3" />
          Pertanyaan Terpopuler:
        </p>
        <div className="flex flex-wrap gap-1">
          {QUICK_PROMPTS.map((promptText) => (
            <button
              key={promptText}
              onClick={() => handleSendMessage(promptText)}
              disabled={isLoading}
              className="text-[10px] text-neutral-700 bg-white border border-neutral-200/80 hover:bg-neutral-50 hover:border-neutral-300 py-1.5 px-2.5 rounded-lg text-left transition disabled:opacity-50"
              id={`quick-prompt-${promptText.substring(0, 10).toLowerCase().replace(/[^a-z]/g, '')}`}
            >
              {promptText}
            </button>
          ))}
        </div>
      </div>

      {/* Input Message Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="p-3 bg-white border-t border-neutral-150 flex gap-2"
      >
        <input
          type="text"
          placeholder="Ketik keinginan gayamu di sini..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isLoading}
          className="flex-1 px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-800 text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900"
          id="input-msg-stylist"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="bg-neutral-900 text-white p-2.5 rounded-xl hover:bg-amber-950 transition duration-200 disabled:opacity-40"
          id="btn-send-msg"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
