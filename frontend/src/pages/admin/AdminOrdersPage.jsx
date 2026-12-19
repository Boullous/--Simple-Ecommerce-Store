import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ShoppingBag } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import {
  formatDate,
  formatPrice,
  ORDER_STATUS_META,
  ORDER_TRANSITIONS,
} from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import ProductImage from '../../components/products/ProductImage';

export default function AdminOrdersPage() {
  const { settings } = useSettings();
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getOrders({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      });
      setOrders(data || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors du chargement des commandes.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openOrderDetails = async (orderId) => {
    setDetailLoading(true);
    setSelectedOrder({ id: orderId });
    try {
      const fullOrder = await adminService.getOrderById(orderId);
      setSelectedOrder(fullOrder);
    } catch (err) {
      toast.error(extractApiError(err, 'Impossible de charger les détails.'));
      setSelectedOrder(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingStatus(true);
    try {
      const updated = await adminService.updateOrderStatus(orderId, nextStatus);
      toast.success(
        `Commande #${orderId} passée à "${ORDER_STATUS_META[nextStatus]?.label || nextStatus}".`
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o))
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      toast.error(extractApiError(err, 'Impossible de modifier le statut.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Gestion des commandes</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Consultez les commandes clients et suivez l’avancement des livraisons
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par N° commande, client ou téléphone..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="md:col-span-5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Orders Table */}
      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des commandes..." />
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            Aucune commande trouvée.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">N°</th>
                  <th className="px-4 py-3.5 font-semibold">Client</th>
                  <th className="px-4 py-3.5 font-semibold">Date</th>
                  <th className="px-4 py-3.5 font-semibold">Total</th>
                  <th className="px-4 py-3.5 font-semibold">Paiement</th>
                  <th className="px-4 py-3.5 font-semibold">Statut</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || {
                    label: order.status,
                    variant: 'default',
                  };
                  return (
                    <tr key={order.id} className="hover:bg-[#F8FAFC]/80">
                      <td className="px-6 py-4 font-bold text-[#0F172A]">#{order.id}</td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#0F172A]">{order.customer_name}</p>
                        <p className="text-xs text-[#64748B]">
                          {order.customer_phone} • {order.city}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#64748B]">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#0F172A]">
                        {formatPrice(order.total, settings.currency)}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#64748B]">{order.payment_method}</td>
                      <td className="px-4 py-4">
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openOrderDetails(order.id)}
                        >
                          <Eye className="w-4 h-4" />
                          Détails
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Order Details Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Commande #${selectedOrder.id}` : 'Détails de la commande'}
        maxWidth="max-w-2xl"
      >
        {detailLoading || !selectedOrder?.items ? (
          <Spinner label="Chargement des détails..." />
        ) : (
          <div className="space-y-6">
            {/* Status Updater */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#64748B]">Statut actuel</p>
                <div className="mt-1">
                  <Badge variant={ORDER_STATUS_META[selectedOrder.status]?.variant || 'default'}>
                    {ORDER_STATUS_META[selectedOrder.status]?.label || selectedOrder.status}
                  </Badge>
                </div>
              </div>

              {(ORDER_TRANSITIONS[selectedOrder.status] || []).length > 0 ? (
                <div className="flex items-center gap-2">
                  <label htmlFor="order-status-select" className="text-xs font-medium text-[#0F172A]">
                    Changer vers :
                  </label>
                  <select
                    id="order-status-select"
                    value=""
                    disabled={updatingStatus}
                    onChange={(e) => {
                      if (e.target.value) {
                        handleStatusChange(selectedOrder.id, e.target.value);
                      }
                    }}
                    className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="">Sélectionner un statut...</option>
                    {(ORDER_TRANSITIONS[selectedOrder.status] || []).map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_META[st]?.label || st}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="text-xs text-[#64748B] italic">
                  Statut final (aucune modification ultérieure).
                </p>
              )}
            </div>

            {/* Customer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl border border-slate-200/80">
                <p className="text-xs font-semibold uppercase text-[#64748B] mb-2">Client</p>
                <p className="font-semibold text-[#0F172A]">{selectedOrder.customer_name}</p>
                <p className="text-[#64748B]">{selectedOrder.customer_phone}</p>
                {selectedOrder.user_email && (
                  <p className="text-xs text-[#64748B] mt-1">{selectedOrder.user_email}</p>
                )}
              </div>
              <div className="p-4 rounded-xl border border-slate-200/80">
                <p className="text-xs font-semibold uppercase text-[#64748B] mb-2">Livraison</p>
                <p className="font-medium text-[#0F172A]">{selectedOrder.city}</p>
                <p className="text-[#64748B]">{selectedOrder.delivery_address}</p>
                {selectedOrder.delivery_notes && (
                  <p className="text-xs text-[#64748B] mt-1">
                    Note : {selectedOrder.delivery_notes}
                  </p>
                )}
              </div>
            </div>

            {/* Items */}
            <div>
              <h4 className="text-sm font-bold text-[#0F172A] mb-2">Articles commandés</h4>
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl px-4">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center gap-3">
                    <div className="w-12 h-10 rounded-lg bg-[#F8FAFC] border border-slate-200 overflow-hidden shrink-0">
                      <ProductImage src={item.product_image} alt={item.product_name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#0F172A] truncate">
                        {item.product_name}
                      </p>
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
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-sm pt-2 border-t border-slate-100">
              <div className="flex justify-between text-[#64748B]">
                <span>Sous-total</span>
                <span>{formatPrice(selectedOrder.subtotal, settings.currency)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Frais de livraison</span>
                <span>{formatPrice(selectedOrder.shipping_fee, settings.currency)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#0F172A] pt-1">
                <span>Total ({selectedOrder.payment_method})</span>
                <span className="text-[#2563EB]">
                  {formatPrice(selectedOrder.total, settings.currency)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
