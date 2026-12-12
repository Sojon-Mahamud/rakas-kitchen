'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Wifi, BellRing, Flame, Plus, Search, UserCheck } from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/lib/socket';
import WifiModal from '@/components/customer/WifiModal';
import UpsellModal from '@/components/customer/UpsellModal';
import CartDrawer from '@/components/customer/CartDrawer';
import CallWaiterModal from '@/components/customer/CallWaiterModal';
import LiveOrderTracker from '@/components/customer/LiveOrderTracker';
import CheckoutReviewModal from '@/components/customer/CheckoutReviewModal';

const CATEGORIES = ['All', 'Burgers & Mains', 'Starters', 'Drinks', 'Desserts', 'Add-ons'];

export default function CustomerTablePage() {
  const { tableId } = useParams();
  const [menu, setMenu] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [guestName, setGuestName] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);

  const [wifiOpen, setWifiOpen] = useState(false);
  const [waiterOpen, setWaiterOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [upsellItem, setUpsellItem] = useState(null);

  useEffect(() => {
    const names = ['VIP Guest 1', 'VIP Guest 2', 'Guest 3', 'Diner'];
    setGuestName(names[Math.floor(Math.random() * names.length)]);
  }, []);

  const fetchInitialData = async () => {
    try {
      const [menuRes, orderRes] = await Promise.all([
        api.get('/menu'),
        api.get(`/orders/table/${tableId}`),
      ]);
      setMenu(menuRes.data);
      if (orderRes.data.length > 0) setActiveOrder(orderRes.data[0]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInitialData();
    const socket = getSocket();
    socket.emit('join_table', tableId);

    socket.on('receive_table_cart', (sharedCart) => setCart(sharedCart));
    socket.on('order_updated', (updatedOrder) => {
      if (updatedOrder.paymentStatus === 'Paid') setActiveOrder(null);
      else setActiveOrder(updatedOrder);
    });
    socket.on('menu_updated', () => api.get('/menu').then((res) => setMenu(res.data)));

    return () => {
      socket.off('receive_table_cart');
      socket.off('order_updated');
      socket.off('menu_updated');
    };
  }, [tableId]);

  const syncCartWithTable = (updatedCart) => {
    setCart(updatedCart);
    getSocket().emit('sync_table_cart', { tableNumber: tableId, cart: updatedCart });
  };

  const handleAddToCart = (item, skipUpsell = false) => {
    if (!item.inStock) return;
    const existingIndex = cart.findIndex((c) => c._id === item._id && !c.customNote);
    let updatedCart;

    if (existingIndex > -1) {
      updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart = [...cart, { ...item, quantity: 1, customNote: '', addedBy: guestName }];
    }

    syncCartWithTable(updatedCart);
    if (!skipUpsell && item.suggestedUpsells && item.suggestedUpsells.length > 0) {
      setUpsellItem(item);
    }
  };

  const handleUpdateQty = (index, newQty) => {
    if (newQty <= 0) return handleRemoveItem(index);
    const updated = [...cart];
    updated[index].quantity = newQty;
    syncCartWithTable(updated);
  };

  const handleUpdateNote = (index, note) => {
    const updated = [...cart];
    updated[index].customNote = note;
    syncCartWithTable(updated);
  };

  const handleRemoveItem = (index) => {
    syncCartWithTable(cart.filter((_, i) => i !== index));
  };

  const filteredMenu = menu.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#E6E2D7] text-[#3F1D0E] pb-28">
      <header className="sticky top-0 z-30 bg-[#E6E2D7]/95 backdrop-blur-md border-b border-[#A2663C]/25 px-4 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="Raka's Kitchen" className="w-11 h-11 rounded-full border-2 border-[#A2663C] bg-white object-cover shrink-0" />
            <div>
              <h1 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#3F1D0E] leading-tight">
                Raka&apos;s <span className="text-[#A2663C]">Kitchen</span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="bg-[#3F1D0E] text-[#E6E2D7] text-[10px] font-bold px-2 py-0.5 rounded">TABLE #{tableId}</span>
                <span className="text-[11px] text-[#3F1D0E]/75 flex items-center gap-1 font-medium">
                  <UserCheck className="w-3 h-3 text-[#A2663C]" /> {guestName}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setWifiOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ABBF9B]/60 border border-[#3F1D0E]/15 hover:bg-[#ABBF9B] text-[#3F1D0E] text-xs font-bold transition">
              <Wifi className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Free</span> Wi-Fi
            </button>
            <button onClick={() => setWaiterOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#A2663C] hover:bg-[#3F1D0E] text-[#E6E2D7] text-xs font-bold shadow-md transition">
              <BellRing className="w-3.5 h-3.5" /> Call Waiter
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-6">
        {activeOrder && <LiveOrderTracker order={activeOrder} onOpenCheckout={() => setCheckoutOpen(true)} />}

        <div className="relative">
          <Search className="w-4 h-4 text-[#A2663C] absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Search our artisan dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-[#E4CDB0]/70 border border-[#A2663C]/30 focus:border-[#3F1D0E] rounded-2xl text-sm text-[#3F1D0E] placeholder-[#3F1D0E]/50 outline-none transition"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-[#3F1D0E] text-[#E6E2D7] shadow-md'
                  : 'bg-[#E4CDB0] text-[#3F1D0E] border border-[#A2663C]/20 hover:border-[#A2663C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredMenu.map((item) => (
            <div key={item._id} className={`bg-[#E4CDB0]/75 rounded-3xl p-4 border border-[#A2663C]/25 hover:border-[#A2663C] transition flex gap-4 shadow-sm ${!item.inStock ? 'opacity-50 grayscale' : ''}`}>
              <img src={item.image} alt={item.name} className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-[#A2663C]/30" />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {item.spiceOrSweetLevel !== 'None' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ABBF9B] text-[#3F1D0E]">
                        <Flame className="w-3 h-3" /> {item.spiceOrSweetLevel}
                      </span>
                    )}
                    {!item.inStock && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-800/15 text-red-900">Sold Out</span>}
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#3F1D0E] mt-1 line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-[#3F1D0E]/75 line-clamp-2 mt-0.5">{item.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3">
                  <span className="font-extrabold text-[#A2663C] text-base">৳{item.price}</span>
                  <button disabled={!item.inStock} onClick={() => handleAddToCart(item)} className="flex items-center gap-1 bg-[#3F1D0E] hover:bg-[#A2663C] disabled:bg-neutral-400 text-[#E6E2D7] text-xs font-bold px-3.5 py-1.5 rounded-xl transition">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {totalCartItems > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-30 max-w-3xl mx-auto">
          <button onClick={() => setCartOpen(true)} className="w-full bg-[#3F1D0E] hover:bg-[#A2663C] text-[#E6E2D7] p-4 rounded-2xl shadow-2xl flex items-center justify-between transition">
            <div className="flex items-center gap-3">
              <div className="bg-[#ABBF9B] text-[#3F1D0E] px-3 py-1 rounded-xl font-extrabold text-xs">{totalCartItems} Items</div>
              <span className="font-bold text-sm">View Table Selection</span>
            </div>
            <span className="font-extrabold text-lg text-[#E4CDB0]">৳{totalCartPrice} →</span>
          </button>
        </div>
      )}

      <WifiModal isOpen={wifiOpen} onClose={() => setWifiOpen(false)} />
      <CallWaiterModal isOpen={waiterOpen} onClose={() => setWaiterOpen(false)} tableNumber={tableId} />
      <UpsellModal item={upsellItem} onClose={() => setUpsellItem(null)} onAddUpsell={(upsell) => { handleAddToCart(upsell, true); setUpsellItem(null); }} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} cart={cart} onUpdateQty={handleUpdateQty} onUpdateNote={handleUpdateNote} onRemoveItem={handleRemoveItem} tableNumber={tableId} guestName={guestName} onOrderPlaced={(newOrder) => { setActiveOrder(newOrder); syncCartWithTable([]); setCartOpen(false); }} />
      <CheckoutReviewModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} order={activeOrder} onPaymentComplete={(updatedOrder) => setActiveOrder(updatedOrder)} />
    </div>
  );
}