const ITEMS = ['Cafeterías', 'Barberías', 'Restaurantes', 'Gimnasios', 'Boutiques', 'Panaderías', 'Estéticas', 'Bares'];
const COPIES = 4; // dos mitades iguales: al recorrer una, la animación vuelve a empezar sin que se note

/** 03 · Marquesina con los giros de negocio. */
export function Marquee() {
  return (
    <section aria-label="Giros de negocio" className="rhl-marquee">
      <p className="sr-only">{ITEMS.join(', ')}</p>
      <div aria-hidden="true">
        {Array.from({ length: COPIES }, (_, copy) => ITEMS.map((item) => <span key={`${copy}-${item}`}>{item}</span>))}
      </div>
    </section>
  );
}
