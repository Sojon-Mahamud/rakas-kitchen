'use client';
import { useState } from 'react';
import { Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';

export default function MenuManagerTab({ menu, onRefresh }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Burgers & Mains',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    spiceOrSweetLevel: 'None',
    suggestedUpsells: [],
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/menu', { ...form, price: Number(form.price) });
      setForm({ ...form, name: '', description: '', price: '', suggestedUpsells: [] });
      onRefresh();
    } catch (err) {
      alert('Failed to add item');
    }
  };

  const toggleStock = async (item) => {
    await api.put(`/menu/${item._id}`, { inStock: !item.inStock });
    onRefresh();
  };

  const handleDelete = async (id) => {
    await api.delete(`/menu/${id}`);
    onRefresh();
  };

  const toggleUpsellSelection = (id) => {
    setForm((prev) => ({
      ...prev,
      suggestedUpsells: prev.suggestedUpsells.includes(id)
        ? prev.suggestedUpsells.filter((u) => u !== id)
        : [...prev.suggestedUpsells, id],
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handleCreate} className="bg-white p-5 rounded-3xl border space-y-4 h-fit">
        <h3 className="font-bold text-lg">Add New Menu Item</h3>
        <input
          type="text"
          placeholder="Item Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-xl px-3.5 py-2.5 text-sm"
          required
        />
        <textarea
          placeholder="Short description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded-xl px-3.5 py-2.5 text-sm"
          rows={2}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Price (à§³)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full border rounded-xl px-3.5 py-2.5 text-sm"
            required
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white"
          >
            <option>Burgers & Mains</option>
            <option>Starters</option>
            <option>Drinks</option>
            <option>Desserts</option>
            <option>Add-ons</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={form.spiceOrSweetLevel}
            onChange={(e) => setForm({ ...form, spiceOrSweetLevel: e.target.value })}
            className="w-full border rounded-xl px-3.5 py-2.5 text-sm bg-white"
          >
            <option value="None">No Spice/Sweet Tag</option>
            <option value="Mild">Mild</option>
            <option value="Medium">Medium</option>
            <option value="Hot">Hot</option>
            <option value="Extra Spicy">Extra Spicy</option>
            <option value="Sweet">Sweet</option>
          </select>
          <input
            type="text"
            placeholder="Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full border rounded-xl px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <p className="text-xs font-bold text-slate-600 mb-1.5">Suggest Upsells When Added:</p>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 border rounded-xl bg-slate-50">
            {menu.map((m) => (
              <button
                type="button"
                key={m._id}
                onClick={() => toggleUpsellSelection(m._id)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                  form.suggestedUpsells.includes(m._id)
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-white text-slate-700'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Save Menu Item
        </button>
      </form>

      <div className="lg:col-span-2 space-y-3">
        {menu.map((item) => (
          <div
            key={item._id}
            className="bg-white p-4 rounded-2xl border flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm">{item.name}</h4>
                  <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded font-semibold">
                    {item.category}
                  </span>
                </div>
                <p className="text-orange-600 font-extrabold text-sm">à§³{item.price}</p>
                {item.suggestedUpsells?.length > 0 && (
                  <p className="text-[11px] text-slate-500">
                    Upsells: {item.suggestedUpsells.map((u) => u.name).join(', ')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleStock(item)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
                  item.inStock
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {item.inStock ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5" /> In Stock
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" /> Out of Stock
                  </>
                )}
              </button>
              <button
                onClick={() => handleDelete(item._id)}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
