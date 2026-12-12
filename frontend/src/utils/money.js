// ЛР 10: суммы штрафов приходят из API строкой/числом с двумя знаками (BigDecimal) — показываем «150,00 сом».
const money = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export function formatMoney(amount) {
  return `${money.format(Number(amount ?? 0))} сом`
}
