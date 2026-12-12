'use client';
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, Trash2, Printer, Wifi } from 'lucide-react';
import api from '@/lib/api';

export default function QrGeneratorTab({ tables, onRefresh }) {
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const wifiSsid = process.env.NEXT_PUBLIC_WIFI_SSID || 'SpiceGarden_Free_5G';
  const wifiPass = process.env.NEXT_PUBLIC_WIFI_PASS || 'WelcomeGuest2026';
  const wifiQrValue = `WIFI:T:WPA;S:${wifiSsid};P:${wifiPass};;`;

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!tableNumber) return;
    try {
      await api.post('/tables', { tableNumber: Number(tableNumber), capacity: Number(capacity) });
      setTableNumber('');
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating table');
    }
  };

  const handleDeleteTable = async (id) => {
    await api.delete(`/tables/${id}`);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleAddTable} className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            placeholder="Table Number (e.g. 7)"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            className="border rounded-xl px-3.5 py-2 text-sm outline-none focus:border-orange-500"
            required
          />
          <input
            type="number"
            placeholder="Seats"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="border rounded-xl px-3.5 py-2 text-sm w-24 outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold px-4 py-2 rounded-xl transition"
          >
            <Plus className="w-4 h-4" /> Add Table QR
          </button>
        </form>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl"
        >
          <Printer className="w-4 h-4" /> Print All QR Cards
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-5 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
            <Wifi className="w-3.5 h-3.5" /> FREE GUEST WI-FI
          </span>
          <div className="bg-white p-3 rounded-2xl shadow-sm">
            <QRCodeSVG value={wifiQrValue} size={150} />
          </div>
          <h4 className="font-extrabold text-base mt-3">{wifiSsid}</h4>
          <p className="text-xs text-slate-600 font-mono">Pass: {wifiPass}</p>
        </div>

        {tables.map((table) => {
          const tableUrl = `${appUrl}/table/${table.tableNumber}`;
          return (
            <div
              key={table._id}
              className="bg-white border-2 border-slate-200 rounded-3xl p-5 flex flex-col items-center text-center relative group"
            >
              <button
                onClick={() => handleDeleteTable(table._id)}
                className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-rose-600 rounded-lg opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <span className="bg-orange-100 text-orange-700 text-xs font-extrabold px-3 py-1 rounded-full mb-3">
                TABLE #{table.tableNumber} ({table.capacity} Seats)
              </span>
              <div className="p-3 bg-white border rounded-2xl">
                <QRCodeSVG value={tableUrl} size={150} />
              </div>
              <h4 className="font-bold text-sm mt-3">Scan to Order & Pay</h4>
              <a
                href={tableUrl}
                target="_blank"
                className="text-[11px] text-blue-600 hover:underline mt-0.5 break-all"
              >
                {tableUrl}
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
