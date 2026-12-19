import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, PackageCheck, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/formatters';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Vous avez été déconnecté.');
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Mon Profil</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Consultez les informations de votre compte ShopNow
          </p>
        </div>

        <Button variant="danger" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
          Se déconnecter
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">{user?.name}</h2>
              <Badge variant={isAdmin ? 'primary' : 'default'}>
                {isAdmin ? 'Administrateur' : 'Client'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                Adresse e-mail
              </p>
              <p className="font-medium text-[#0F172A] break-all">{user?.email}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70">
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                Téléphone
              </p>
              <p className="font-medium text-[#0F172A]">{user?.phone}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70 sm:col-span-2">
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                Membre depuis
              </p>
              <p className="font-medium text-[#0F172A]">
                {formatDate(user?.created_at, false)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A] mb-2">Raccourcis</h3>
            <p className="text-xs text-[#64748B]">
              Suivez l’état de vos commandes ou continuez vos achats sur la boutique.
            </p>
          </div>

          <div className="space-y-2.5">
            <Link to="/my-orders" className="block">
              <Button variant="outline" className="w-full justify-start">
                <PackageCheck className="w-4 h-4" />
                Historique des commandes
              </Button>
            </Link>

            {isAdmin && (
              <Link to="/admin" className="block">
                <Button className="w-full justify-start">
                  <Shield className="w-4 h-4" />
                  Accéder à l’Admin
                </Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
