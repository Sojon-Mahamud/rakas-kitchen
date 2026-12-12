'use client';
import { useEffect, useState } from 'react';
import { Bell, Clock, CheckCircle2, Banknote, QrCode, Utensils, BarChart3, ClipboardList } from 'lucide-react';
import api from '@/lib/api';
import { getSocket } from '@/lib/socket';
import QrGeneratorTab from '@/components/admin/QrGeneratorTab';
import MenuManagerTab from '@/components/admin/MenuManagerTab';
import AnalyticsTab from '@/components/admin/AnalyticsTab';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [cookMinutesInput, setCookMinutesInput] = useState({});

  const playNotificationSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  };

  const loadAllData = async () => {
    const [ordRes, alertRes, tableRes, menuRes] = await Promise.all([
      api.get('/orders'),
      api.get('/alerts'),
      api.get('/tables'),
      api.get('/menu'),
    ]);
    setOrders(ordRes.data);
    setAlerts(alertRes.data);
    setTables(tableRes.data);
    setMenu(menuRes.data);
  };

  useEffect(() => {
    loadAllData();
    const socket = getSocket();
    socket.on('new_order', (newOrder) => {
      playNotificationSound();
      setOrders((prev) => [newOrder, ...prev]);
    });
    socket.on('order_status_changed', (updatedOrder) =>
      setOrders((prev) => prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o)))
    );
    socket.on('new_alert', (newAlert) => {
      playNotificationSound();
      setAlerts((prev) => [newAlert, ...prev]);
    });
    socket.on('alerts_updated', () => api.get('/alerts').then((res) => setAlerts(res.data)));
    return () => {
      socket.off('new_order');
      socket.off('order_status_changed');
      socket.off('new_alert');
      socket.off('alerts_updated');
    };
  }, []);

  const handleAcceptOrder = async (orderId) => {
    await api.put(`/orders/${orderId}/accept`, { cookingMinutes: cookMinutesInput[orderId] || 15 });
  };
  const handleStatusUpdate = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status`, { status });
  };
  const handleConfirmCash = async (orderId) => {
    await api.put(`/orders/${orderId}/confirm-cash`);
  };
  const handleResolveAlert = async (alertId) => {
    await api.put(`/alerts/${alertId}/resolve`);
  };

  return (
    <div className="min-h-screen bg-[#E6E2D7] text-[#3F1D0E]">
      <header className="bg-[#E4CDB0] border-b border-[#A2663C]/30 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt="Raka's Kitchen" className="w-11 h-11 rounded-full border-2 border-[#A2663C] bg-white object-cover" />
          <div>
            <h1 className="font-serif text-xl font-bold tracking-tight text-[#3F1D0E]">Raka&apos;s <span className="text-[#A2663C]">Kitchen</span></h1>
            <p className="text-[11px] text-[#3F1D0E]/70 uppercase tracking-widest font-semibold">Executive Command Center</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-2">
          {[{ id: 'orders', label: 'Live Orders & Alerts', icon: ClipboardList }, { id: 'qr', label: 'Tables & QR Codes', icon: QrCode }, { id: 'menu', label: 'Menu & Inventory', icon: Utensils }, { id: 'analytics', label: 'Revenue & Reviews', icon: BarChart3 }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${activeTab === id ? 'bg-[#3F1D0E] text-[#E6E2D7]' : 'bg-[#E6E2D7] border border-[#A2663C]/25 text-[#3F1D0E] hover:border-[#A2663C]'}`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="max-w-7xl mx-auto p-6">
        {activeTab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#3F1D0E]">Live Dining Orders ({orders.length})</h2>
              {orders.map((order) => (
                <div key={order._id} className={`bg-[#E4CDB0]/75 rounded-3xl p-5 border-2 shadow-sm space-y-4 ${order.status === 'Pending' ? 'border-[#A2663C]' : 'border-[#A2663C]/20'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A2663C]/20 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-[#3F1D0E] text-[#E6E2D7] font-extrabold px-3 py-1 rounded-xl text-sm">Table #{order.tableNumber}</span>
                      <div><span className="text-xs font-bold text-[#3F1D0E]">Order #{order._id.slice(-4).toUpperCase()}</span><p className="text-xs text-[#3F1D0E]/65">{new Date(order.createdAt).toLocaleTimeString()}</p></div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.paymentStatus === 'Paid' ? 'bg-[#ABBF9B] text-[#3F1D0E]' : order.paymentStatus === 'Cash_Requested' ? 'bg-[#A2663C] text-[#E6E2D7] animate-pulse' : 'bg-[#E6E2D7] text-[#3F1D0E]'}`}>{order.paymentStatus} ({order.paymentMethod})</span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#3F1D0E]/10 text-[#3F1D0E]">{order.status}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <div>
                          <span className="font-bold text-[#A2663C]">{item.quantity}×</span> {item.name}
                          {item.customNote && <span className="ml-2 text-xs bg-[#3F1D0E] text-[#E6E2D7] px-2 py-0.5 rounded font-semibold">Note: {item.customNote}</span>}
                        </div>
                        <span className="font-bold text-[#3F1D0E]">৳{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#A2663C]/20 flex flex-wrap items-center justify-between gap-3">
                    <div className="font-extrabold text-base">Total: <span className="text-[#A2663C]">৳{order.totalAmount}</span></div>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === 'Pending' && (
                        <>
                          <div className="flex items-center gap-1 bg-[#E6E2D7] border border-[#A2663C]/30 px-2.5 py-1.5 rounded-xl">
                            <Clock className="w-4 h-4 text-[#A2663C]" />
                            <input type="number" min="1" max="120" placeholder="15" value={cookMinutesInput[order._id] || ''} onChange={(e) => setCookMinutesInput({ ...cookMinutesInput, [order._id]: e.target.value })} className="w-12 text-xs font-bold bg-transparent outline-none text-[#3F1D0E]" />
                            <span className="text-xs text-[#3F1D0E]/70">mins</span>
                          </div>
                          <button onClick={() => handleAcceptOrder(order._id)} className="bg-[#3F1D0E] hover:bg-[#A2663C] text-[#E6E2D7] text-xs font-bold px-4 py-2 rounded-xl">Accept &amp; Start Timer</button>
                        </>
                      )}
                      {order.status === 'Cooking' && <button onClick={() => handleStatusUpdate(order._id, 'Ready')} className="bg-[#A2663C] hover:bg-[#3F1D0E] text-[#E6E2D7] text-xs font-bold px-4 py-2 rounded-xl">Mark Ready to Serve</button>}
                      {order.status === 'Ready' && <button onClick={() => handleStatusUpdate(order._id, 'Served')} className="bg-[#ABBF9B] text-[#3F1D0E] text-xs font-extrabold px-4 py-2 rounded-xl">Mark Served</button>}
                      {order.paymentStatus === 'Cash_Requested' && <button onClick={() => handleConfirmCash(order._id)} className="flex items-center gap-1 bg-[#A2663C] text-[#E6E2D7] text-xs font-bold px-4 py-2 rounded-xl animate-bounce"><Banknote className="w-4 h-4" /> Confirm Cash Received</button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2 text-[#3F1D0E]"><Bell className="w-5 h-5 text-[#A2663C]" /> Table Alerts ({alerts.length})</h2>
              {alerts.length === 0 ? (
                <div className="bg-[#E4CDB0]/60 p-8 rounded-3xl border border-[#A2663C]/20 text-center text-xs text-[#3F1D0E]/60">No pending waiter calls or cash requests.</div>
              ) : (
                alerts.map((alert) => (
                  <div key={alert._id} className="p-4 rounded-2xl bg-[#E4CDB0] border-2 border-[#A2663C] shadow-md space-y-3">
                    <div className="flex justify-between items-start"><span className="bg-[#3F1D0E] text-[#E6E2D7] text-xs font-extrabold px-2.5 py-1 rounded-lg">Table #{alert.tableNumber}</span><span className="text-[10px] font-bold uppercase text-[#A2663C]">{alert.type.replace(/_/g, ' ')}</span></div>
                    <p className="font-bold text-sm text-[#3F1D0E]">{alert.reason}</p>
                    <button onClick={() => handleResolveAlert(alert._id)} className="w-full py-2 bg-[#ABBF9B] hover:bg-[#3F1D0E] hover:text-[#E6E2D7] text-[#3F1D0E] text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"><CheckCircle2 className="w-4 h-4" /> Mark as Resolved</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        {activeTab === 'qr' && <QrGeneratorTab tables={tables} onRefresh={loadAllData} />}
        {activeTab === 'menu' && <MenuManagerTab menu={menu} onRefresh={loadAllData} />}
        {activeTab === 'analytics' && <AnalyticsTab />}
      </main>
    </div>
  );
}