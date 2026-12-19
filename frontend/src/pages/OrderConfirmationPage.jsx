import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, PackageCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import { useSettings } from '../hooks/useSettings';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../utils/formatters';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import ProductImage from '../components/products/ProductImage';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const { settings } = useSettings();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    orderService
      .getOrderById(id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Commande introuvable.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Spinner fullPage label="Chargement de votre confirmation..." />;
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Card>
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A] mb-2">Commande inaccessible</h1>
          <p className="text-sm text-[#64748B] mb-6">{error}</p>
          <Link to="/my-orders">
            <Button>Voir mes commandes</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status] || {
    label: order.status,
    variant: 'default',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Merci pour votre commande !
        </h1>
        <p className="text-sm text-[#64748B] mt-2">
          Votre commande <span className="font-semibold text-[#0F172A]">#{order.id}</span> a bien
          été enregistrée le {formatDate(order.created_at)}.
        </p>
      </div>

      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs text-[#64748B]">Numéro de commande</p>
            <p className="text-sm font-bold text-[#0F172A] mt-0.5">#{order.id}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Statut</p>
            <div className="mt-1">
              <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Mode de paiement</p>
            <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{order.payment_method}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Total</p>
            <p className="text-sm font-bold text-[#2563EB] mt-0.5">
              {formatPrice(order.total, settings.currency)}
            </p>
          </div>
        </div>

        <div className="py-5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-[#0F172A] mb-2">Adresse de livraison</h2>
          <p className="text-sm text-[#0F172A] font-medium">
            {order.customer_name} • {order.customer_phone}
          </p>
          <p className="text-sm text-[#64748B]">
            {order.delivery_address}, {order.city}
          </p>
          {order.delivery_notes && (
            <p className="text-xs text-[#64748B] mt-1">Note : {order.delivery_notes}</p>
          )}
        </div>

        <div className="pt-5">
          <h2 className="text-sm font-bold text-[#0F172A] mb-3">Produits commandés</h2>
          <div className="divide-y divide-slate-100">
            {(order.items || []).map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-[#F8FAFC] border border-slate-200/80 overflow-hidden shrink-0">
                  <ProductImage src={item.product_image} alt={item.product_name} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] truncate">{item.product_name}</p>
                  <p className="text-xs text-[#64748B]">
                    {item.quantity} × {formatPrice(item.unit_price, settings.currency)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {formatPrice(item.line_total, settings.currency)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Sous-total</span>
              <span>{formatPrice(order.subtotal, settings.currency)}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Frais de livraison</span>
              <span>{formatPrice(order.shipping_fee, settings.currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#0F172A] pt-1">
              <span>Total</span>
              <span className="text-[#2563EB]">{formatPrice(order.total, settings.currency)}</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/my-orders">
          <Button variant="outline">
            <PackageCheck className="w-4 h-4" />
            Voir mes commandes
          </Button>
        </Link>
        <Link to="/products">
          <Button>
            Continuer mes achats
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
