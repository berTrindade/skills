export function formatDate(date, { locale = "en-US" } = {}) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date)
}
