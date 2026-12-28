// Durante la edición se permiten separadores incompletos. Al guardar, parseExpenseAmount valida el importe completo.
export function acceptAmountEdit(previous, next) {
  return next === '' || /^\d+(?:\.\d+)*(?:\.|,\d{0,2})?$/.test(next)
    ? next : previous;
}

// El punto agrupa miles en 125.000; los teclados decimales también pueden enviar 12.50.
export function parseExpenseAmount(value) {
  const text = value.trim();
  const grouped = /^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/;
  if (!grouped.test(text) && !/^\d+(?:[.,]\d{1,2})?$/.test(text)) return null;
  const normalized = grouped.test(text) ? text.replaceAll('.', '') : text;
  const [whole, fraction = ''] = normalized.split(/[.,]/);
  const cents = Number(whole + fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents > 0 ? cents / 100 : null;
}
