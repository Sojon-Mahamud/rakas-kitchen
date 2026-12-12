'use client';
import { X, Plus, Sparkles } from 'lucide-react';

export default function UpsellModal({ item, onClose, onAddUpsell }) {
  if (!item || !item.suggestedUpsells || item.suggestedUpsells.length === 0) return null;
  const availableUpsells = item.suggestedUpsells.filter((u) => u.inStock);
  if (availableUpsells.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#3F1D0E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="bg-[#E6E2D7] border-2 border-[#A2663C] text-[#3F1D0E] rounded-3xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#3F1D0E] bg-[#ABBF9B] px-2.5 py-1 rounded-full mb-1.5"><Sparkles className="w-3 h-3" /> Chef&apos;s Pairing</span>
            <h3 className="font-serif text-xl font-bold">Complete Your Meal?</h3>
            <p className="text-xs text-[#3F1D0E]/75">Curated pairings for {item.name}:</p>
          </div>
          <button onClick={onClose} className="p-2 bg-[#E4CDB0] text-[#3F1D0E] rounded-full"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3 my-4">
          {availableUpsells.map((upsell) => (
            <div key={upsell._id} className="flex items-center justify-between p-3 rounded-2xl bg-[#E4CDB0] border border-[#A2663C]/25">
              <div className="flex items-center gap-3">
                <img src={upsell.image} alt={upsell.name} className="w-14 h-14 rounded-xl object-cover" />
                <div><h4 className="font-bold text-sm text-[#3F1D0E]">{upsell.name}</h4><p className="text-[#A2663C] font-extrabold text-sm">৳{upsell.price}</p></div>
              </div>
              <button onClick={() => onAddUpsell(upsell)} className="flex items-center gap-1 bg-[#3F1D0E] hover:bg-[#A2663C] text-[#E6E2D7] text-xs font-bold px-3.5 py-2 rounded-xl"><Plus className="w-4 h-4" /> Add</button>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-[#E4CDB0] text-[#3F1D0E] font-bold text-xs">No thanks, continue</button>
      </div>
    </div>
  );
}