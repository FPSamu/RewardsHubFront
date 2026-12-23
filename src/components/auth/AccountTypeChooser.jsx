import { BrandLogo } from '../ui/BrandLogo';

const OPTIONS = [
  {
    type: 'client',
    title: 'Quiero juntar puntos',
    body: 'Soy cliente. Uso mi QR en mis lugares favoritos y canjeo recompensas.',
    price: 'Siempre gratis',
  },
  {
    type: 'business',
    title: 'Tengo un negocio',
    body: 'Quiero dar puntos y recompensas a las personas que me compran.',
    price: '1 mes gratis, después $399 MXN al mes',
  },
];

/** Primer paso del registro: la persona dice quién es antes de ver un formulario. */
export function AccountTypeChooser({ onChoose, onSwitchToLogin, isMobile = false }) {
  return (
    <div className={`w-full ${isMobile ? 'max-w-[400px]' : 'max-w-[440px] px-10'}`}>
      {isMobile && (
        <div className="mb-8">
          <BrandLogo size="md" theme="dark" />
        </div>
      )}

      <h2 className="mb-1 text-[26px] font-extrabold leading-tight tracking-tight text-[#13110A]">
        ¿Cómo vas a usar RewardsHub?
      </h2>
      <p className="mb-6 text-[15px] text-[#6B5B2E]">Elige una opción para crear tu cuenta.</p>

      <div className="flex flex-col gap-3">
        {OPTIONS.map((o) => (
          <button
            key={o.type}
            type="button"
            onClick={() => onChoose(o.type)}
            className="group flex w-full items-center gap-4 rounded-2xl border border-[#D9C99C] bg-white p-5 text-left transition-colors duration-150 hover:border-[#13110A] hover:bg-[#FDF3DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13110A]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[18px] font-bold leading-tight text-[#13110A]">{o.title}</span>
              <span className="mt-1.5 block text-[14px] leading-snug text-[#6B5B2E]">{o.body}</span>
              <span className="mt-2.5 block text-[13px] font-semibold text-[#7E4A06]">{o.price}</span>
            </span>
            <svg
              aria-hidden
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#13110A"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        ))}
      </div>

      <p className="mt-6 text-center text-[13px] font-medium text-[#6B5B2E]">
        ¿Ya tienes una cuenta?{' '}
        <button type="button" onClick={onSwitchToLogin} className="font-semibold text-[#7E4A06] underline underline-offset-2">
          Inicia sesión
        </button>
      </p>
    </div>
  );
}
