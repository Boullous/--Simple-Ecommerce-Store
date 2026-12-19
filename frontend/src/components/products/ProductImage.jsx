import { useState } from 'react';
import { Package } from 'lucide-react';
import { resolveImageUrl } from '../../utils/formatters';

export default function ProductImage({ src, alt, className = 'w-full h-full object-cover' }) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);

  if (!resolved || failed) {
    return (
      <div className="w-full h-full bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-400 p-4">
        <Package className="w-10 h-10 mb-1.5 text-slate-300" />
        <span className="text-xs font-medium text-center">Image indisponible</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || 'Produit'}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
