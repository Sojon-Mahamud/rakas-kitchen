'use client';
import { useEffect, useState } from 'react';
import { Clock, CheckCircle2, Flame, UtensilsCrossed, CreditCard } from 'lucide-react';

export default function LiveOrderTracker({ order, onOpenCheckout }) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!order || order.status !== 'Cooking' || !order.cookingEndTime) { setSecondsLeft(0); return; }
    const updateTimer = () => setSecondsLeft(Math.max(0, Math.floor((new Date(order.cookingEndTime) - new Date()) / 1000)));
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [order]);

  if (!order) return null;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const steps = ['Pending', 'Cooking', 'Ready', 'Served'];
  const currentIdx = steps.indexOf(order.status === 'Accepted' ? 'Cooking' : order.status);

  return (
    <div className="bg-[#3F1D0E] text-[#E6E2D7] rounded-3xl p-5 shadow-xl border-2 border-[#A2663C] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#ABBF9B] font-bold">Live Order #{order._id.slice(-4).toUpperCase()}</span>
          <h3 className="font-serif text-lg font-bold flex items-center gap-2 mt-0.5">
            {order.status === 'Pending' && 'Awaiting Kitchen Confirmation...'}
            {order.status === 'Cooking' && <><Flame className="w-5 h-5 text-[#E4CDB0] animate-pulse" /> Chef is Preparing Your Dish</>}
            {order.status === 'Ready' && <><UtensilsCrossed className="w-5 h-5 text-[#ABBF9B]" /> Plated &amp; Ready to Serve</>}
            {order.status === 'Served' && <><CheckCircle2 className="w-5 h-5 text-[#ABBF9B]" /> Served - Enjoy Your Meal!</>}
          </h3>
        </div>
        {order.status === 'Cooking' && (
          <div className="bg-[#A2663C] px-3.5 py-2 rounded-2xl text-center">
            <div className="flex items-center gap-1 text-[#E6E2D7] text-[10px] font-bold uppercase"><Clock className="w-3 h-3" /> Est. Time</div>
            <div className="text-xl font-mono font-extrabold text-white">{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</div>
          </div>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2 pt-1">
        {steps.map((step, idx) => (
          <div key={step} className="space-y-1">
            <div className={`h-1.5 rounded-full transition-all ${idx <= currentIdx ? 'bg-[#ABBF9B]' : 'bg-[#E6E2D7]/20'}`} />
            <p className={`text-[10px] font-semibold ${idx <= currentIdx ? 'text-[#ABBF9B]' : 'text-[#E6E2D7]/50'}`}>{step}</p>
          </div>
        ))}
      </div>
      <div className="pt-3 border-t border-[#E6E2D7]/20 flex items-center justify-between">
        <div><p className="text-xs text-[#E4CDB0]">Total Bill ({order.paymentStatus.replace('_', ' ')})</p><p className="text-lg font-extrabold text-white">৳{order.totalAmount}</p></div>
        {order.paymentStatus === 'Cash_Requested' ? (
          <span className="px-4 py-2 rounded-xl bg-[#ABBF9B] text-[#3F1D0E] text-xs font-bold">Server arriving for Cash...</span>
        ) : (
          <button onClick={onOpenCheckout} className="flex items-center gap-2 bg-[#E4CDB0] hover:bg-[#ABBF9B] text-[#3F1D0E] text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg"><CreditCard className="w-4 h-4" /> Review &amp; Settle Bill</button>
        )}
      </div>
    </div>
  );
}