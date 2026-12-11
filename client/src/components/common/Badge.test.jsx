import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Badge from './Badge';

describe('Badge', () => {
  it('maps severity values to tone classes', () => {
    render(<Badge kind="severity" value="Critical" />);
    const badge = screen.getByText('Critical');
    expect(badge).toHaveClass('badge', 'badge--critical');
  });

  it('maps incident status values', () => {
    render(<Badge kind="incidentStatus" value="Resolved" />);
    expect(screen.getByText('Resolved')).toHaveClass('badge--success');
  });

  it('falls back to a neutral badge for unknown values', () => {
    render(<Badge kind="health" value="Unexpected" />);
    expect(screen.getByText('Unexpected')).toHaveClass('badge--neutral');
  });

  it('renders an unknown label when no value is provided', () => {
    render(<Badge kind="severity" />);
    expect(screen.getByText('Unknown')).toHaveClass('badge--neutral');
  });
});
