import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import FormError from '../components/common/FormError';
import LoadingState from '../components/common/LoadingState';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import SearchField from '../components/common/SearchField';
import Spinner from '../components/common/Spinner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../hooks/useToast';
import { leaveTypeService } from '../services/leaveTypeService';
import { getApiError, getValidationErrors } from '../utils/apiError';

const initialForm = {
  leaveTypeName: '',
  maximumDays: '1',
  description: '',
  isActive: true,
};

export default function LeaveTypesPage() {
  useDocumentTitle('Leave Types');
  const { showToast } = useToast();
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadLeaveTypes = useCallback(async () => {
    setLoading(true);
    try {
      setLeaveTypes(await leaveTypeService.getAll());
    } catch (error) {
      showToast(getApiError(error, 'Unable to load leave types.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadLeaveTypes(); }, [loadLeaveTypes]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leaveTypes.filter((item) => {
      const matchesSearch = !term || [item.leaveTypeName, item.description].some((value) => value?.toLowerCase().includes(term));
      const matchesStatus = statusFilter === 'ALL' || String(Boolean(item.isActive)) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [leaveTypes, search, statusFilter]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      leaveTypeName: item.leaveTypeName,
      maximumDays: String(item.maximumDays),
      description: item.description || '',
      isActive: Boolean(item.isActive),
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.leaveTypeName.trim()) next.leaveTypeName = 'Leave type name is required.';
    if (!Number.isInteger(Number(form.maximumDays)) || Number(form.maximumDays) < 1) next.maximumDays = 'Maximum days must be at least 1.';
    if (form.description.length > 300) next.description = 'Description cannot exceed 300 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = {
        leaveTypeName: form.leaveTypeName.trim(),
        maximumDays: Number(form.maximumDays),
        description: form.description.trim() || null,
        isActive: Boolean(form.isActive),
      };
      if (editingItem) {
        await leaveTypeService.update(editingItem.leaveTypeId, payload);
        showToast('Leave type updated successfully.', 'success');
      } else {
        await leaveTypeService.create(payload);
        showToast('Leave type created successfully.', 'success');
      }
      setModalOpen(false);
      await loadLeaveTypes();
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      showToast(getApiError(error, 'Unable to save leave type.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await leaveTypeService.remove(deleteTarget.leaveTypeId);
      showToast('Leave type deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadLeaveTypes();
    } catch (error) {
      showToast(getApiError(error, 'Unable to delete leave type.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message="Loading leave types…" />;

  return (
    <>
      <PageHeader
        title="Leave Types"
        description="Define leave policies, maximum allowed days and availability."
        actions={<button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> Add leave type</button>}
      />

      <section className="panel table-panel">
        <div className="table-toolbar toolbar-wrap">
          <SearchField value={search} onChange={setSearch} placeholder="Search leave types…" />
          <div className="filter-group">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by active status">
              <option value="ALL">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <span className="record-count">{filtered.length} leave type{filtered.length === 1 ? '' : 's'}</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No leave types found" message={search || statusFilter !== 'ALL' ? 'Change the search or filter.' : 'Create a leave type before submitting requests.'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Leave type</th><th>Maximum days</th><th>Description</th><th>Status</th><th className="actions-column">Actions</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.leaveTypeId}>
                    <td><div className="primary-cell icon-primary-cell"><span className="row-icon"><CalendarDays size={17} /></span><div><strong>{item.leaveTypeName}</strong><span>ID #{item.leaveTypeId}</span></div></div></td>
                    <td><strong>{item.maximumDays}</strong> day{item.maximumDays === 1 ? '' : 's'}</td>
                    <td className="description-cell">{item.description || '—'}</td>
                    <td><span className={`active-badge ${item.isActive ? 'active-yes' : 'active-no'}`}>{item.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td><div className="table-actions"><button type="button" className="icon-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.leaveTypeName}`}><Pencil size={17} /></button><button type="button" className="icon-button icon-danger" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.leaveTypeName}`}><Trash2 size={17} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editingItem ? 'Edit leave type' : 'Add leave type'} description="Maximum days are checked when a request is created.">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid two-columns">
            <label className="form-group"><span>Leave type name *</span><input name="leaveTypeName" value={form.leaveTypeName} onChange={updateField} className={errors.leaveTypeName ? 'input-invalid' : ''} maxLength={100} autoFocus /><FormError message={errors.leaveTypeName} /></label>
            <label className="form-group"><span>Maximum days *</span><input type="number" min="1" name="maximumDays" value={form.maximumDays} onChange={updateField} className={errors.maximumDays ? 'input-invalid' : ''} /><FormError message={errors.maximumDays} /></label>
            <label className="form-group full-span"><span>Description</span><textarea name="description" value={form.description} onChange={updateField} rows={4} maxLength={300} className={errors.description ? 'input-invalid' : ''} /><div className="field-meta"><FormError message={errors.description} /><small>{form.description.length}/300</small></div></label>
            <label className="checkbox-card full-span"><input type="checkbox" name="isActive" checked={form.isActive} onChange={updateField} /><span><strong>Active leave type</strong><small>Inactive leave types cannot be selected for new leave requests.</small></span></label>
          </div>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving && <Spinner size="sm" />}{editingItem ? 'Save changes' : 'Create leave type'}</button></div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete leave type" message={`Delete ${deleteTarget?.leaveTypeName}? Leave types linked to requests cannot be deleted.`} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </>
  );
}
