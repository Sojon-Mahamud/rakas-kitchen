'use client';
import { useState } from 'react';
import { X, Trash2, Users, Tag, Send, MessageSquare } from 'lucide-react';
import api from '@/lib/api';

export default function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onUpdateNote, onRemoveItem, tableNumber, guestName, onOrderPlaced }) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [splitCount, setSplitCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const total = Math.max(0, subtotal - discount);
  const perPerson = splitCount > 1 ? Math.ceil(total / splitCount) : total;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponInput });
      setAppliedCoupon(data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const payload = {
        tableNumber: Number(tableNumber),
        items: cart.map((item) => ({ menuItem: item._id, name: item.name, price: item.price, quantity: item.quantity, customNote: item.customNote || '', addedBy: item.addedBy || guestName })),
        subtotal,
        couponCode: appliedCoupon ? appliedCoupon.code : '',
        splitCount,
      };
      const { data } = await api.post('/orders', payload);
      setAppliedCoupon(null);
      setCouponInput('');
      onOrderPlaced(data);
    } catch (err) {
      alert('Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3F1D0E]/60 backdrop-blur-sm flex justify-end">
      <div className="bg-[#E6E2D7] border-l-2 border-[#A2663C] text-[#3F1D0E] w-full max-w-md h-full flex flex-col shadow-2xl">
        <div className="p-5 border-b border-[#A2663C]/25 flex items-center justify-between bg-[#E4CDB0]">
          <div><h2 className="font-serif text-xl font-bold text-[#3F1D0E]">Table Order Selection</h2><p className="text-xs text-[#3F1D0E]/75">Table #{tableNumber} - Live Shared Cart</p></div>
          <button onClick={onClose} className="p-2 bg-[#E6E2D7] rounded-full text-[#3F1D0E]"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.map((item, idx) => (
            <div key={`${item._id}-${idx}`} className="bg-[#E4CDB0]/70 p-4 rounded-2xl border border-[#A2663C]/25 space-y-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#ABBF9B] text-[#3F1D0E]">{item.addedBy || 'Guest'}</span>
                  <h4 className="font-serif font-bold text-sm mt-1 text-[#3F1D0E]">{item.name}</h4>
                  <p className="text-xs font-bold text-[#A2663C]">৳{item.price} × {item.quantity} = ৳{item.price * item.quantity}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onUpdateQty(idx, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-[#E6E2D7] border border-[#A2663C]/30 font-bold">-</button>
                  <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                  <button onClick={() => onUpdateQty(idx, item.quantity + 1)} className="w-7 h-7 rounded-lg bg-[#E6E2D7] border border-[#A2663C]/30 font-bold">+</button>
                  <button onClick={() => onRemoveItem(idx)} className="p-1.5 text-red-700 hover:bg-red-800/10 rounded-lg ml-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-[#E6E2D7] px-3 py-2 rounded-xl border border-[#A2663C]/20">
                <MessageSquare className="w-3.5 h-3.5 text-[#A2663C]" />
                <input type="text" placeholder="Chef note (e.g. Extra Spicy, No Onion)..." value={item.customNote || ''} onChange={(e) => onUpdateNote(idx, e.target.value)} className="w-full text-xs outline-none bg-transparent text-[#3F1D0E] placeholder-[#3F1D0E]/50" />
              </div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#A2663C]/25 bg-[#E4CDB0] space-y-4">
            <div>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 bg-[#E6E2D7] border border-[#A2663C]/30 rounded-xl px-3">
                  <Tag className="w-4 h-4 text-[#A2663C]" />
                  <input type="text" placeholder="Promo (WELCOME10)" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} className="w-full text-xs py-2.5 outline-none uppercase bg-transparent text-[#3F1D0E]" />
                </div>
                <button onClick={handleApplyCoupon} className="px-4 py-2 bg-[#A2663C] text-[#E6E2D7] text-xs font-bold rounded-xl">Apply</button>
              </div>
              {couponError && <p className="text-xs text-red-700 mt-1">{couponError}</p>}
              {appliedCoupon && <p className="text-xs text-[#3F1D0E] bg-[#ABBF9B] px-2 py-1 rounded font-bold mt-1">Code {appliedCoupon.code} applied ({appliedCoupon.discountPercent}% OFF)</p>}
            </div>
            <div className="flex items-center justify-between bg-[#E6E2D7] p-3 rounded-xl border border-[#A2663C]/25">
              <div className="flex items-center gap-2 text-xs font-bold"><Users className="w-4 h-4 text-[#A2663C]" /><span>Split Bill:</span></div>
              <div className="flex items-center gap-2">
                <button onClick={() => setSplitCount(Math.max(1, splitCount - 1))} className="w-6 h-6 rounded bg-[#E4CDB0] font-bold text-xs">-</button>
                <span className="text-xs font-bold">{splitCount} Guests</span>
                <button onClick={() => setSplitCount(splitCount + 1)} className="w-6 h-6 rounded bg-[#E4CDB0] font-bold text-xs">+</button>
              </div>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#3F1D0E]/75"><span>Subtotal</span><span>৳{subtotal}</span></div>
              {discount > 0 && <div className="flex justify-between text-[#A2663C] font-bold"><span>Discount</span><span>-৳{discount}</span></div>}
              <div className="flex justify-between text-lg font-extrabold pt-1 border-t border-[#A2663C]/25"><span>Total Payable</span><span className="text-[#A2663C]">৳{total}</span></div>
              {splitCount > 1 && <div className="flex justify-between text-xs font-bold text-[#3F1D0E] bg-[#ABBF9B] px-2.5 py-1.5 rounded-lg"><span>Per Guest Share:</span><span>৳{perPerson} / person</span></div>}
            </div>
            <button disabled={submitting} onClick={handlePlaceOrder} className="w-full py-3.5 bg-[#3F1D0E] hover:bg-[#A2663C] text-[#E6E2D7] font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition">
              <Send className="w-4 h-4" /> {submitting ? 'Sending to Kitchen...' : 'Confirm & Send to Kitchen'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}