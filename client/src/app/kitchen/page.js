'use client';
import { useEffect, useState } from 'react';
import { Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/lib/socket';

export default function KitchenDisplayPage() {
  const [orders, setOrders] = useState([]);
  const [now, setNow] = useState(new Date());
  const [serverError, setServerError] = useState(false);

  const fetchKitchenOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data.filter((o) => ['Accepted', 'Cooking'].includes(o.status)));
      setServerError(false);
    } catch (err) {
      setServerError(true);
    }
  };

  useEffect(() => {
    fetchKitchenOrders();
    const timer = setInterval(() => setNow(new Date()), 1000);
    const socket = getSocket();
    socket.on('order_status_changed', fetchKitchenOrders);
    socket.on('new_order', fetchKitchenOrders);
    return () => {
      clearInterval(timer);
      socket.off('order_status_changed');
      socket.off('new_order');
    };
  }, []);

  const markReady = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'Ready' });
    } catch (err) {
      alert('Backend server is offline!');
    }
  };

  return (
    <div className="min-h-screen bg-[#3F1D0E] text-[#E6E2D7] p-6">
      <header className="flex items-center justify-between border-b border-[#E4CDB0]/20 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt="Raka's Kitchen" className="w-12 h-12 rounded-full border-2 border-[#E4CDB0] bg-white object-cover" />
          <div><h1 className="font-serif text-2xl font-bold tracking-tight">Raka&apos;s <span className="text-[#E4CDB0]">Kitchen</span> — KDS</h1><p className="text-xs text-[#E4CDB0]/75">Live Culinary Ticket Display</p></div>
        </div>
        <div className="text-right"><p className="text-2xl font-mono font-bold text-[#ABBF9B]">{now.toLocaleTimeString()}</p><p className="text-xs text-[#E4CDB0]/75">{orders.length} Active Tickets</p></div>
      </header>
      {serverError && (
        <div className="mb-6 p-4 rounded-2xl bg-red-950/70 border border-red-400 text-sm text-red-200 text-center">
          Backend server (port 5000) is currently offline. Please run <strong>npm run dev</strong> inside the <strong>server</strong> folder.
        </div>
      )}
      {orders.length === 0 ? (
        <div className="text-center py-28 text-[#E4CDB0]/60"><p className="font-serif text-xl">All tickets cleared! Kitchen is ready.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {orders.map((order) => {
            const elapsedMins = order.acceptedAt ? Math.floor((now - new Date(order.acceptedAt)) / 60000) : 0;
            const isOverdue = elapsedMins >= order.cookingMinutes;
            return (
              <div key={order._id} className={`rounded-3xl p-5 border-2 flex flex-col justify-between space-y-4 ${isOverdue ? 'bg-red-950/60 border-red-400' : 'bg-[#E6E2D7] text-[#3F1D0E] border-[#A2663C]'}`}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#A2663C]/25 pb-3">
                    <span className="bg-[#3F1D0E] text-[#E6E2D7] font-extrabold px-3 py-1 rounded-xl text-sm">TABLE #{order.tableNumber}</span>
                    <div className="text-right">
                      <span className="flex items-center gap-1 text-xs font-mono font-bold text-[#A2663C]"><Clock className="w-3.5 h-3.5" /> {elapsedMins}m / {order.cookingMinutes}m</span>
                      <span className="text-[11px] opacity-70">#{order._id.slice(-4).toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="bg-[#E4CDB0] p-3 rounded-2xl">
                        <div className="flex items-start gap-2.5">
                          <span className="bg-[#A2663C] text-[#E6E2D7] font-extrabold text-sm px-2 py-0.5 rounded-lg">{item.quantity}×</span>
                          <div>
                            <p className="font-bold text-base leading-snug text-[#3F1D0E]">{item.name}</p>
                            {item.customNote && <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#E6E2D7] bg-[#3F1D0E] px-2 py-0.5 rounded"><AlertTriangle className="w-3 h-3" /> {item.customNote}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => markReady(order._id)} className="w-full py-3.5 bg-[#ABBF9B] hover:bg-[#3F1D0E] hover:text-[#E6E2D7] text-[#3F1D0E] font-extrabold rounded-2xl flex items-center justify-center gap-2 text-sm transition">
                  <CheckCircle2 className="w-5 h-5" /> Mark Dish Ready
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}