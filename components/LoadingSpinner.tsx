export default function LoadingSpinner({ size = 'md', label }: { size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div
        className={`${sizes[size]} border-2 border-slate-700 border-t-emerald-400 rounded-full animate-spin`}
      />
      {label && <p className="text-sm text-slate-500">{label}</p>}
    </div>
  );
}
