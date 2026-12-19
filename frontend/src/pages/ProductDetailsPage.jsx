import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingCart, Truck, ShieldCheck, AlertCircle } from 'lucide-react';
import { productService } from '../services/productService';
import { extractApiError } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { useSettings } from '../hooks/useSettings';
import { formatPrice, getStockMeta } from '../utils/formatters';
import ProductImage from '../components/products/ProductImage';
import ProductCard from '../components/products/ProductCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { settings } = useSettings();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError('');
      setQuantity(1);
      try {
        const data = await productService.getProductById(id);
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err, 'Produit introuvable.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Spinner fullPage label="Chargement du produit..." />;
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-10 space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold text-[#0F172A]">Produit introuvable</h1>
          <p className="text-sm text-[#64748B]">
            {error || 'Ce produit n’existe pas ou n’est plus disponible dans notre catalogue.'}
          </p>
          <Link to="/products" className="inline-block">
            <Button>Retour au catalogue</Button>
          </Link>
        </div>
      </div>
    );
  }

  const stockMeta = getStockMeta(product.stock);
  const maxStock = Number(product.stock) || 0;

  const handleQtyChange = (next) => {
    if (maxStock <= 0) return;
    const bounded = Math.max(1, Math.min(maxStock, next));
    setQuantity(bounded);
  };

  const handleAddToCart = () => {
    if (!stockMeta.inStock) {
      toast.error('Ce produit est actuellement en rupture de stock.');
      return;
    }
    if (quantity > maxStock) {
      toast.error(`La quantité maximale disponible est de ${maxStock}.`);
      setQuantity(maxStock);
      return;
    }

    const res = addToCart(product, quantity);
    if (!res.ok) {
      toast.error(res.reason);
      return;
    }
    if (res.clamped) {
      toast.warning(`Votre panier a été ajusté au stock disponible (${maxStock}).`);
    } else {
      toast.success(`${quantity} × "${product.name}" ajouté au panier.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#2563EB] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour au catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Product Image */}
        <div className="lg:col-span-6">
          <div className="aspect-[5/4] bg-[#F8FAFC] rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
            <ProductImage
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <Link
              to={`/products?category=${product.category_id}`}
              className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] hover:bg-blue-100"
            >
              {product.category_name}
            </Link>
            <Badge variant={stockMeta.variant}>
              {stockMeta.inStock ? `${stockMeta.label} (${maxStock} unités)` : stockMeta.label}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-4">{product.name}</h1>

          <p className="text-3xl font-extrabold text-[#2563EB] mb-6">
            {formatPrice(product.price, settings.currency)}
          </p>

          <div className="prose prose-sm text-[#64748B] mb-8 leading-relaxed">
            <p>{product.description}</p>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4 mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-medium text-[#0F172A]">Quantité :</span>

              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => handleQtyChange(quantity - 1)}
                  disabled={!stockMeta.inStock || quantity <= 1}
                  aria-label="Diminuer la quantité"
                  className="p-2.5 text-[#0F172A] hover:bg-slate-50 disabled:opacity-40 rounded-l-xl"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, maxStock)}
                  value={quantity}
                  disabled={!stockMeta.inStock}
                  onChange={(e) => handleQtyChange(parseInt(e.target.value, 10) || 1)}
                  aria-label="Quantité souhaitée"
                  className="w-14 text-center text-sm font-semibold text-[#0F172A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleQtyChange(quantity + 1)}
                  disabled={!stockMeta.inStock || quantity >= maxStock}
                  aria-label="Augmenter la quantité"
                  className="p-2.5 text-[#0F172A] hover:bg-slate-50 disabled:opacity-40 rounded-r-xl"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {stockMeta.inStock && (
                <span className="text-xs text-[#64748B]">{maxStock} disponible(s)</span>
              )}
            </div>

            <Button
              size="lg"
              onClick={handleAddToCart}
              disabled={!stockMeta.inStock}
              className="w-full"
            >
              <ShoppingCart className="w-5 h-5" />
              {stockMeta.inStock ? 'Ajouter au panier' : 'Rupture de stock'}
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#64748B]">
            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80">
              <Truck className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>
                Paiement à la livraison ({formatPrice(settings.shipping_fee, settings.currency)})
              </span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Produit vérifié et garanti</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-10 border-t border-slate-200">
          <h2 className="text-xl font-bold text-[#0F172A] mb-6">Produits similaires</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
