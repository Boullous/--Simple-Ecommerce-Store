import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Chargement...', fullPage = false }) {
  if (fullPage) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-[#64748B]">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 py-8 text-[#64748B]">
      <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
