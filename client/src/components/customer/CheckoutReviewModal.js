'use client';
import { useState } from 'react';
import { Star, X, Ticket, Smartphone, Banknote, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';

export default function CheckoutReviewModal({ isOpen, onClose, order, onPaymentComplete }) {
  const [step, setStep] = useState(order?.isReviewed ? 'payment' : 'review');
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [comment, setComment] = useState('');
  const [generatedCoupon, setGeneratedCoupon] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('bKash');
  const [processing, setProcessing] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);

  if (!isOpen || !order) return null;

  const handleSubmitReview = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post('/reviews', { orderId: order._id, tableNumber: order.tableNumber, foodRating, serviceRating, comment });
      setGeneratedCoupon(data.coupon);
      setStep('payment');
    } catch (err) {
      alert('Could not submit review');
    } finally {
      setProcessing(false);
    }
  };

  const handlePayment = async () => {
    setProcessing(true);
    try {
      const { data } = await api.put(`/orders/${order._id}/pay`, { paymentMethod: selectedMethod });
      setPaidSuccess(true);
      setTimeout(() => { setPaidSuccess(false); onPaymentComplete(data.order); onClose(); }, 2200);
    } catch (err) {
      alert('Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3F1D0E]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#E6E2D7] border-2 border-[#A2663C] text-[#3F1D0E] rounded-3xl max-w-md w-full p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-[#E4CDB0] rounded-full text-[#3F1D0E]"><X className="w-5 h-5" /></button>
        {paidSuccess ? (
          <div className="py-10 text-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-[#A2663C] mx-auto animate-bounce" />
            <h3 className="font-serif text-2xl font-bold">{selectedMethod === 'Cash' ? 'Cash Collection Requested' : 'Thank You for Dining!'}</h3>
            <p className="text-xs text-[#3F1D0E]/75">{selectedMethod === 'Cash' ? 'Our concierge is coming to your table shortly.' : `Settled ৳${order.totalAmount} via ${selectedMethod}. See you again at Raka's Kitchen.`}</p>
          </div>
        ) : step === 'review' ? (
          <div className="space-y-5">
            <div><span className="text-[10px] font-bold uppercase tracking-widest text-[#A2663C]">Step 1 of 2</span><h3 className="font-serif text-xl font-bold">Share Your Experience</h3><p className="text-xs text-[#3F1D0E]/75">Rate us to unlock a 10% Voucher for your next visit.</p></div>
            <div className="bg-[#E4CDB0] p-3.5 rounded-2xl"><p className="text-xs font-bold mb-2">Culinary &amp; Taste Quality</p><div className="flex gap-2">{[1, 2, 3, 4, 5].map((num) => (<button key={num} onClick={() => setFoodRating(num)}><Star className={`w-7 h-7 ${num <= foodRating ? 'fill-[#A2663C] text-[#A2663C]' : 'text-[#3F1D0E]/25'}`} /></button>))}</div></div>
            <div className="bg-[#E4CDB0] p-3.5 rounded-2xl"><p className="text-xs font-bold mb-2">Hospitality &amp; Service</p><div className="flex gap-2">{[1, 2, 3, 4, 5].map((num) => (<button key={num} onClick={() => setServiceRating(num)}><Star className={`w-7 h-7 ${num <= serviceRating ? 'fill-[#A2663C] text-[#A2663C]' : 'text-[#3F1D0E]/25'}`} /></button>))}</div></div>
            <textarea rows={2} placeholder="Write a note for our chef..." value={comment} onChange={(e) => setComment(e.target.value)} className="w-full bg-[#E4CDB0]/70 border border-[#A2663C]/30 rounded-2xl p-3 text-sm text-[#3F1D0E] outline-none" />
            <div className="flex gap-2">
              <button onClick={() => setStep('payment')} className="px-4 py-3 rounded-xl bg-[#E4CDB0] text-[#3F1D0E] text-xs font-bold">Skip</button>
              <button disabled={processing} onClick={handleSubmitReview} className="flex-1 py-3 rounded-xl bg-[#3F1D0E] text-[#E6E2D7] font-bold text-sm">{processing ? 'Saving...' : 'Unlock Voucher'}</button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {generatedCoupon && (
              <div className="bg-[#ABBF9B] text-[#3F1D0E] p-4 rounded-2xl flex items-center justify-between">
                <div><p className="text-[10px] uppercase font-extrabold">Next Visit Voucher</p><p className="text-lg font-mono font-extrabold">{generatedCoupon.code}</p><p className="text-xs font-semibold">Enjoy {generatedCoupon.discountPercent}% OFF next time!</p></div>
                <Ticket className="w-10 h-10 opacity-80" />
              </div>
            )}
            <div><span className="text-[10px] font-bold uppercase tracking-widest text-[#A2663C]">Final Checkout</span><h3 className="font-serif text-xl font-bold">Total Bill: ৳{order.totalAmount}</h3>{order.splitCount > 1 && <p className="text-xs text-[#A2663C] font-bold">Split among {order.splitCount} guests: ৳{Math.ceil(order.totalAmount / order.splitCount)} each</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              {[{ id: 'bKash', label: 'bKash Payment', icon: Smartphone }, { id: 'Nagad', label: 'Nagad Wallet', icon: Smartphone }, { id: 'SSLCommerz', label: 'Cards / SSLCommerz', icon: Smartphone }, { id: 'Cash', label: 'Pay with Cash', icon: Banknote }].map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setSelectedMethod(id)} className={`p-3.5 rounded-2xl border text-left transition flex flex-col gap-2 ${selectedMethod === id ? 'border-[#3F1D0E] bg-[#3F1D0E] text-[#E6E2D7]' : 'border-[#A2663C]/25 bg-[#E4CDB0] text-[#3F1D0E]'}`}>
                  <Icon className="w-5 h-5" /><span className="text-xs font-bold">{label}</span>
                </button>
              ))}
            </div>
            <button disabled={processing} onClick={handlePayment} className="w-full py-3.5 rounded-2xl bg-[#A2663C] hover:bg-[#3F1D0E] text-[#E6E2D7] font-bold text-sm shadow-lg">{processing ? 'Processing...' : selectedMethod === 'Cash' ? 'Request Waiter to Collect Cash' : `Pay ৳${order.totalAmount} via ${selectedMethod}`}</button>
          </div>
        )}
      </div>
    </div>
  );
}