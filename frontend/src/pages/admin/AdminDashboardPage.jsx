import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Award,
  Users,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import ProductImage from '../../components/products/ProductImage';

export default function AdminDashboardPage() {
  const { settings } = useSettings();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminService
      .getStats()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Impossible de charger les statistiques.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner fullPage label="Chargement du tableau de bord..." />;
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const { stats, recent_orders: recentOrders, low_stock_products: lowStockProducts } = data;

  const statCards = [
    {
      label: 'Total produits',
      value: stats.total_products,
      icon: Package,
      color: 'bg-blue-50 text-[#2563EB]',
    },
    {
      label: 'Total commandes',
      value: stats.total_orders,
      icon: ShoppingBag,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'En attente',
      value: stats.pending_orders,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Confirmées',
      value: stats.confirmed_orders,
      icon: CheckCircle2,
      color: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Livrées',
      value: stats.completed_orders,
      icon: Award,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Clients inscrits',
      value: stats.total_customers,
      icon: Users,
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Tableau de bord</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Vue d’ensemble en temps réel de la boutique {settings.store_name}
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span className="text-xs text-[#64748B]">Chiffre d’affaires :</span>
          <span className="text-sm font-bold text-[#0F172A]">
            {formatPrice(stats.total_revenue, settings.currency)}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-[#64748B]">{item.label}</p>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-1">{item.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-7" padding={false}>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">Commandes récentes</h2>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              Tout voir <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-[#64748B]">Aucune commande enregistrée.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B]">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Commande</th>
                    <th className="px-4 py-3 font-semibold">Client</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-6 py-3 font-semibold">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || {
                      label: order.status,
                      variant: 'default',
                    };
                    return (
                      <tr key={order.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-6 py-3.5">
                          <span className="font-semibold text-[#0F172A]">#{order.id}</span>
                          <p className="text-xs text-[#64748B]">{formatDate(order.created_at, false)}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-medium text-[#0F172A]">{order.customer_name}</span>
                          <p className="text-xs text-[#64748B]">{order.city}</p>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#0F172A]">
                          {formatPrice(order.total, settings.currency)}
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Low Stock Products */}
        <Card className="lg:col-span-5" padding={false}>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Stock faible (≤ 5)
            </h2>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              Gérer <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="p-6 text-sm text-[#64748B]">
              Tous les produits disposent d’un stock suffisant.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="px-6 py-3.5 flex items-center gap-3">
                  <div className="w-11 h-10 rounded-lg bg-[#F8FAFC] border border-slate-200 overflow-hidden shrink-0">
                    <ProductImage src={product.image} alt={product.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">{product.name}</p>
                    <p className="text-xs text-[#64748B]">{product.category_name}</p>
                  </div>
                  <Badge variant={product.stock <= 0 ? 'danger' : 'warning'}>
                    {product.stock <= 0 ? 'Rupture (0)' : `${product.stock} restant(s)`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
