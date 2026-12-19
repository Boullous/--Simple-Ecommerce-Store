import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="text-6xl font-extrabold text-[#2563EB] mb-3">404</span>
      <h1 className="text-2xl font-bold text-[#0F172A] mb-2">Page introuvable</h1>
      <p className="text-sm text-[#64748B] max-w-md mb-6">
        La page que vous recherchez n’existe pas ou a été déplacée.
      </p>
      <Link to="/">
        <Button>Retour à l’accueil</Button>
      </Link>
    </div>
  );
}
