import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import plate from '../../assets/landing/counter-wood.webp';
import { SIGNUP_BUSINESS } from './links';
import { money, PRICE_MONTH, PRICE_YEAR } from './pricing';
import { useReveal } from './reveal';

const PLANS = [
  {
    name: 'Mensual',
    period: 'Cada mes',
    price: PRICE_MONTH,
    note: 'Pagas mes a mes y cancelas cuando quieras.',
  },
  {
    name: 'Anual',
    period: 'Cada año',
    price: PRICE_YEAR,
    note: `Menos de $300 al mes. Ahorras ${money(PRICE_MONTH * 12 - PRICE_YEAR)} al año.`,
    best: true,
  },
];

const PRINT = {
  hidden: { clipPath: 'inset(0 -40px 100% -40px)', y: -24 },
  shown: (i) => ({
    clipPath: 'inset(0 -40px -60px -40px)',
    y: 0,
    transition: { duration: 1.1, delay: i * 0.25, ease: [0.3, 0, 0.2, 1] },
  }),
};
const STAMP = {
  hidden: { opacity: 0, scale: 1.9 },
  shown: { opacity: 1, scale: 1, transition: { delay: 1.25, type: 'spring', stiffness: 420, damping: 22 } },
};

function Receipt({ plan, index }) {
  return (
    <motion.li variants={PRINT} custom={index}>
      <article className="rhl-receipt">
        {plan.best && (
          <motion.p variants={STAMP} className="rhl-stamp">
            Mejor <br />
            precio
          </motion.p>
        )}
        <h3>{plan.name}</h3>
        <dl>
          <div>
            <dt>Primer mes</dt>
            <dd>$0</dd>
          </div>
          <div>
            <dt>{plan.period}</dt>
            <dd>{money(plan.price)}</dd>
          </div>
        </dl>
        <p>{plan.note}</p>
        <dl>
          <div className="rhl-total">
            <dt>Hoy pagas</dt>
            <dd>$0</dd>
          </div>
        </dl>
        <Link to={SIGNUP_BUSINESS} aria-label={`Empezar mes gratis, plan ${plan.name.toLowerCase()}`} className="rhl-cta">
          Empezar mes gratis
        </Link>
      </article>
    </motion.li>
  );
}

/** 06 · Precios: los dos planes, como tickets que salen de la impresora. */
export function PricingSection() {
  const calm = useReducedMotion();
  const reveal = useReveal();
  return (
    <section id="precios" className="rhl-pricing" style={{ backgroundImage: `url(${plate})` }}>
      <motion.h2 {...reveal()}>Un mes gratis. Después, un precio claro.</motion.h2>
      <motion.ul
        className="rhl-receipts"
        initial={calm ? false : 'hidden'}
        whileInView="shown"
        viewport={{ once: true, amount: 0.25 }}
      >
        {PLANS.map((plan, i) => (
          <Receipt key={plan.name} plan={plan} index={i} />
        ))}
      </motion.ul>
      <p className="rhl-note">
        Precios en pesos mexicanos. Los dos planes incluyen todo: clientes y puntos ilimitados, reportes, sucursales y empleados.
        Pedimos una tarjeta para activar la prueba, y no se cobra nada durante los primeros 30 días.
      </p>
    </section>
  );
}
