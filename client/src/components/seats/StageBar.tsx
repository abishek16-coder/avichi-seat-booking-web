export function StageBar() {
  return (
    <div className="relative mx-auto mb-7 w-full max-w-3xl sm:mb-11" aria-label="Stage">
      <div className="relative mx-auto h-10 overflow-hidden rounded-t-[50%] border border-b-0 border-champagne/20 bg-champagne/[0.08] sm:h-16">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-champagne/40" />
        <p className="absolute inset-x-0 bottom-2 text-center text-[11px] text-champagne/60">
          Stage
        </p>
      </div>
      <div aria-hidden="true" className="mt-3 h-px bg-white/10" />
    </div>
  )
}
