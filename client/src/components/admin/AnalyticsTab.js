'use client';
import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Star, Trophy } from 'lucide-react';
import api from '@/lib/api';

export default function AnalyticsTab() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="p-8 text-center text-slate-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Total Paid Revenue</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-slate-900">à§³{data.totalRevenue}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Completed Orders</span>
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-slate-900">{data.totalOrders}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Avg Food Rating</span>
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-slate-900">{data.avgFoodRating} / 5.0</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase">
            <span>Avg Service Rating</span>
            <Star className="w-5 h-5 text-orange-500 fill-orange-500" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-slate-900">{data.avgServiceRating} / 5.0</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-3xl border space-y-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Best-Selling Menu Items
          </h3>
          {data.bestSellers.length === 0 ? (
            <p className="text-xs text-slate-400">No paid orders recorded yet.</p>
          ) : (
            data.bestSellers.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="font-bold text-sm">{item.name}</span>
                  <p className="text-xs text-slate-500">{item.qty} units sold</p>
                </div>
                <span className="font-extrabold text-emerald-600">à§³{item.revenue}</span>
              </div>
            ))
          )}
        </div>

        <div className="bg-white p-5 rounded-3xl border space-y-3">
          <h3 className="font-bold text-base">Table-Wise Earnings</h3>
          {data.tableEarnings.length === 0 ? (
            <p className="text-xs text-slate-400">No table revenue data yet.</p>
          ) : (
            data.tableEarnings.map((t) => (
              <div key={t.tableNumber} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="font-bold text-sm">Table #{t.tableNumber}</span>
                <span className="font-extrabold text-slate-900">à§³{t.revenue}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border space-y-3">
        <h3 className="font-bold text-base">Recent Customer Reviews</h3>
        {data.reviews.length === 0 ? (
          <p className="text-xs text-slate-400">No reviews submitted yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.reviews.map((rev) => (
              <div key={rev._id} className="p-4 rounded-2xl bg-slate-50 border space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>Table #{rev.tableNumber}</span>
                  <span className="text-amber-600">
                    Food: {rev.foodRating}â˜… | Service: {rev.serviceRating}â˜…
                  </span>
                </div>
                <p className="text-sm text-slate-700">"{rev.comment || 'Great experience!'}"</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
