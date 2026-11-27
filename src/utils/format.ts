const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const quantityFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return currencyFormatter.format(safe);
}

export function formatQuantity(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return quantityFormatter.format(safe);
}

export function parseDecimalInput(raw: string): number {
  const cleaned = raw
    .trim()
    .replace(/R\$\s?/gi, '')
    .replace(/\s+/g, '');

  if (!cleaned) return 0;

  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.');
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) / 100 : 0;
}

export function normalizeProductNameKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDateBR(isoOrYmd: string): string {
  if (!isoOrYmd) return '—';
  const ymd = isoOrYmd.slice(0, 10);
  const parts = ymd.split('-');
  if (parts.length !== 3) return isoOrYmd;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
