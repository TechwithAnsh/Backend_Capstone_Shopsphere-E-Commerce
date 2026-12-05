import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import api from '../services/api';

export default function CartCheckout() {
  const [cart, setCart] = useState({ items: [] });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [newAddr, setNewAddr] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Mock UPI Sandbox');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadCartAndAddresses = async () => {
    const [cartRes, addrRes] = await Promise.all([api.get('/cart'), api.get('/addresses')]);
    setCart(cartRes.data);
    setAddresses(addrRes.data);
    if (addrRes.data.length > 0 && !selectedAddress) {
      setSelectedAddress(addrRes.data[0]._id);
    }
  };

  useEffect(() => {
    loadCartAndAddresses();
  }, []);

  const updateQty = async (productId, quantity, variant) => {
    const { data } = await api.post('/cart', { productId, quantity, variant });
    setCart(data);
  };

  const removeItem = async (productId) => {
    const { data } = await api.delete(`/cart/${productId}`);
    setCart(data);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/addresses', newAddr);
    setNewAddr({ fullName: '', phone: '', street: '', city: '', state: '', pincode: '' });
    setSelectedAddress(data._id);
    loadCartAndAddresses();
  };

  const subtotal = cart.items.reduce(
    (sum, item) => sum + (item.productId?.price || 0) * item.quantity,
    0
  );
  const shipping = subtotal > 0 && subtotal < 999 ? 79 : 0;

  const handleCheckout = async () => {
    setError('');
    try {
      await api.post('/orders', { addressId: selectedAddress, paymentMethod });
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h1 className="text-xl font-bold mb-4">Shopping Cart ({cart.items.length})</h1>
          {cart.items.length === 0 ? (
            <p className="text-sm text-slate-500">Your cart is currently empty.</p>
          ) : (
            <div className="divide-y">
              {cart.items.map((item) => (
                <div key={item._id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.productId?.images?.[0]}
                      alt={item.productId?.name}
                      className="w-16 h-16 rounded-lg object-cover bg-slate-100"
                    />
                    <div>
                      <h3 className="font-bold text-sm">{item.productId?.name}</h3>
                      {item.variant && <p className="text-xs text-slate-500">Variant: {item.variant}</p>}
                      <p className="text-sm font-semibold text-indigo-600">
                        ₹{item.productId?.price?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQty(item.productId._id, item.quantity - 1, item.variant)}
                      className="px-2.5 py-1 border rounded"
                    >
                      -
                    </button>
                    <span className="text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.productId._id, item.quantity + 1, item.variant)}
                      className="px-2.5 py-1 border rounded"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.productId._id)}
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <h2 className="font-bold text-lg">Delivery Address</h2>
          {addresses.map((a) => (
            <label key={a._id} className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer text-sm">
              <input
                type="radio"
                name="address"
                checked={selectedAddress === a._id}
                onChange={() => setSelectedAddress(a._id)}
                className="mt-1"
              />
              <div>
                <p className="font-bold">{a.fullName} ({a.phone})</p>
                <p className="text-slate-600">{a.street}, {a.city}, {a.state} - {a.pincode}</p>
              </div>
            </label>
          ))}

          <form onSubmit={handleAddAddress} className="grid sm:grid-cols-2 gap-3 pt-3 border-t text-sm">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Phone Number"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Street / House No."
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              className="sm:col-span-2 border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Pincode"
              value={newAddr.pincode}
              onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
              className="border rounded-lg px-3 py-2"
            />
            <button className="bg-slate-900 text-white rounded-lg px-4 py-2 font-medium">
              + Save New Address
            </button>
          </form>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit space-y-4">
        <h2 className="font-bold text-lg">Order Summary</h2>
        {error && <div className="bg-red-50 text-red-600 p-2.5 rounded text-xs">{error}</div>}
        <div className="space-y-2 text-sm border-b pb-4">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
          <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
          <div className="flex justify-between font-bold text-base pt-2 border-t">
            <span>Total</span><span>₹{(subtotal + shipping).toLocaleString()}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
            Simulated Test Payment Method
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          >
            <option value="Mock UPI Sandbox">Mock UPI Sandbox (Instant Pass)</option>
            <option value="Test Credit/Debit Card">Test Card Simulation</option>
            <option value="Cash on Delivery">Cash on Delivery (COD)</option>
          </select>
        </div>

        <button
          disabled={cart.items.length === 0}
          onClick={handleCheckout}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-40"
        >
          Pay & Place Order
        </button>
      </div>
    </div>
  );
}
