import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Truck, Sparkles, Tag } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { extractApiError } from '../services/api';
import ProductCard from '../components/products/ProductCard';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import { useSettings } from '../hooks/useSettings';
import { formatPrice } from '../utils/formatters';

export default function HomePage() {
  const { settings } = useSettings();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newProducts, setNewProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      setLoading(true);
      setError('');
      try {
        const [cats, featuredRes, newestRes] = await Promise.all([
          categoryService.getCategories(),
          productService.getProducts({ featured: 'true', limit: 4 }),
          productService.getProducts({ sort: 'newest', limit: 8 }),
        ]);

        if (!active) return;
        setCategories(cats || []);
        setFeaturedProducts(featuredRes.products || []);
        setNewProducts(newestRes.products || []);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err, 'Impossible de charger les produits.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Livraison partout au Maroc • Paiement à la livraison
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0F172A] leading-[1.15]">
                La technologie moderne, livrée chez vous en toute confiance.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] max-w-2xl leading-relaxed">
                Découvrez notre sélection de smartphones, ordinateurs, équipements audio et
                accessoires certifiés au meilleur prix en dirhams marocains (MAD). Commandez en
                ligne et payez uniquement à la réception.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/products">
                  <Button size="lg">
                    Découvrir le catalogue
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="lg">
                    Créer un compte client
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F8FAFC]">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      Paiement à la livraison (COD)
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      Réglez votre commande en espèces directement au livreur. Frais fixes de{' '}
                      {formatPrice(settings.shipping_fee, settings.currency)}.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F8FAFC]">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      Stock vérifié en temps réel
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      Chaque produit affiché reflète la disponibilité réelle dans notre entrepôt.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#F8FAFC]">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      Suivi de commande transparent
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      Consultez l’évolution de votre commande étape par étape depuis votre espace.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Spinner label="Chargement de la boutique..." />
        </div>
      ) : error ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        </div>
      ) : (
        <>
          {/* Featured Categories */}
          {categories.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F172A]">Catégories populaires</h2>
                  <p className="text-sm text-[#64748B] mt-1">
                    Parcourez nos rayons par univers technologique
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Tout voir <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.slice(0, 6).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.id}`}
                    className="group p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 hover:bg-white hover:border-[#2563EB]/40 hover:shadow-sm transition-all flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Tag className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <h3 className="font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate">
                          {cat.name}
                        </h3>
                      </div>
                      {cat.description && (
                        <p className="text-xs text-[#64748B] line-clamp-2">{cat.description}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[#0F172A]">
                      {cat.product_count}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Featured Products */}
          {featuredProducts.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#0F172A]">Produits en vedette</h2>
                  <p className="text-sm text-[#64748B] mt-1">
                    Nos meilleures sélections du moment
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Voir le catalogue <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Newest Products */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Nouveautés & Catalogue</h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Les derniers arrivages disponibles à la commande
                </p>
              </div>
              <Link
                to="/products"
                className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                Tous les produits <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
