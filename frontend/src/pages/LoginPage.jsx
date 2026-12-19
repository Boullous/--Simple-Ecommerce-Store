import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { extractApiError } from '../services/api';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || null;

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from || (user?.role === 'admin' ? '/admin' : '/')} replace />;
  }

  const validate = () => {
    const next = {};
    if (!form.email.trim()) {
      next.email = 'L’adresse e-mail est obligatoire.';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (!form.password) {
      next.password = 'Le mot de passe est obligatoire.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedUser = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Bienvenue, ${loggedUser.name} !`);
      navigate(from || (loggedUser.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Connexion impossible.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Connexion à ShopNow</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Accédez à votre compte pour commander et suivre vos livraisons
          </p>
        </div>

        <Card>
          {serverError && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Adresse e-mail"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="exemple@domaine.ma"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={errors.email}
            />

            <Input
              label="Mot de passe"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              error={errors.password}
            />

            <Button type="submit" size="lg" loading={submitting} className="w-full mt-2">
              <LogIn className="w-4 h-4" />
              Se connecter
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
              Créer un compte
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
