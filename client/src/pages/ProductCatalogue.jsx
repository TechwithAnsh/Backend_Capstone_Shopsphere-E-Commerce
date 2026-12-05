import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProductCatalogue() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [toast, setToast] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadProducts = async () => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if (sort) params.append('sort', sort);
    const { data } = await api.get(`/products?${params.toString()}`);
    setProducts(data);
  };

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data));
    loadProducts();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleAddToCart = async (product) => {
    if (!user) return navigate('/login');
    try {
      await api.post('/cart', {
        productId: product._id,
        quantity: 1,
        variant: product.variants?.[0] || '',
      });
      showToast(`Added "${product.name}" to cart!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding to cart');
    }
  };

  const handleToggleWishlist = async (productId) => {
    if (!user) return navigate('/login');
    await api.post(`/wishlist/${productId}`);
    showToast('Wishlist updated!');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">Product Catalogue</h1>
        {toast && <span className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-full">{toast}</span>}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 grid md:grid-cols-4 gap-3 mb-6">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Sort: Latest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
        <button
          onClick={loadProducts}
          className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700"
        >
          Filter Products
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p._id} className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
            <Link to={`/products/${p._id}`}>
              <img
                src={p.images?.[0]}
                alt={p.name}
                className="w-full h-52 object-cover bg-slate-100"
              />
            </Link>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center text-xs text-indigo-600 font-semibold mb-1">
                  <span>{p.categoryId?.name}</span>
                  <span className={p.stock > 0 ? 'text-emerald-600' : 'text-red-500'}>
                    {p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                  </span>
                </div>
                <Link to={`/products/${p._id}`} className="font-bold text-lg hover:text-indigo-600 block mb-1">
                  {p.name}
                </Link>
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{p.description}</p>
              </div>

              <div className="pt-3 border-t flex items-center justify-between">
                <span className="text-lg font-extrabold text-slate-900">₹{p.price.toLocaleString()}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleWishlist(p._id)}
                    className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600"
                    title="Save to Wishlist"
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                  <button
                    disabled={p.stock === 0}
                    onClick={() => handleAddToCart(p)}
                    className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-indigo-700 disabled:opacity-40"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
