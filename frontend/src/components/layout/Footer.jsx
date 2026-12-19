import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShoppingBag, Truck } from 'lucide-react';
import { useSettings } from '../../hooks/useSettings';
import { formatPrice } from '../../utils/formatters';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-[#0F172A]">
                {settings.store_name || 'ShopNow'}
              </span>
            </Link>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Votre boutique en ligne marocaine de confiance pour l’électronique, l’informatique et
              les accessoires high-tech.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-medium">
              <Truck className="w-4 h-4" />
              Paiement à la livraison • {formatPrice(settings.shipping_fee, settings.currency)}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-[#0F172A] mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/" className="hover:text-[#2563EB] transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#2563EB] transition-colors">
                  Catalogue produits
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#2563EB] transition-colors">
                  Mon panier
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-sm font-semibold text-[#0F172A] mb-4">Espace Client</h4>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/login" className="hover:text-[#2563EB] transition-colors">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#2563EB] transition-colors">
                  Créer un compte
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-[#2563EB] transition-colors">
                  Suivre mes commandes
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#2563EB] transition-colors">
                  Mon profil
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-[#0F172A] mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-[#64748B]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>{settings.contact_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>{settings.contact_phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>{settings.contact_email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>
            © {new Date().getFullYear()} {settings.store_name || 'ShopNow'}. Tous droits réservés.
          </p>
          <p>Livraison partout au Maroc • Devise : {settings.currency || 'MAD'}</p>
        </div>
      </div>
    </footer>
  );
}
