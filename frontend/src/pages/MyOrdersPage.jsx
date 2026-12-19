import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, PackageCheck, ShoppingBag } from 'lucide-react';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import { useSettings } from '../hooks/useSettings';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../utils/formatters';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';

export default function MyOrdersPage() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    orderService
      .getMyOrders()
      .then((data) => {
        if (active) setOrders(data || []);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Impossible de charger vos commandes.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Mes Commandes</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Consultez l’historique et le statut de toutes vos commandes
        </p>
      </div>

      {loading ? (
        <Spinner label="Chargement de vos commandes..." />
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="Aucune commande passée"
          description="Vous n’avez pas encore passé de commande sur ShopNow."
          action={
            <Link to="/products">
              <Button>
                <ShoppingBag className="w-4 h-4" />
                Découvrir le catalogue
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_META[order.status] || {
              label: order.status,
              variant: 'default',
            };
            return (
              <Card key={order.id} className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-bold text-[#0F172A]">
                        Commande #{order.id}
                      </span>
                      <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      Passée le {formatDate(order.created_at)} • {order.items_count} article(s) •{' '}
                      {order.city}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#64748B]">{order.payment_method}</p>
                      <p className="text-base font-bold text-[#2563EB]">
                        {formatPrice(order.total, settings.currency)}
                      </p>
                    </div>

                    <Link to={`/my-orders/${order.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                        Détails
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
