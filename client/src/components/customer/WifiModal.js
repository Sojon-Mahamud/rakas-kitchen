'use client';
import { QRCodeSVG } from 'qrcode.react';
import { Wifi, X, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function WifiModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const ssid = process.env.NEXT_PUBLIC_WIFI_SSID || 'RakasKitchen_VIP_5G';
  const password = process.env.NEXT_PUBLIC_WIFI_PASS || 'RakasGuest2026';
  const wifiString = `WIFI:T:WPA;S:${ssid};P:${password};;`;

  const copyPassword = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3F1D0E]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#E6E2D7] border-2 border-[#A2663C] text-[#3F1D0E] rounded-3xl max-w-sm w-full p-6 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-[#E4CDB0] text-[#3F1D0E]"><X className="w-5 h-5" /></button>
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#ABBF9B] text-[#3F1D0E] rounded-2xl flex items-center justify-center mb-3"><Wifi className="w-6 h-6" /></div>
          <h3 className="font-serif text-xl font-bold">Raka&apos;s Kitchen Guest Wi-Fi</h3>
          <p className="text-xs text-[#3F1D0E]/70 mt-1">Scan with your phone camera to connect instantly</p>
          <div className="my-5 p-4 bg-white rounded-2xl border border-[#A2663C]/30 shadow-md"><QRCodeSVG value={wifiString} size={175} fgColor="#3F1D0E" /></div>
          <div className="w-full bg-[#E4CDB0] rounded-xl p-3.5 text-left space-y-2.5 border border-[#A2663C]/25">
            <div className="flex justify-between text-xs"><span className="text-[#3F1D0E]/70">Network:</span><span className="font-bold text-[#3F1D0E]">{ssid}</span></div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#3F1D0E]/70">Password:</span>
              <button onClick={copyPassword} className="flex items-center gap-1.5 font-mono font-bold text-[#E6E2D7] bg-[#3F1D0E] px-2.5 py-1 rounded-lg">
                {password} {copied ? <Check className="w-3.5 h-3.5 text-[#ABBF9B]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}