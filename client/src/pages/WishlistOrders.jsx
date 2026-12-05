import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export function WishlistPage() {
  const [items, setItems] = useState([]);

  const load = () => api.get('/wishlist').then(({ data }) => setItems(data.productIds || []));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await api.post(`/wishlist/${id}`);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Saved Wishlist ({items.length})</h1>
      {items.length === 0 ? (
        <p className="text-slate-500">No saved products yet.</p>
      ) : (
        <div className="grid sm:grid-cols-3 gap-5">
          {items.map((p) => (
            <div key={p._id} className="bg-white p-4 rounded-xl border">
              <img src={p.images?.[0]} alt={p.name} className="w-full h-40 object-cover rounded-lg mb-3" />
              <Link to={`/products/${p._id}`} className="font-bold block hover:text-indigo-600">{p.name}</Link>
              <p className="text-sm font-semibold text-indigo-600 my-1">₹{p.price.toLocaleString()}</p>
              <button onClick={() => remove(p._id)} className="text-xs text-red-600 mt-2 underline">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrdersPage() {
  const [orders, setOrders] = useState([]);

  const load = () => api.get('/orders/my').then(({ data }) => setOrders(data));
  useEffect(() => { load(); }, []);

  const cancelOrder = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    await api.patch(`/orders/${id}/cancel`);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold">My Orders & Tracking ({orders.length})</h1>
      {orders.length === 0 ? (
        <p className="text-slate-500">No orders placed yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-wrap justify-between items-center border-b pb-3 gap-2">
              <div>
                <p className="text-xs text-slate-500">Order ID: #{order._id.slice(-8).toUpperCase()}</p>
                <p className="text-xs text-slate-500">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">
                  {order.orderStatus}
                </span>
                <span className="font-extrabold">₹{order.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="space-y-2">
              {order.itemsSnapshot.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{item.name} {item.variant ? `(${item.variant})` : ''} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2 border-t text-xs text-slate-500">
              <span>Deliver to: {order.addressSnapshot?.street}, {order.addressSnapshot?.city}</span>
              {['Placed', 'Confirmed'].includes(order.orderStatus) && (
                <button onClick={() => cancelOrder(order._id)} className="text-red-600 font-semibold hover:underline">
                  Cancel Order
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
