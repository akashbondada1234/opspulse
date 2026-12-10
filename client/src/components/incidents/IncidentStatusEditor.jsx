import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import Panel from '../common/Panel';
import Button from '../common/Button';
import FormField from '../common/FormField';
import { incidentsApi } from '../../services/api';

const statusOptions = ['Open', 'Investigating', 'Resolved'];

export default function IncidentStatusEditor({ incident, onSaved }) {
  const [status, setStatus] = useState(incident.status);
  const [resolutionNotes, setResolutionNotes] = useState(incident.resolutionNotes || '');
  const [saving, setSaving] = useState(false);

  const hasChanges =
    status !== incident.status || resolutionNotes.trim() !== (incident.resolutionNotes || '').trim();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      await incidentsApi.update(incident._id, {
        status,
        resolutionNotes: resolutionNotes.trim(),
      });
      toast.success('Incident updated');
      onSaved();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title="Investigation and resolution"
      description="Update the incident status and record what fixed or mitigated it."
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        <FormField label="Status" htmlFor="detail-status">
          <select
            id="detail-status"
            className="select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Resolution notes"
          htmlFor="detail-resolution"
          hint="Recommended when the incident moves to Resolved."
        >
          <textarea
            id="detail-resolution"
            className="textarea"
            rows={4}
            maxLength={2000}
            value={resolutionNotes}
            onChange={(event) => setResolutionNotes(event.target.value)}
            placeholder="Describe the fix, mitigation, or follow-up actions."
          />
        </FormField>

        <div className="form-actions">
          <Button type="submit" disabled={saving || !hasChanges}>
            <Save size={15} /> {saving ? 'Saving…' : 'Save update'}
          </Button>
          {!hasChanges ? <span className="form-actions__hint">No unsaved changes</span> : null}
        </div>
      </form>
    </Panel>
  );
}
