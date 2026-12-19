import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { UserPlus, ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { extractApiError } from '../services/api';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Le nom complet doit contenir au moins 2 caractères.';
    }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Veuillez saisir une adresse e-mail valide.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 8) {
      next.phone = 'Veuillez saisir un numéro de téléphone valide.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Les mots de passe ne correspondent pas.';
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
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success(`Compte créé avec succès ! Bienvenue, ${user.name}.`);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Inscription impossible.'));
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
          <h1 className="text-2xl font-bold text-[#0F172A]">Créer un compte</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Inscrivez-vous gratuitement sur ShopNow pour passer vos commandes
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
              label="Nom complet"
              name="name"
              required
              placeholder="Yassine El Amrani"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              error={errors.name}
            />

            <Input
              label="Adresse e-mail"
              name="email"
              type="email"
              required
              placeholder="yassine@exemple.ma"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={errors.email}
            />

            <Input
              label="Numéro de téléphone"
              name="phone"
              type="tel"
              required
              placeholder="06 12 34 56 78"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              error={errors.phone}
            />

            <Input
              label="Mot de passe"
              name="password"
              type="password"
              required
              placeholder="Minimum 6 caractères"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              error={errors.password}
            />

            <Input
              label="Confirmer le mot de passe"
              name="confirmPassword"
              type="password"
              required
              placeholder="Répétez le mot de passe"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              error={errors.confirmPassword}
            />

            <Button type="submit" size="lg" loading={submitting} className="w-full mt-2">
              <UserPlus className="w-4 h-4" />
              Créer mon compte
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Vous avez déjà un compte ?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Se connecter
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
