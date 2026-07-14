import { Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import FormError from '../components/common/FormError';
import LoadingState from '../components/common/LoadingState';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import SearchField from '../components/common/SearchField';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../hooks/useToast';
import { userService } from '../services/userService';
import { getApiError, getValidationErrors } from '../utils/apiError';
import { displayRole, isAdminRole } from '../utils/roles';

const initialForm = { fullName: '', username: '', password: '', role: 'ROLE_USER' };

export default function UsersPage() {
  useDocumentTitle('Users');
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await userService.getAll());
    } catch (error) {
      showToast(getApiError(error, 'Unable to load users.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter((item) =>
      [item.fullName, item.username, item.role].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [users, search]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(initialForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingUser(item);
    setForm({
      fullName: item.fullName,
      username: item.username,
      password: '',
      role: isAdminRole(item.role) ? 'ROLE_ADMIN' : 'ROLE_USER',
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.username.trim()) next.username = 'Username is required.';
    if (!editingUser && form.password.length < 4) next.password = 'Password must contain at least 4 characters.';
    if (editingUser && form.password && form.password.length < 4) next.password = 'Password must contain at least 4 characters.';
    if (!form.role) next.role = 'Role is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        password: form.password || null,
        role: form.role,
      };

      if (editingUser) {
        await userService.update(editingUser.userId, payload);
        showToast('User updated successfully.', 'success');
      } else {
        await userService.create(payload);
        showToast('User created successfully.', 'success');
      }

      setModalOpen(false);
      await loadUsers();
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      showToast(getApiError(error, 'Unable to save user.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userService.remove(deleteTarget.userId);
      showToast('User deleted successfully.', 'success');
      setDeleteTarget(null);
      await loadUsers();
    } catch (error) {
      showToast(getApiError(error, 'Unable to delete user.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingState message="Loading users…" />;

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage login accounts and assign system roles."
        actions={<button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={17} /> Add user</button>}
      />

      <section className="panel table-panel">
        <div className="table-toolbar">
          <SearchField value={search} onChange={setSearch} placeholder="Search users…" />
          <span className="record-count">{filteredUsers.length} user{filteredUsers.length === 1 ? '' : 's'}</span>
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState title="No users found" message={search ? 'Try a different search term.' : 'Create a user account to get started.'} />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>User</th><th>Username</th><th>Role</th><th className="actions-column">Actions</th></tr></thead>
              <tbody>
                {filteredUsers.map((item) => (
                  <tr key={item.userId}>
                    <td><div className="primary-cell"><strong>{item.fullName}</strong><span>ID #{item.userId}</span></div></td>
                    <td>{item.username}</td>
                    <td><span className={`role-badge ${isAdminRole(item.role) ? 'role-admin' : 'role-user'}`}><ShieldCheck size={14} />{displayRole(item.role)}</span></td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="icon-button" onClick={() => openEdit(item)} aria-label={`Edit ${item.fullName}`}><Pencil size={17} /></button>
                        <button
                          type="button"
                          className="icon-button icon-danger"
                          onClick={() => setDeleteTarget(item)}
                          disabled={item.userId === currentUser?.userId}
                          title={item.userId === currentUser?.userId ? 'You cannot delete your currently signed-in account' : 'Delete user'}
                          aria-label={`Delete ${item.fullName}`}
                        ><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editingUser ? 'Edit user' : 'Add user'} description="Passwords are stored securely by the Spring Boot backend.">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid two-columns">
            <label className="form-group full-span"><span>Full name *</span><input name="fullName" value={form.fullName} onChange={updateField} className={errors.fullName ? 'input-invalid' : ''} /><FormError message={errors.fullName} /></label>
            <label className="form-group"><span>Username *</span><input name="username" value={form.username} onChange={updateField} className={errors.username ? 'input-invalid' : ''} /><FormError message={errors.username} /></label>
            <label className="form-group"><span>Role *</span><select name="role" value={form.role} onChange={updateField}><option value="ROLE_USER">User</option><option value="ROLE_ADMIN">Admin</option></select><FormError message={errors.role} /></label>
            <label className="form-group full-span"><span>{editingUser ? 'New password (leave empty to keep current)' : 'Password *'}</span><input type="password" name="password" value={form.password} onChange={updateField} className={errors.password ? 'input-invalid' : ''} autoComplete="new-password" /><FormError message={errors.password} /></label>
          </div>
          <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving && <Spinner size="sm" />}{editingUser ? 'Save changes' : 'Create user'}</button></div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user"
        message={`Delete ${deleteTarget?.fullName}? This action cannot be undone.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
