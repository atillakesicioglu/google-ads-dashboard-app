export function formatNumber(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}

export function formatCurrency(value: number, currencyCode = "TRY") {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatPercent(value: number) {
  return `%${new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 2
  }).format(value)}`;
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}
