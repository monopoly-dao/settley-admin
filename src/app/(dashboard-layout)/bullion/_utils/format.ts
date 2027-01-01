export const DEFAULT_MOCK_USDC_ADDRESS =
  process.env.NEXT_PUBLIC_MOCK_USDC_ADDRESS ||
  '0x684af1e5ba01ee7ddd4053da6ddfb6abe4beb3e2';

export const PUBLIC_WEB_URL =
  process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000';

export function truncateAddress(address: string | null | undefined): string {
  if (!address) return '—';
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatWeightOz(weightOz: number | null | undefined): string {
  if (weightOz == null || !Number.isFinite(weightOz)) return '—';
  const grams = (weightOz * 31.1035).toFixed(1);
  return `${weightOz} troy oz (${grams} g)`;
}

export function slugifySymbol(raw: string, metal: string): string {
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!clean) return '';
  const match = clean.match(/(\d+)$/);
  if (match && (metal === 'SILVER' || metal === 'GOLD')) {
    return `${metal.toLowerCase()}-${match[1]}`;
  }
  return clean;
}
