/** Código que alarga la prueba gratis. El servidor lo valida al elegir el plan. */
export function PromoCodeField({ value, onChange, disabled }) {
  return (
    <div className="mb-10 max-w-sm mx-auto text-center">
      <label htmlFor="promo-code" className="block text-white/70 text-[13px] font-semibold mb-2">
        ¿Tienes un código de promoción?
      </label>
      <input
        id="promo-code"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Escríbelo aquí"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-describedby="promo-code-help"
        className="w-full rounded-full px-5 py-3 text-center text-[16px] font-bold uppercase text-white placeholder:normal-case placeholder:font-normal placeholder:text-white/50 bg-white/5 border border-white/20 focus:outline-none focus:border-amber-400 disabled:opacity-50"
      />
      <p id="promo-code-help" className="mt-2 text-white/60 text-[12px]">
        Se aplica al elegir tu plan. Verás tus días gratis antes de confirmar.
      </p>
    </div>
  );
}
