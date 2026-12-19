import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import { useSettings } from '../hooks/useSettings';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../utils/formatters';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import ProductImage from '../components/products/ProductImage';

export default function MyOrderDetailsPage() {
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
    return <Spinner fullPage label="Chargement des détails de la commande..." />;
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Card>
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A] mb-2">Commande introuvable</h1>
          <p className="text-sm text-[#64748B] mb-6">{error}</p>
          <Link to="/my-orders">
            <Button>Retour à mes commandes</Button>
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link
        to="/my-orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#2563EB] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour à mes commandes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Commande #{order.id}</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Passée le {formatDate(order.created_at)}
          </p>
        </div>
        <Badge variant={statusMeta.variant} className="text-sm px-3.5 py-1">
          {statusMeta.label}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <h2 className="text-sm font-bold text-[#0F172A] mb-3">Livraison</h2>
          <p className="text-sm font-medium text-[#0F172A]">{order.customer_name}</p>
          <p className="text-sm text-[#64748B]">{order.customer_phone}</p>
          <p className="text-sm text-[#64748B] mt-1">
            {order.delivery_address}, {order.city}
          </p>
          {order.delivery_notes && (
            <p className="text-xs text-[#64748B] mt-2 pt-2 border-t border-slate-100">
              Instructions : {order.delivery_notes}
            </p>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0F172A] mb-3">Paiement & Totaux</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Mode de paiement</span>
              <span className="font-medium text-[#0F172A]">{order.payment_method}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Sous-total</span>
              <span>{formatPrice(order.subtotal, settings.currency)}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Livraison</span>
              <span>{formatPrice(order.shipping_fee, settings.currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#0F172A] pt-2 border-t border-slate-100">
              <span>Total</span>
              <span className="text-[#2563EB]">{formatPrice(order.total, settings.currency)}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-bold text-[#0F172A] mb-4">Articles commandés</h2>
        <div className="divide-y divide-slate-100">
          {(order.items || []).map((item) => (
            <div key={item.id} className="py-3.5 flex items-center gap-4">
              <div className="w-16 h-14 rounded-xl bg-[#F8FAFC] border border-slate-200/80 overflow-hidden shrink-0">
                <ProductImage src={item.product_image} alt={item.product_name} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] truncate">
                  {item.product_name}
                </p>
                <p className="text-xs text-[#64748B]">
                  {item.quantity} × {formatPrice(item.unit_price, settings.currency)}
                </p>
              </div>
              <p className="text-sm font-bold text-[#0F172A]">
                {formatPrice(item.line_total, settings.currency)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
