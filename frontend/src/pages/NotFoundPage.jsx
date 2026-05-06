import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center text-center px-4">
      <div>
        <p className="font-script text-8xl text-rose-gold-200 mb-4">404</p>
        <h1 className="font-serif text-3xl text-luxury-black mb-3">Page Not Found</h1>
        <p className="text-luxury-gray font-sans mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary">Back to Home</Link>
      </div>
    </div>
  );
}
