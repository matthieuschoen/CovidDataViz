const nf = new Intl.NumberFormat('fr-FR');
const compact = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export const formatNumber = (n: number) => nf.format(n);

export const formatCompact = (n: number) => compact.format(n);

export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));
