'use client';
import { useState } from 'react';
import { BellRing, Droplets, Utensils, Sparkles, HelpCircle, X, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';

const REASONS = [
  { label: 'Drinking Water', icon: Droplets },
  { label: 'Extra Napkins', icon: Sparkles },
  { label: 'Cutlery / Spoons', icon: Utensils },
  { label: 'Personal Assistance', icon: HelpCircle },
];

export default function CallWaiterModal({ isOpen, onClose, tableNumber }) {
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  if (!isOpen) return null;

  const handleCall = async (reason) => {
    setSending(true);
    try {
      await api.post('/alerts', { tableNumber: Number(tableNumber), reason });
      setSentSuccess(true);
      setTimeout(() => { setSentSuccess(false); onClose(); }, 1500);
    } catch (err) {
      alert('Failed to call waiter');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3F1D0E]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#E6E2D7] border-2 border-[#A2663C] text-[#3F1D0E] rounded-3xl max-w-sm w-full p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-[#E4CDB0] rounded-full text-[#3F1D0E]"><X className="w-5 h-5" /></button>
        {sentSuccess ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-16 h-16 text-[#A2663C] mx-auto animate-bounce" />
            <h3 className="font-serif text-xl font-bold">Concierge Notified!</h3>
            <p className="text-xs text-[#3F1D0E]/75">Our server is arriving at Table #{tableNumber} shortly.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 bg-[#A2663C] text-[#E6E2D7] rounded-2xl flex items-center justify-center"><BellRing className="w-5 h-5" /></div>
              <div><h3 className="font-serif text-lg font-bold">Table Concierge</h3><p className="text-xs text-[#3F1D0E]/70">Table #{tableNumber} - Instant Service</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3 my-4">
              {REASONS.map(({ label, icon: Icon }) => (
                <button key={label} disabled={sending} onClick={() => handleCall(label)} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-[#E4CDB0] border border-[#A2663C]/25 hover:border-[#3F1D0E] transition text-center">
                  <Icon className="w-6 h-6 text-[#A2663C]" /><span className="text-xs font-bold text-[#3F1D0E]">{label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}