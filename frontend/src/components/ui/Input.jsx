import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, helperText, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[#0F172A] mb-1.5">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0F172A] bg-white placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
        } disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
      {!error && helperText && <p className="mt-1.5 text-xs text-[#64748B]">{helperText}</p>}
    </div>
  );
});

export default Input;
