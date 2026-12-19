import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Truck, ShoppingCart, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import { formatPrice } from '../utils/formatters';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Textarea from '../components/ui/Textarea';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import ProductImage from '../components/products/ProductImage';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clearCart, syncCartWithServer } = useCart();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    city: '',
    delivery_address: '',
    delivery_notes: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [notices, setNotices] = useState([]);
  const [syncing, setSyncing] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.name || '',
        customer_phone: prev.customer_phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    if (items.length === 0) {
      setSyncing(false);
      return;
    }

    syncCartWithServer()
      .then((res) => {
        if (!active) return;
        if (res.notices?.length > 0) {
          setNotices(res.notices);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setSyncing(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shippingFee = items.length > 0 ? Number(settings.shipping_fee || 0) : 0;
  const total = subtotal + shippingFee;

  const validate = () => {
    const next = {};
    if (!form.customer_name.trim() || form.customer_name.trim().length < 2) {
      next.customer_name = 'Le nom complet est obligatoire.';
    }
    if (!form.customer_phone.trim() || form.customer_phone.trim().length < 8) {
      next.customer_phone = 'Le numéro de téléphone est obligatoire.';
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      next.city = 'La ville est obligatoire.';
    }
    if (!form.delivery_address.trim() || form.delivery_address.trim().length < 5) {
      next.delivery_address = 'Veuillez saisir l’adresse complète de livraison.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (items.length === 0) {
      toast.error('Votre panier est vide.');
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    try {
      const order = await orderService.createOrder({
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        city: form.city.trim(),
        delivery_address: form.delivery_address.trim(),
        delivery_notes: form.delivery_notes.trim() || null,
        payment_method: 'Paiement à la livraison',
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      });

      clearCart();
      toast.success(`Commande #${order.id} confirmée avec succès !`);
      navigate(`/order-confirmation/${order.id}`, { replace: true });
    } catch (err) {
      const msg = extractApiError(err, 'Impossible de valider votre commande.');
      setServerError(msg);
      toast.error(msg);
      // Re-sync cart in case stock changed concurrently
      syncCartWithServer().catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  if (syncing) {
    return <Spinner fullPage label="Préparation de votre commande..." />;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          icon={ShoppingCart}
          title="Votre panier est vide"
          description="Ajoutez au moins un article avant de procéder au paiement à la livraison."
          action={
            <Link to="/products">
              <Button>Parcourir le catalogue</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#2563EB] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour au panier
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-2">
        Finaliser la commande
      </h1>
      <p className="text-sm text-[#64748B] mb-8">
        Renseignez vos coordonnées de livraison et vérifiez votre récapitulatif avant confirmation.
      </p>

      {notices.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            {notices.map((n, i) => (
              <p key={i}>{n}</p>
            ))}
          </div>
        </div>
      )}

      {serverError && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" noValidate>
        {/* Delivery Info */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-[#0F172A] mb-5">
              Informations de livraison
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom complet"
                name="customer_name"
                required
                placeholder="Nom et prénom"
                value={form.customer_name}
                onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                error={errors.customer_name}
              />

              <Input
                label="Numéro de téléphone"
                name="customer_phone"
                type="tel"
                required
                placeholder="06 12 34 56 78"
                value={form.customer_phone}
                onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
                error={errors.customer_phone}
              />
            </div>

            <div className="mt-4">
              <Input
                label="Ville"
                name="city"
                required
                placeholder="Casablanca, Rabat, Marrakech, Tanger..."
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                error={errors.city}
              />
            </div>

            <div className="mt-4">
              <Input
                label="Adresse complète de livraison"
                name="delivery_address"
                required
                placeholder="N°, Rue, Quartier, Immeuble / Appartement"
                value={form.delivery_address}
                onChange={(e) => setForm((f) => ({ ...f, delivery_address: e.target.value }))}
                error={errors.delivery_address}
              />
            </div>

            <div className="mt-4">
              <Textarea
                label="Instructions de livraison (optionnel)"
                name="delivery_notes"
                rows={3}
                placeholder="Ex : Appeler avant de passer, disponible après 17h..."
                value={form.delivery_notes}
                onChange={(e) => setForm((f) => ({ ...f, delivery_notes: e.target.value }))}
              />
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">Mode de paiement</h2>
            <div className="flex items-center gap-3.5 p-4 rounded-xl border-2 border-[#2563EB] bg-blue-50/50">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#0F172A]">
                  Paiement à la livraison (Cash on Delivery)
                </p>
                <p className="text-xs text-[#64748B]">
                  Vous payez en espèces à la réception de votre colis.
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0" />
            </div>
          </Card>
        </div>

        {/* Order Review */}
        <div className="lg:col-span-5">
          <Card>
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Récapitulatif de la commande
            </h2>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1 mb-4">
              {items.map((item) => (
                <div key={item.product_id} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-12 rounded-lg bg-[#F8FAFC] border border-slate-200/80 overflow-hidden shrink-0">
                    <ProductImage src={item.image} alt={item.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">{item.name}</p>
                    <p className="text-xs text-[#64748B]">
                      {item.quantity} × {formatPrice(item.price, settings.currency)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] shrink-0">
                    {formatPrice(item.price * item.quantity, settings.currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4 pb-4">
              <div className="flex justify-between text-[#64748B]">
                <span>Sous-total</span>
                <span className="font-medium text-[#0F172A]">
                  {formatPrice(subtotal, settings.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Frais de livraison</span>
                <span className="font-medium text-[#0F172A]">
                  {formatPrice(shippingFee, settings.currency)}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-slate-200 pt-4 mb-6">
              <span className="text-base font-bold text-[#0F172A]">Total à payer</span>
              <span className="text-xl font-extrabold text-[#2563EB]">
                {formatPrice(total, settings.currency)}
              </span>
            </div>

            <Button type="submit" size="lg" loading={submitting} className="w-full">
              Confirmer la commande
            </Button>
          </Card>
        </div>
      </form>
    </div>
  );
}
