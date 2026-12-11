import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import IncidentForm from './IncidentForm';
import { incidentsApi } from '../../services/api';

vi.mock('../../services/api', () => ({
  incidentsApi: {
    create: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const services = [
  { _id: 'svc-1', name: 'Payments API', environment: 'Production' },
  { _id: 'svc-2', name: 'Auth Service', environment: 'Staging' },
];

const renderForm = (props = {}) =>
  render(
    <MemoryRouter>
      <IncidentForm open onClose={vi.fn()} onSaved={vi.fn()} services={services} {...props} />
    </MemoryRouter>
  );

describe('IncidentForm', () => {
  beforeEach(() => {
    incidentsApi.create.mockReset();
    incidentsApi.update.mockReset();
  });

  it('shows validation errors and does not call the API for an empty form', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Create incident' }));

    expect(await screen.findByText('Title must be at least 3 characters.')).toBeInTheDocument();
    expect(screen.getByText('Choose the affected service.')).toBeInTheDocument();
    expect(screen.getByText('Description must be at least 10 characters.')).toBeInTheDocument();
    expect(incidentsApi.create).not.toHaveBeenCalled();
  });

  it('creates an incident with trimmed values', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    const onClose = vi.fn();
    incidentsApi.create.mockResolvedValue({ data: { _id: 'new' } });

    renderForm({ onSaved, onClose });

    await user.type(screen.getByLabelText(/title/i), '  Checkout latency  ');
    await user.selectOptions(screen.getByLabelText(/affected service/i), 'svc-1');
    await user.type(
      screen.getByLabelText(/description/i),
      '  Checkout requests are slow in production.  '
    );
    await user.click(screen.getByRole('button', { name: 'Create incident' }));

    await waitFor(() => expect(incidentsApi.create).toHaveBeenCalledTimes(1));
    expect(incidentsApi.create).toHaveBeenCalledWith({
      title: 'Checkout latency',
      description: 'Checkout requests are slow in production.',
      severity: 'Medium',
      status: 'Open',
      service: 'svc-1',
      assignedTo: '',
      resolutionNotes: '',
    });
    expect(onSaved).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('maps server field errors back onto the form', async () => {
    const user = userEvent.setup();
    incidentsApi.create.mockRejectedValue({
      message: 'Validation failed',
      errors: [{ field: 'title', message: 'Title is already in use.' }],
    });

    renderForm();

    await user.type(screen.getByLabelText(/title/i), 'Duplicate incident');
    await user.selectOptions(screen.getByLabelText(/affected service/i), 'svc-1');
    await user.type(screen.getByLabelText(/description/i), 'Enough characters for validation.');
    await user.click(screen.getByRole('button', { name: 'Create incident' }));

    expect(await screen.findByText('Title is already in use.')).toBeInTheDocument();
    expect(screen.getByText('Check the highlighted fields.')).toBeInTheDocument();
  });

  it('prefills the form when editing', () => {
    renderForm({
      incident: {
        _id: 'inc-1',
        title: 'Existing incident',
        description: 'Existing description text.',
        severity: 'High',
        status: 'Investigating',
        service: { _id: 'svc-2', name: 'Auth Service' },
        assignedTo: 'On-call',
        resolutionNotes: 'Investigating',
      },
    });

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toHaveValue('Existing incident');
    expect(screen.getByLabelText(/severity/i)).toHaveValue('High');
    expect(screen.getByLabelText(/affected service/i)).toHaveValue('svc-2');
    expect(screen.getByLabelText(/assigned to/i)).toHaveValue('On-call');
  });
});
