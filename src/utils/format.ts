const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return currencyFormatter.format(safe);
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

export function formatDateBR(isoOrYmd: string): string {
  if (!isoOrYmd) return '—';
  const ymd = isoOrYmd.slice(0, 10);
  const parts = ymd.split('-');
  if (parts.length !== 3) return isoOrYmd;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
