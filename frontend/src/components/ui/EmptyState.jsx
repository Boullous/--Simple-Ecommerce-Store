export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="bg-[#F8FAFC] border border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#0F172A] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#64748B] max-w-md mb-5">{description}</p>}
      {action}
    </div>
  );
}
