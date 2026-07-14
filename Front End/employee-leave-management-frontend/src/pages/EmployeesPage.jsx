import { Pencil, Plus, Trash2, UserRoundCheck, UserRoundX } from 'lucide-react';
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
import { employeeService } from '../services/employeeService';
import { getApiError, getValidationErrors } from '../utils/apiError';
import { formatDate } from '../utils/date';

const initialForm = {
  employeeCode: '',
  fullName: '',
  email: '',
  phone: '',
  jobTitle: '',
  hireDate: '',
  departmentId: '',
  isActive: true,
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmployeesPage() {
  useDocumentTitle('Employees');
  const { showToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [employeeData, departmentData] = await Promise.all([
        employeeService.getAll(),
        departmentService.getAll(),
      ]);
      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (error) {
      showToast(getApiError(error, 'Unable to load employees.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return employees.filter((item) => {
      const matchesSearch = !term || [
        item.employeeCode,
        item.fullName,
        item.email,
        item.phone,
        item.jobTitle,
        item.departmentName,
      ].some((value) => value?.toLowerCase().includes(term));
      const matchesDepartment = departmentFilter === 'ALL' || String(item.departmentId) === departmentFilter;
      const matchesStatus = statusFilter === 'ALL' || String(Boolean(item.isActive)) === statusFilter;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const openCreate = () => {
    if (departments.length === 0) {
      showToast('Create a department before adding employees.', 'warning');
      return;
    }
    setEditingItem(null);
    setForm({ ...initialForm, departmentId: String(departments[0].departmentId) });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      employeeCode: item.employeeCode,
      fullName: item.fullName,
      email: item.email,
      phone: item.phone || '',
      jobTitle: item.jobTitle,
      hireDate: item.hireDate,
      departmentId: String(item.departmentId),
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

  const validate = () => {
    const next = {};
    if (!form.employeeCode.trim()) next.employeeCode = 'Employee code is required.';
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!emailPattern.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required.';
    if (!form.hireDate) next.hireDate = 'Hire date is required.';
    if (!form.departmentId) next.departmentId = 'Department is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        employeeCode: form.employeeCode.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        jobTitle: form.jobTitle.trim(),
        hireDate: form.hireDate,
        departmentId: Number(form.departmentId),
        isActive: Boolean(form.isActive),
      };
      if (editingItem) {
        await employeeService.update(editingItem.employeeId, payload);
        showToast('Employee updated successfully.', 'success');
      } else {
        await employeeService.create(payload);
        showToast('Employee created successfully.', 'success');
      }
      setModalOpen(false);
      await loadData();
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      showToast(getApiError(error, 'Unable to save employee.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await employeeService.remove(deleteTarget.employeeId);
      showToast('Employee deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      showToast(getApiError(error, 'Unable to delete employee.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message="Loading employees and departments…" />;

  return (
    <>
      <PageHeader
        title="Employees"
        description="Maintain employee profiles and connect each person to a department."
        actions={<button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> Add employee</button>}
      />

      {departments.length === 0 && (
        <div className="alert alert-warning">No departments exist yet. Add a department before creating employees.</div>
      )}

      <section className="panel table-panel">
        <div className="table-toolbar toolbar-wrap">
          <SearchField value={search} onChange={setSearch} placeholder="Search employees…" />
          <div className="filter-group">
            <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} aria-label="Filter by department">
              <option value="ALL">All departments</option>
              {departments.map((department) => <option key={department.departmentId} value={department.departmentId}>{department.departmentName}</option>)}
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
              <option value="ALL">All statuses</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <span className="record-count">{filtered.length} employee{filtered.length === 1 ? '' : 's'}</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No employees found" message={search || departmentFilter !== 'ALL' || statusFilter !== 'ALL' ? 'Change the search or filters.' : 'Add an employee after creating a department.'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Employee</th><th>Contact</th><th>Job title</th><th>Department</th><th>Hire date</th><th>Status</th><th className="actions-column">Actions</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.employeeId}>
                    <td><div className="primary-cell"><strong>{item.fullName}</strong><span>{item.employeeCode}</span></div></td>
                    <td><div className="primary-cell"><span>{item.email}</span><span>{item.phone || 'No phone'}</span></div></td>
                    <td>{item.jobTitle}</td>
                    <td>{item.departmentName}</td>
                    <td>{formatDate(item.hireDate)}</td>
                    <td><span className={`active-badge ${item.isActive ? 'active-yes' : 'active-no'}`}>{item.isActive ? <UserRoundCheck size={14} /> : <UserRoundX size={14} />}{item.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td><div className="table-actions"><button type="button" className="icon-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.fullName}`}><Pencil size={17} /></button><button type="button" className="icon-button icon-danger" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.fullName}`}><Trash2 size={17} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editingItem ? 'Edit employee' : 'Add employee'} description="Employee code and email must be unique." size="lg">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid two-columns">
            <label className="form-group"><span>Employee code *</span><input name="employeeCode" value={form.employeeCode} onChange={updateField} className={errors.employeeCode ? 'input-invalid' : ''} maxLength={30} autoFocus /><FormError message={errors.employeeCode} /></label>
            <label className="form-group"><span>Full name *</span><input name="fullName" value={form.fullName} onChange={updateField} className={errors.fullName ? 'input-invalid' : ''} /><FormError message={errors.fullName} /></label>
            <label className="form-group"><span>Email *</span><input type="email" name="email" value={form.email} onChange={updateField} className={errors.email ? 'input-invalid' : ''} /><FormError message={errors.email} /></label>
            <label className="form-group"><span>Phone</span><input name="phone" value={form.phone} onChange={updateField} maxLength={30} /></label>
            <label className="form-group"><span>Job title *</span><input name="jobTitle" value={form.jobTitle} onChange={updateField} className={errors.jobTitle ? 'input-invalid' : ''} /><FormError message={errors.jobTitle} /></label>
            <label className="form-group"><span>Hire date *</span><input type="date" name="hireDate" value={form.hireDate} onChange={updateField} className={errors.hireDate ? 'input-invalid' : ''} /><FormError message={errors.hireDate} /></label>
            <label className="form-group"><span>Department *</span><select name="departmentId" value={form.departmentId} onChange={updateField} className={errors.departmentId ? 'input-invalid' : ''}><option value="">Select department</option>{departments.map((department) => <option key={department.departmentId} value={department.departmentId}>{department.departmentName}</option>)}</select><FormError message={errors.departmentId} /></label>
            <label className="checkbox-card"><input type="checkbox" name="isActive" checked={form.isActive} onChange={updateField} /><span><strong>Active employee</strong><small>Active employees appear in leave request selection.</small></span></label>
          </div>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving && <Spinner size="sm" />}{editingItem ? 'Save changes' : 'Create employee'}</button></div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete employee" message={`Delete ${deleteTarget?.fullName}? Employees with leave requests cannot be deleted.`} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </>
  );
}
