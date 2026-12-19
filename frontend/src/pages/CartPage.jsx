import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, ArrowRight, AlertTriangle } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { formatPrice } from '../utils/formatters';
import ProductImage from '../components/products/ProductImage';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, syncCartWithServer } = useCart();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [syncing, setSyncing] = useState(false);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    if (items.length === 0) return;

    let active = true;
    setSyncing(true);
    syncCartWithServer()
      .then((res) => {
        if (!active) return;
        if (res.notices && res.notices.length > 0) {
          setNotices(res.notices);
        }
      })
      .catch(() => {
        // Keep current cart state if server check fails
      })
      .finally(() => {
        if (active) setSyncing(false);
      });

    return () => {
      active = false;
    };
    // Sync once on page visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shippingFee = items.length > 0 ? Number(settings.shipping_fee || 0) : 0;
  const total = subtotal + shippingFee;

  if (syncing && items.length > 0) {
    return <Spinner fullPage label="Vérification des prix et des stocks..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-2">Mon Panier</h1>
      <p className="text-sm text-[#64748B] mb-8">
        Vérifiez vos articles avant de passer à la livraison.
      </p>

      {notices.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900 space-y-1">
            <p className="font-semibold">Mise à jour de votre panier :</p>
            <ul className="list-disc list-inside space-y-0.5">
              {notices.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Votre panier est vide"
          description="Parcourez notre catalogue et ajoutez vos produits préférés à votre panier."
          action={
            <Link to="/products">
              <Button>Découvrir les produits</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const lineTotal = Number(item.price) * Number(item.quantity);
              return (
                <Card key={item.product_id} className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <Link
                      to={`/products/${item.product_id}`}
                      className="w-24 h-20 rounded-xl bg-[#F8FAFC] border border-slate-200/80 overflow-hidden shrink-0"
                    >
                      <ProductImage src={item.image} alt={item.name} />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="text-base font-semibold text-[#0F172A] hover:text-[#2563EB] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-[#64748B] mt-0.5">
                        Prix unitaire : {formatPrice(item.price, settings.currency)}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Stock disponible : {item.stock}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          aria-label="Diminuer la quantité"
                          className="p-2 text-[#0F172A] hover:bg-white rounded-l-xl"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold text-[#0F172A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity >= item.stock) {
                              toast.warning(`Stock maximal atteint (${item.stock}).`);
                              return;
                            }
                            updateQuantity(item.product_id, item.quantity + 1);
                          }}
                          aria-label="Augmenter la quantité"
                          className="p-2 text-[#0F172A] hover:bg-white rounded-r-xl"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[100px]">
                        <p className="text-sm font-bold text-[#0F172A]">
                          {formatPrice(lineTotal, settings.currency)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          removeFromCart(item.product_id);
                          toast.info(`"${item.name}" retiré du panier.`);
                        }}
                        aria-label={`Supprimer ${item.name}`}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <Card>
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">Récapitulatif</h2>

              <div className="space-y-3 text-sm border-b border-slate-100 pb-4 mb-4">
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

              <div className="flex justify-between items-center mb-6">
                <span className="text-base font-bold text-[#0F172A]">Total estimé</span>
                <span className="text-xl font-extrabold text-[#2563EB]">
                  {formatPrice(total, settings.currency)}
                </span>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={() => navigate('/checkout')}
              >
                Passer la commande
                <ArrowRight className="w-4 h-4" />
              </Button>

              <p className="text-xs text-center text-[#64748B] mt-3">
                Mode de paiement : Paiement à la livraison
              </p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
