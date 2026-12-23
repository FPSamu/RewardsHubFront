/** Precios en MXN, compartidos por la apertura y la sección de precios. */
export const PRICE_MONTH = 399;
export const PRICE_YEAR = 3599;

export const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
