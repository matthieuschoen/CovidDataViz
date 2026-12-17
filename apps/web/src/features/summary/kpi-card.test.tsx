import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KpiCard } from './kpi-card';

describe('KpiCard', () => {
  it('affiche le libellé et la valeur exacte au survol', () => {
    render(<KpiCard label="Décès" value={7000000} />);
    expect(screen.getByText('Décès')).toBeInTheDocument();
    expect(screen.getByTitle(/7\s000\s000/)).toBeInTheDocument();
  });
});
