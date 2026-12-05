import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="text-center py-20">
      <h1 className="text-5xl font-bold text-indigo-600 mb-3">404</h1>
      <p className="text-slate-600 mb-6">Page not found.</p>
      <Link to="/" className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm">
        Back to Store
      </Link>
    </div>
  );
}
