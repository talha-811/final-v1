export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${Date.now()}`;
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  message: string,
  productName?: string
): string {
  const digitsOnly = phoneNumber.replace(/[^0-9]/g, '');
  const text = productName
    ? `${message} — ${productName}`
    : message;
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(text)}`;
}
