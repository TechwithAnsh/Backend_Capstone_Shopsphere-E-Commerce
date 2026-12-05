import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, ShieldCheck, CreditCard } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-14">
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl p-10 md:p-16 text-center shadow-lg">
        <span className="inline-block bg-white/20 text-xs font-semibold px-3 py-1 rounded-full mb-4">
          MERN Stack E-Commerce Capstone
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          Next-Gen Tech, Lifestyle & Workspace Essentials
        </h1>
        <p className="text-indigo-100 max-w-2xl mx-auto mb-8 text-lg">
          Discover curated products, manage your persistent cart and wishlist, and track every delivery from checkout to doorstep.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-white text-indigo-700 font-bold px-6 py-3 rounded-xl hover:bg-indigo-50 transition"
        >
          <ShoppingBag className="w-5 h-5" /> Shop Catalogue Now
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <Truck className="w-8 h-8 text-indigo-600 mb-3" />
          <h3 className="font-bold text-lg mb-1">Real-Time Order Tracking</h3>
          <p className="text-sm text-slate-600">
            Track orders live across Placed, Confirmed, Shipped, and Delivered milestones.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <CreditCard className="w-8 h-8 text-emerald-600 mb-3" />
          <h3 className="font-bold text-lg mb-1">Instant Sandbox Checkout</h3>
          <p className="text-sm text-slate-600">
            Save multiple delivery addresses, validate live inventory stock, and complete test payments safely.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <ShieldCheck className="w-8 h-8 text-amber-600 mb-3" />
          <h3 className="font-bold text-lg mb-1">Admin Inventory Control</h3>
          <p className="text-sm text-slate-600">
            Dedicated admin dashboard for product CRUD, stock updates, and order fulfilment management.
          </p>
        </div>
      </div>
    </div>
  );
}
