export function formatCurrency(amount) {
  const formattedAmount = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0))

  return `${formattedAmount}mx`
}
