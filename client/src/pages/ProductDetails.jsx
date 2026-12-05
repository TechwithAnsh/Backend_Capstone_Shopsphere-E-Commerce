import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variant, setVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => {
      setProduct(data);
      if (data.variants?.length) setVariant(data.variants[0]);
    });
  }, [id]);

  const addToCart = async () => {
    if (!user) return navigate('/login');
    try {
      await api.post('/cart', { productId: product._id, quantity, variant });
      setMsg('Added to your shopping cart!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not add item');
    }
  };

  if (!product) return <div className="max-w-5xl mx-auto p-8">Loading product...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 grid md:grid-cols-2 gap-8">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="w-full h-80 object-cover rounded-xl bg-slate-100"
        />
        <div className="space-y-4">
          <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
            {product.categoryId?.name}
          </span>
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-2xl font-extrabold text-indigo-600">₹{product.price.toLocaleString()}</p>
          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {product.variants?.length > 0 && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Select Variant</label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    onClick={() => setVariant(v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      variant === v ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-300'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-2">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-20 border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button
              disabled={product.stock === 0}
              onClick={addToCart}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 disabled:opacity-40"
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
          </div>
          {msg && <p className="text-sm text-emerald-600 font-medium">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
