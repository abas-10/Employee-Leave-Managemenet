import {
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import FormError from '../components/common/FormError';
import LoadingState from '../components/common/LoadingState';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import SearchField from '../components/common/SearchField';
import Spinner from '../components/common/Spinner';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../hooks/useToast';
import { employeeService } from '../services/employeeService';
import { leaveRequestService } from '../services/leaveRequestService';
import { leaveTypeService } from '../services/leaveTypeService';
import { getApiError, getValidationErrors } from '../utils/apiError';
import { calculateInclusiveDays, formatDate } from '../utils/date';

const initialForm = {
  employeeId: '',
  leaveTypeId: '',
  startDate: '',
  endDate: '',
  reason: '',
};

export default function LeaveRequestsPage() {
  useDocumentTitle('Leave Requests');
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [detailsItem, setDetailsItem] = useState(null);
  const [reviewItem, setReviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [reviewForm, setReviewForm] = useState({ status: 'APPROVED', adminComment: '' });
  const [errors, setErrors] = useState({});
  const [reviewErrors, setReviewErrors] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [requestData, employeeData, leaveTypeData] = await Promise.all([
        leaveRequestService.getAll(),
        employeeService.getAll(),
        leaveTypeService.getAll(),
      ]);
      setRequests(requestData);
      setEmployees(employeeData);
      setLeaveTypes(leaveTypeData);
    } catch (error) {
      showToast(getApiError(error, 'Unable to load leave requests.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const activeEmployees = useMemo(
    () => employees.filter((employee) => employee.isActive),
    [employees],
  );

  const activeLeaveTypes = useMemo(
    () => leaveTypes.filter((leaveType) => leaveType.isActive),
    [leaveTypes],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests.filter((item) => {
      const matchesSearch = !term || [
        item.employeeName,
        item.employeeCode,
        item.departmentName,
        item.leaveTypeName,
        item.reason,
      ].some((value) => value?.toLowerCase().includes(term));
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const openCreate = () => {
    if (activeEmployees.length === 0 || activeLeaveTypes.length === 0) {
      showToast('You need at least one active employee and one active leave type.', 'warning');
      return;
    }
    setEditingItem(null);
    setForm({
      ...initialForm,
      employeeId: String(activeEmployees[0].employeeId),
      leaveTypeId: String(activeLeaveTypes[0].leaveTypeId),
    });
    setErrors({});
    setFormModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      employeeId: String(item.employeeId),
      leaveTypeId: String(item.leaveTypeId),
      startDate: item.startDate,
      endDate: item.endDate,
      reason: item.reason,
    });
    setErrors({});
    setFormModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const selectedLeaveType = leaveTypes.find(
    (item) => String(item.leaveTypeId) === String(form.leaveTypeId),
  );
  const requestedDays = calculateInclusiveDays(form.startDate, form.endDate);

  const validateForm = () => {
    const next = {};
    if (!form.employeeId) next.employeeId = 'Employee is required.';
    if (!form.leaveTypeId) next.leaveTypeId = 'Leave type is required.';
    if (!form.startDate) next.startDate = 'Start date is required.';
    if (!form.endDate) next.endDate = 'End date is required.';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      next.endDate = 'End date cannot be before start date.';
    }
    if (selectedLeaveType && requestedDays > selectedLeaveType.maximumDays) {
      next.endDate = `This leave type allows a maximum of ${selectedLeaveType.maximumDays} days.`;
    }
    if (!form.reason.trim()) next.reason = 'Reason is required.';
    if (form.reason.length > 500) next.reason = 'Reason cannot exceed 500 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const payload = {
        employeeId: Number(form.employeeId),
        leaveTypeId: Number(form.leaveTypeId),
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      };
      if (editingItem) {
        await leaveRequestService.update(editingItem.leaveRequestId, payload);
        showToast('Leave request updated successfully.', 'success');
      } else {
        await leaveRequestService.create(payload);
        showToast('Leave request submitted successfully.', 'success');
      }
      setFormModalOpen(false);
      await loadData();
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      showToast(getApiError(error, 'Unable to save leave request.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const openReview = (item, status) => {
    setReviewItem(item);
    setReviewForm({ status, adminComment: '' });
    setReviewErrors({});
  };

  const handleReview = async (event) => {
    event.preventDefault();
    if (reviewForm.adminComment.length > 500) {
      setReviewErrors({ adminComment: 'Comment cannot exceed 500 characters.' });
      return;
    }

    setReviewing(true);
    try {
      await leaveRequestService.updateStatus(reviewItem.leaveRequestId, {
        status: reviewForm.status,
        adminComment: reviewForm.adminComment.trim() || null,
      });
      showToast(
        reviewForm.status === 'APPROVED' ? 'Leave request approved.' : 'Leave request rejected.',
        'success',
      );
      setReviewItem(null);
      await loadData();
    } catch (error) {
      setReviewErrors(getValidationErrors(error));
      showToast(getApiError(error, 'Unable to review leave request.'), 'error');
    } finally {
      setReviewing(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await leaveRequestService.remove(deleteTarget.leaveRequestId);
      showToast('Leave request deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      showToast(getApiError(error, 'Unable to delete leave request.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message="Loading leave requests…" />;

  return (
    <>
      <PageHeader
        title="Leave Requests"
        description="Submit, review and track employee leave requests."
        actions={<button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> New request</button>}
      />

      {(activeEmployees.length === 0 || activeLeaveTypes.length === 0) && (
        <div className="alert alert-warning">
          New requests require at least one active employee and one active leave type.
        </div>
      )}

      <section className="panel table-panel">
        <div className="table-toolbar toolbar-wrap">
          <SearchField value={search} onChange={setSearch} placeholder="Search requests…" />
          <div className="filter-group">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <span className="record-count">{filtered.length} request{filtered.length === 1 ? '' : 's'}</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No leave requests found" message={search || statusFilter !== 'ALL' ? 'Change the search or status filter.' : 'Submit the first employee leave request.'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Employee</th><th>Leave type</th><th>Period</th><th>Days</th><th>Applied</th><th>Status</th><th className="actions-column">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const pending = item.status === 'PENDING';
                  return (
                    <tr key={item.leaveRequestId}>
                      <td><div className="primary-cell"><strong>{item.employeeName}</strong><span>{item.employeeCode} · {item.departmentName}</span></div></td>
                      <td>{item.leaveTypeName}</td>
                      <td><div className="primary-cell"><span>{formatDate(item.startDate)}</span><span>to {formatDate(item.endDate)}</span></div></td>
                      <td>{item.totalDays}</td>
                      <td>{formatDate(item.appliedDate)}</td>
                      <td><StatusBadge status={item.status} /></td>
                      <td>
                        <div className="table-actions">
                          <button type="button" className="icon-button" onClick={() => setDetailsItem(item)} aria-label="View details"><Eye size={17} /></button>
                          {pending && <button type="button" className="icon-button" onClick={() => openEdit(item)} aria-label="Edit request"><Pencil size={17} /></button>}
                          {pending && isAdmin && <button type="button" className="icon-button icon-success" onClick={() => openReview(item, 'APPROVED')} aria-label="Approve request"><CheckCircle2 size={17} /></button>}
                          {pending && isAdmin && <button type="button" className="icon-button icon-danger-soft" onClick={() => openReview(item, 'REJECTED')} aria-label="Reject request"><XCircle size={17} /></button>}
                          {pending && <button type="button" className="icon-button icon-danger" onClick={() => setDeleteTarget(item)} aria-label="Delete request"><Trash2 size={17} /></button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={formModalOpen} onClose={() => !saving && setFormModalOpen(false)} title={editingItem ? 'Edit leave request' : 'New leave request'} description="The backend calculates total days and prevents overlapping requests." size="lg">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid two-columns">
            <label className="form-group"><span>Employee *</span><select name="employeeId" value={form.employeeId} onChange={updateField} className={errors.employeeId ? 'input-invalid' : ''}><option value="">Select employee</option>{employees.filter((employee) => employee.isActive || String(employee.employeeId) === form.employeeId).map((employee) => <option key={employee.employeeId} value={employee.employeeId}>{employee.employeeCode} — {employee.fullName}</option>)}</select><FormError message={errors.employeeId} /></label>
            <label className="form-group"><span>Leave type *</span><select name="leaveTypeId" value={form.leaveTypeId} onChange={updateField} className={errors.leaveTypeId ? 'input-invalid' : ''}><option value="">Select leave type</option>{leaveTypes.filter((leaveType) => leaveType.isActive || String(leaveType.leaveTypeId) === form.leaveTypeId).map((leaveType) => <option key={leaveType.leaveTypeId} value={leaveType.leaveTypeId}>{leaveType.leaveTypeName} (max {leaveType.maximumDays} days)</option>)}</select><FormError message={errors.leaveTypeId} /></label>
            <label className="form-group"><span>Start date *</span><input type="date" name="startDate" value={form.startDate} onChange={updateField} className={errors.startDate ? 'input-invalid' : ''} /><FormError message={errors.startDate} /></label>
            <label className="form-group"><span>End date *</span><input type="date" name="endDate" min={form.startDate || undefined} value={form.endDate} onChange={updateField} className={errors.endDate ? 'input-invalid' : ''} /><FormError message={errors.endDate} /></label>
            <div className="calculation-card full-span"><span>Requested duration</span><strong>{requestedDays || 0} day{requestedDays === 1 ? '' : 's'}</strong>{selectedLeaveType && <small>Maximum for {selectedLeaveType.leaveTypeName}: {selectedLeaveType.maximumDays} days</small>}</div>
            <label className="form-group full-span"><span>Reason *</span><textarea name="reason" value={form.reason} onChange={updateField} rows={4} maxLength={500} className={errors.reason ? 'input-invalid' : ''} /><div className="field-meta"><FormError message={errors.reason} /><small>{form.reason.length}/500</small></div></label>
          </div>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setFormModalOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving && <Spinner size="sm" />}{editingItem ? 'Save changes' : 'Submit request'}</button></div>
        </form>
      </Modal>

      <Modal open={Boolean(detailsItem)} onClose={() => setDetailsItem(null)} title="Leave request details" size="md">
        {detailsItem && (
          <div className="details-grid">
            <div><span>Employee</span><strong>{detailsItem.employeeName}</strong><small>{detailsItem.employeeCode}</small></div>
            <div><span>Department</span><strong>{detailsItem.departmentName}</strong></div>
            <div><span>Leave type</span><strong>{detailsItem.leaveTypeName}</strong></div>
            <div><span>Status</span><StatusBadge status={detailsItem.status} /></div>
            <div><span>Start date</span><strong>{formatDate(detailsItem.startDate)}</strong></div>
            <div><span>End date</span><strong>{formatDate(detailsItem.endDate)}</strong></div>
            <div><span>Total days</span><strong>{detailsItem.totalDays}</strong></div>
            <div><span>Applied date</span><strong>{formatDate(detailsItem.appliedDate)}</strong></div>
            <div className="full-span"><span>Reason</span><p>{detailsItem.reason}</p></div>
            {detailsItem.decisionDate && <div><span>Decision date</span><strong>{formatDate(detailsItem.decisionDate)}</strong></div>}
            {detailsItem.reviewedByName && <div><span>Reviewed by</span><strong>{detailsItem.reviewedByName}</strong></div>}
            {detailsItem.adminComment && <div className="full-span"><span>Admin comment</span><p>{detailsItem.adminComment}</p></div>}
          </div>
        )}
      </Modal>

      <Modal open={Boolean(reviewItem)} onClose={() => !reviewing && setReviewItem(null)} title={reviewForm.status === 'APPROVED' ? 'Approve leave request' : 'Reject leave request'} description={`${reviewItem?.employeeName || ''} · ${reviewItem?.leaveTypeName || ''}`} size="sm">
        <form onSubmit={handleReview} noValidate>
          <div className={`decision-banner decision-${reviewForm.status.toLowerCase()}`}>
            {reviewForm.status === 'APPROVED' ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
            <span>{reviewForm.status === 'APPROVED' ? 'This request will be approved.' : 'This request will be rejected.'}</span>
          </div>
          <label className="form-group"><span>Admin comment</span><textarea rows={4} value={reviewForm.adminComment} onChange={(event) => { setReviewForm((current) => ({ ...current, adminComment: event.target.value })); setReviewErrors({}); }} maxLength={500} className={reviewErrors.adminComment ? 'input-invalid' : ''} /><div className="field-meta"><FormError message={reviewErrors.adminComment} /><small>{reviewForm.adminComment.length}/500</small></div></label>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setReviewItem(null)} disabled={reviewing}>Cancel</button><button type="submit" className={`btn ${reviewForm.status === 'APPROVED' ? 'btn-success' : 'btn-danger'}`} disabled={reviewing}>{reviewing && <Spinner size="sm" />}{reviewForm.status === 'APPROVED' ? 'Approve' : 'Reject'}</button></div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete leave request" message={`Delete the pending request for ${deleteTarget?.employeeName}?`} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} />
    </>
  );
}
