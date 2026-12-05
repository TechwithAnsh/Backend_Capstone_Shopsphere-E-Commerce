import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    categoryId: '',
    stock: 15,
    variants: '',
  });

  const load = async () => {
    const { data } = await api.get('/admin/overview');
    setOverview(data);
    if (data.categories?.length && !form.categoryId) {
      setForm((f) => ({ ...f, categoryId: data.categories[0]._id }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await api.post('/products', form);
    setForm({ ...form, name: '', description: '', price: '', image: '', variants: '' });
    load();
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await api.delete(`/products/${id}`);
    load();
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    await api.patch(`/orders/${orderId}/status`, { orderStatus });
    load();
  };

  if (!overview) return <div className="max-w-6xl mx-auto p-8">Loading Admin Dashboard...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold">Store Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border">
          <p className="text-xs text-slate-500">Total Revenue</p>
          <p className="text-2xl font-extrabold text-emerald-600">₹{overview.stats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <p className="text-xs text-slate-500">Total Orders</p>
          <p className="text-2xl font-bold">{overview.stats.totalOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <p className="text-xs text-slate-500">Products</p>
          <p className="text-2xl font-bold">{overview.stats.totalProducts}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border">
          <p className="text-xs text-slate-500">Customers</p>
          <p className="text-2xl font-bold">{overview.stats.totalUsers}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border">
        <h2 className="font-bold text-lg mb-4">Add New Product</h2>
        <form onSubmit={handleAddProduct} className="grid sm:grid-cols-3 gap-3 text-sm">
          <input
            type="text"
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="border rounded-lg px-3 py-2"
          >
            {overview.categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input
            type="number"
            required
            placeholder="Price (₹)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            required
            placeholder="Stock Quantity"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Variants (e.g. Black, White)"
            value={form.variants}
            onChange={(e) => setForm({ ...form, variants: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="url"
            placeholder="Image URL (Unsplash/Cloudinary)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <textarea
            rows={2}
            required
            placeholder="Product description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-3 border rounded-lg px-3 py-2"
          />
          <button className="sm:col-span-3 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700">
            Publish Product
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl border overflow-x-auto">
        <h2 className="font-bold text-lg mb-4">Manage Orders</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {overview.orders.map((o) => (
              <tr key={o._id}>
                <td className="p-3 font-medium">#{o._id.slice(-8).toUpperCase()}</td>
                <td className="p-3">{o.userId?.name} ({o.userId?.email})</td>
                <td className="p-3 font-bold">₹{o.totalAmount.toLocaleString()}</td>
                <td className="p-3">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    className="border rounded px-2 py-1 text-xs"
                  >
                    <option value="Placed">Placed</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-6 rounded-xl border overflow-x-auto">
        <h2 className="font-bold text-lg mb-4">Inventory Catalogue</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {overview.products.map((p) => (
              <tr key={p._id}>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.categoryId?.name}</td>
                <td className="p-3">₹{p.price.toLocaleString()}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">
                  <button
                    onClick={() => handleDeleteProduct(p._id)}
                    className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
