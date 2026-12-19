import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatPrice, ORDER_STATUS_META } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';

export default function AdminCustomersPage() {
  const { settings } = useSettings();
  const toast = useToast();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedData, setSelectedData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getCustomers({ search: search.trim() || undefined });
      setCustomers(data || []);
    } catch (err) {
      toast.error(extractApiError(err, 'Erreur lors du chargement des clients.'));
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openDetails = async (customerId) => {
    setDetailLoading(true);
    setSelectedData({ customer: { id: customerId }, orders: [] });
    try {
      const data = await adminService.getCustomerById(customerId);
      setSelectedData(data);
    } catch (err) {
      toast.error(extractApiError(err, 'Impossible de charger ce client.'));
      setSelectedData(null);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Gestion des clients</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Consultez les comptes clients inscrits et leur historique d’achats
        </p>
      </div>

      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, e-mail ou téléphone..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </Card>

      <Card padding={false}>
        {loading ? (
          <Spinner label="Chargement des clients..." />
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            Aucun client trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAFC] text-xs uppercase text-[#64748B] border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Client</th>
                  <th className="px-4 py-3.5 font-semibold">Téléphone</th>
                  <th className="px-4 py-3.5 font-semibold">Inscription</th>
                  <th className="px-4 py-3.5 font-semibold">Commandes</th>
                  <th className="px-4 py-3.5 font-semibold">Total dépensé</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8FAFC]/80">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#0F172A]">{c.name}</p>
                      <p className="text-xs text-[#64748B]">{c.email}</p>
                    </td>
                    <td className="px-4 py-4 text-[#0F172A]">{c.phone}</td>
                    <td className="px-4 py-4 text-xs text-[#64748B]">
                      {formatDate(c.created_at, false)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="primary">{c.orders_count}</Badge>
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#0F172A]">
                      {formatPrice(c.total_spent, settings.currency)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => openDetails(c.id)}>
                        <Eye className="w-4 h-4" />
                        Historique
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(selectedData)}
        onClose={() => setSelectedData(null)}
        title="Détails du client"
        maxWidth="max-w-2xl"
      >
        {detailLoading || !selectedData?.customer?.email ? (
          <Spinner label="Chargement du profil client..." />
        ) : (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Nom complet</p>
                <p className="font-semibold text-[#0F172A]">{selectedData.customer.name}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Adresse e-mail</p>
                <p className="font-medium text-[#0F172A]">{selectedData.customer.email}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Téléphone</p>
                <p className="font-medium text-[#0F172A]">{selectedData.customer.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Inscrit le</p>
                <p className="font-medium text-[#0F172A]">
                  {formatDate(selectedData.customer.created_at, false)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#0F172A] mb-3">
                Historique des commandes ({selectedData.orders.length})
              </h4>
              {selectedData.orders.length === 0 ? (
                <p className="text-sm text-[#64748B]">Aucune commande passée par ce client.</p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4">
                  {selectedData.orders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || {
                      label: order.status,
                      variant: 'default',
                    };
                    return (
                      <div
                        key={order.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <span className="font-semibold text-[#0F172A]">Commande #{order.id}</span>
                          <p className="text-xs text-[#64748B]">
                            {formatDate(order.created_at)} • {order.city}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                          <span className="font-bold text-[#0F172A]">
                            {formatPrice(order.total, settings.currency)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
