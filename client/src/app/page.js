'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ChefHat, LayoutDashboard, QrCode, Menu, X } from 'lucide-react';
import api from '@/lib/api';

export default function HomePage() {
  const [featuredMenu, setFeaturedMenu] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api.get('/menu')
      .then((res) => setFeaturedMenu(res.data.slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#E6E2D7] text-[#3F1D0E] overflow-x-hidden">
      {/* Responsive Navbar */}
      <header className="sticky top-0 z-40 bg-[#E6E2D7]/95 backdrop-blur-md border-b border-[#A2663C]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/logo.jpg"
              alt="Raka's Kitchen"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[#A2663C] bg-white object-cover shrink-0"
            />
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-[#3F1D0E]">
              Raka&apos;s <span className="text-[#A2663C]">Kitchen</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#3F1D0E]/80">
            <a href="#menu-preview" className="hover:text-[#A2663C] transition">Menu</a>
            <a href="#experience" className="hover:text-[#A2663C] transition">Experience</a>
            <Link href="/admin" className="hover:text-[#A2663C] transition">Admin</Link>
            <Link href="/kitchen" className="hover:text-[#A2663C] transition">Kitchen</Link>
          </nav>

          {/* Right Action + Mobile Hamburger */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/table/1"
              className="bg-[#A2663C] hover:bg-[#3F1D0E] text-[#E6E2D7] font-bold text-xs sm:text-sm px-4 sm:px-6 py-2.5 rounded-xl shadow-md transition whitespace-nowrap"
            >
              Order Now
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="md:hidden p-2.5 rounded-xl bg-[#E4CDB0] border border-[#A2663C]/30 text-[#3F1D0E]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#E4CDB0] border-t border-[#A2663C]/25 px-4 py-4 space-y-2.5 shadow-lg">
            <a href="#menu-preview" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl font-semibold text-sm hover:bg-[#E6E2D7]">
              Gourmet Menu
            </a>
            <Link href="/table/1" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl font-semibold text-sm hover:bg-[#E6E2D7]">
              Table #1 QR Menu
            </Link>
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl font-semibold text-sm hover:bg-[#E6E2D7]">
              Owner Dashboard (Admin)
            </Link>
            <Link href="/kitchen" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl font-semibold text-sm hover:bg-[#E6E2D7]">
              Kitchen Display (KDS)
            </Link>
          </div>
        )}
      </header>

      {/* Responsive Hero Section */}
      <section className="relative overflow-hidden border-b border-[#A2663C]/20 bg-gradient-to-br from-[#E6E2D7] via-[#E4CDB0]/50 to-[#E6E2D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="space-y-5 sm:space-y-6 z-10 text-center lg:text-left">
            <span className="inline-block bg-[#ABBF9B] text-[#3F1D0E] text-[11px] sm:text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              Artisan Dining &amp; Smart QR Menu
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.12] text-[#3F1D0E]">
              Indulge in <br />
              <span className="text-[#A2663C]">Culinary Artistry</span>
            </h1>
            <p className="text-[#3F1D0E]/80 text-sm sm:text-base md:text-lg max-w-md mx-auto lg:mx-0 font-normal leading-relaxed">
              Discover a warm, crafted dining experience with seasonal ingredients and effortless table-side QR ordering.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <Link
                href="/table/1"
                className="w-full sm:w-auto text-center bg-[#3F1D0E] hover:bg-[#A2663C] text-[#E6E2D7] font-bold px-8 py-3.5 rounded-xl text-sm shadow-lg transition"
              >
                Explore Table Menu
              </Link>
              <Link
                href="/admin"
                className="w-full sm:w-auto text-center bg-[#E4CDB0] border border-[#A2663C]/40 hover:border-[#3F1D0E] text-[#3F1D0E] font-bold px-6 py-3.5 rounded-xl text-sm transition"
              >
                Owner Dashboard
              </Link>
            </div>
          </div>

          {/* Responsive Photo Collage + Center Logo */}
          <div className="relative flex items-center justify-center mt-2 lg:mt-0">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-md sm:max-w-lg">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80"
                alt="Signature Steak"
                className="w-full h-36 sm:h-48 object-cover rounded-2xl border-2 border-[#E4CDB0] shadow-xl"
              />
              <img
                src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80"
                alt="Fresh Gourmet Salad"
                className="w-full h-36 sm:h-48 object-cover rounded-2xl border-2 border-[#E4CDB0] shadow-xl mt-4 sm:mt-6"
              />
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80"
                alt="Artisan Burger"
                className="w-full h-36 sm:h-48 object-cover rounded-2xl border-2 border-[#E4CDB0] shadow-xl -mt-3 sm:-mt-4"
              />
              <img
                src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80"
                alt="Glazed Salmon"
                className="w-full h-36 sm:h-48 object-cover rounded-2xl border-2 border-[#E4CDB0] shadow-xl mt-1 sm:mt-2"
              />
            </div>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full p-2 bg-[#E6E2D7] border-4 border-[#A2663C] shadow-2xl flex items-center justify-center">
                <img
                  src="/logo.jpg"
                  alt="Raka's Kitchen Emblem"
                  className="w-full h-full object-cover rounded-full bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive Gourmet Selections */}
      <section id="menu-preview" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#A2663C] font-bold">
              Chef&apos;s Signature
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#3F1D0E] mt-1">
              Gourmet Selections
            </h2>
          </div>
          <Link
            href="/table/1"
            className="text-sm font-bold text-[#A2663C] hover:text-[#3F1D0E] transition"
          >
            Open Full Table Menu →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {featuredMenu.map((item) => (
            <div
              key={item._id}
              className="bg-[#E4CDB0]/60 border border-[#A2663C]/25 hover:border-[#A2663C] rounded-2xl overflow-hidden transition group shadow-sm"
            >
              <div className="h-44 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-4 space-y-3">
                <h3 className="font-serif font-bold text-lg text-[#3F1D0E] line-clamp-1">
                  {item.name}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-bold text-[#3F1D0E] text-base">৳{item.price}</span>
                  <Link
                    href="/table/1"
                    className="flex items-center gap-1 bg-[#A2663C] hover:bg-[#3F1D0E] text-[#E6E2D7] text-xs font-bold px-3.5 py-1.5 rounded-lg transition"
                  >
                    Add <Plus className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Responsive Quick Access Bar */}
      <section id="experience" className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-[#E4CDB0] border border-[#A2663C]/30 rounded-2xl p-4 sm:p-6 shadow-sm">
          <Link href="/table/1" className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#E6E2D7]/70 transition">
            <QrCode className="w-8 h-8 text-[#A2663C] shrink-0" />
            <div>
              <h4 className="font-serif font-bold text-base text-[#3F1D0E]">Table #1 QR Menu</h4>
              <p className="text-xs text-[#3F1D0E]/70">Customer mobile ordering screen</p>
            </div>
          </Link>
          <Link href="/admin" className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#E6E2D7]/70 transition">
            <LayoutDashboard className="w-8 h-8 text-[#A2663C] shrink-0" />
            <div>
              <h4 className="font-serif font-bold text-base text-[#3F1D0E]">Owner Dashboard</h4>
              <p className="text-xs text-[#3F1D0E]/70">Manage orders, tables &amp; revenue</p>
            </div>
          </Link>
          <Link href="/kitchen" className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#E6E2D7]/70 transition sm:col-span-2 lg:col-span-1">
            <ChefHat className="w-8 h-8 text-[#A2663C] shrink-0" />
            <div>
              <h4 className="font-serif font-bold text-base text-[#3F1D0E]">Kitchen Display (KDS)</h4>
              <p className="text-xs text-[#3F1D0E]/70">Live chef preparation screen</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}