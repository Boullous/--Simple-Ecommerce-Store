import { Link } from 'react-router-dom';
import { Eye, ShoppingCart } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProductImage from './ProductImage';
import { formatPrice, getStockMeta } from '../../utils/formatters';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import { useSettings } from '../../hooks/useSettings';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { settings } = useSettings();
  const toast = useToast();
  const stockMeta = getStockMeta(product.stock);

  const handleAdd = () => {
    const res = addToCart(product, 1);
    if (!res.ok) {
      toast.error(res.reason);
      return;
    }
    if (res.clamped) {
      toast.warning(`Quantité limitée au stock disponible pour "${product.name}".`);
    } else {
      toast.success(`"${product.name}" ajouté au panier.`);
    }
  };

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col overflow-hidden">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-[5/4] bg-[#F8FAFC] overflow-hidden block"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant={stockMeta.variant}>{stockMeta.label}</Badge>
        </div>
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {product.category_name && (
          <span className="text-xs font-medium text-[#2563EB] mb-1 truncate">
            {product.category_name}
          </span>
        )}

        <Link
          to={`/products/${product.id}`}
          className="text-base font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors line-clamp-2 mb-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3 border-t border-slate-100">
          <p className="text-lg font-bold text-[#0F172A] mb-3">
            {formatPrice(product.price, settings.currency)}
          </p>

          <div className="flex items-center gap-2">
            <Link
              to={`/products/${product.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Détails
            </Link>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={!stockMeta.inStock}
              className="flex-1 text-xs py-2"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              {stockMeta.inStock ? 'Ajouter' : 'Indisponible'}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
