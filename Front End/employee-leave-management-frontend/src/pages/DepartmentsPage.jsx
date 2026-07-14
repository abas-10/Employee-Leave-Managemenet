import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { departmentService } from '../services/departmentService';
import { getApiError, getValidationErrors } from '../utils/apiError';

const initialForm = { departmentName: '', description: '' };

export default function DepartmentsPage() {
  useDocumentTitle('Departments');
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    try {
      setDepartments(await departmentService.getAll());
    } catch (error) {
      showToast(getApiError(error, 'Unable to load departments.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadDepartments(); }, [loadDepartments]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return departments;
    return departments.filter((item) =>
      [item.departmentName, item.description].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [departments, search]);

  const openCreate = () => {
    setEditingItem(null);
    setForm(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({ departmentName: item.departmentName, description: item.description || '' });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.departmentName.trim()) nextErrors.departmentName = 'Department name is required.';
    if (form.description.length > 300) nextErrors.description = 'Description cannot exceed 300 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const payload = {
        departmentName: form.departmentName.trim(),
        description: form.description.trim() || null,
      };
      if (editingItem) {
        await departmentService.update(editingItem.departmentId, payload);
        showToast('Department updated successfully.', 'success');
      } else {
        await departmentService.create(payload);
        showToast('Department created successfully.', 'success');
      }
      setModalOpen(false);
      await loadDepartments();
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      showToast(getApiError(error, 'Unable to save department.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await departmentService.remove(deleteTarget.departmentId);
      showToast('Department deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadDepartments();
    } catch (error) {
      showToast(getApiError(error, 'Unable to delete department.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message="Loading departments…" />;

  return (
    <>
      <PageHeader
        title="Departments"
        description="Create and maintain the organisational units used by employee records."
        actions={<button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> Add department</button>}
      />

      <section className="panel table-panel">
        <div className="table-toolbar">
          <SearchField value={search} onChange={setSearch} placeholder="Search departments…" />
          <span className="record-count">{filtered.length} department{filtered.length === 1 ? '' : 's'}</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No departments found"
            message={search ? 'Try a different search term.' : 'Create the first department before adding employees.'}
            action={!search ? <button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> Add department</button> : null}
          />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Department</th><th>Description</th><th className="actions-column">Actions</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.departmentId}>
                    <td><div className="primary-cell icon-primary-cell"><span className="row-icon"><Building2 size={17} /></span><div><strong>{item.departmentName}</strong><span>ID #{item.departmentId}</span></div></div></td>
                    <td className="description-cell">{item.description || '—'}</td>
                    <td><div className="table-actions"><button type="button" className="icon-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.departmentName}`}><Pencil size={17} /></button><button type="button" className="icon-button icon-danger" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.departmentName}`}><Trash2 size={17} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editingItem ? 'Edit department' : 'Add department'} description="Department names must be unique.">
        <form onSubmit={handleSubmit} noValidate>
          <label className="form-group"><span>Department name *</span><input name="departmentName" value={form.departmentName} onChange={updateField} className={errors.departmentName ? 'input-invalid' : ''} maxLength={100} autoFocus /><FormError message={errors.departmentName} /></label>
          <label className="form-group"><span>Description</span><textarea name="description" value={form.description} onChange={updateField} rows={4} className={errors.description ? 'input-invalid' : ''} maxLength={300} /><div className="field-meta"><FormError message={errors.description} /><small>{form.description.length}/300</small></div></label>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving && <Spinner size="sm" />}{editingItem ? 'Save changes' : 'Create department'}</button></div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete department"
        message={`Delete ${deleteTarget?.departmentName}? Departments linked to employees cannot be deleted.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
