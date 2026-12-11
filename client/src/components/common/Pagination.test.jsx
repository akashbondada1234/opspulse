import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from './Pagination';

const pagination = { page: 1, limit: 10, total: 12, totalPages: 2 };

describe('Pagination', () => {
  it('shows the current page and total records', () => {
    render(<Pagination pagination={pagination} onPageChange={vi.fn()} itemLabel="incidents" />);
    expect(screen.getByText('Page 1 of 2 · 12 incidents')).toBeInTheDocument();
  });

  it('disables the previous button on the first page', () => {
    render(<Pagination pagination={pagination} onPageChange={vi.fn()} itemLabel="incidents" />);
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  it('requests the next page', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination pagination={pagination} onPageChange={onPageChange} itemLabel="incidents" />);

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders nothing when there are no records', () => {
    const { container } = render(
      <Pagination
        pagination={{ page: 1, limit: 10, total: 0, totalPages: 0 }}
        onPageChange={vi.fn()}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
