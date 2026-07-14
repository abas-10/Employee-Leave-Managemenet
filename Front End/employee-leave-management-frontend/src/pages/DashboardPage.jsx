import {
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  RefreshCw,
  UserCheck,
  Users,
  UsersRound,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../hooks/useToast';
import { dashboardService } from '../services/dashboardService';
import { leaveRequestService } from '../services/leaveRequestService';
import { getApiError } from '../utils/apiError';
import { formatDate } from '../utils/date';

const emptySummary = {
  totalUsers: 0,
  totalDepartments: 0,
  totalEmployees: 0,
  activeEmployees: 0,
  totalLeaveTypes: 0,
  pendingRequests: 0,
  approvedRequests: 0,
  rejectedRequests: 0,
};

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { showToast } = useToast();
  const [summary, setSummary] = useState(emptySummary);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    try {
      const [summaryData, requestData] = await Promise.all([
        dashboardService.getSummary(),
        leaveRequestService.getAll(),
      ]);
      setSummary(summaryData);
      setRequests(requestData);
    } catch (error) {
      showToast(getApiError(error, 'Unable to load dashboard.'), 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalDecisions = useMemo(
    () => summary.pendingRequests + summary.approvedRequests + summary.rejectedRequests,
    [summary],
  );

  const progressWidth = (value) => `${totalDecisions ? Math.round((value / totalDecisions) * 100) : 0}%`;

  if (loading) return <LoadingState message="Loading dashboard summary…" />;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A live summary of employees, organisational data and leave decisions."
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => loadDashboard(true)} disabled={refreshing}>
            <RefreshCw size={17} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>
        }
      />

      <section className="stats-grid">
        <StatCard title="Total employees" value={summary.totalEmployees} icon={UsersRound} tone="blue" helper={`${summary.activeEmployees} active`} />
        <StatCard title="Departments" value={summary.totalDepartments} icon={Building2} tone="purple" helper="Organisation units" />
        <StatCard title="Pending requests" value={summary.pendingRequests} icon={CalendarClock} tone="orange" helper="Awaiting a decision" />
        <StatCard title="Approved requests" value={summary.approvedRequests} icon={CalendarCheck2} tone="green" helper="Successfully reviewed" />
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h2>Leave request status</h2>
              <p>Distribution of all submitted leave requests.</p>
            </div>
            <ClipboardCheck size={21} />
          </div>
          <div className="status-summary-list">
            <div>
              <div className="status-summary-label"><span>Pending</span><strong>{summary.pendingRequests}</strong></div>
              <div className="progress-track"><span className="progress-pending" style={{ width: progressWidth(summary.pendingRequests) }} /></div>
            </div>
            <div>
              <div className="status-summary-label"><span>Approved</span><strong>{summary.approvedRequests}</strong></div>
              <div className="progress-track"><span className="progress-approved" style={{ width: progressWidth(summary.approvedRequests) }} /></div>
            </div>
            <div>
              <div className="status-summary-label"><span>Rejected</span><strong>{summary.rejectedRequests}</strong></div>
              <div className="progress-track"><span className="progress-rejected" style={{ width: progressWidth(summary.rejectedRequests) }} /></div>
            </div>
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h2>System overview</h2>
              <p>Records currently available through the backend API.</p>
            </div>
            <Users size={21} />
          </div>
          <div className="overview-list">
            <div><span><Users size={17} /> System users</span><strong>{summary.totalUsers}</strong></div>
            <div><span><UserCheck size={17} /> Active employees</span><strong>{summary.activeEmployees}</strong></div>
            <div><span><CalendarDays size={17} /> Leave types</span><strong>{summary.totalLeaveTypes}</strong></div>
            <div><span><ClipboardCheck size={17} /> Total requests</span><strong>{totalDecisions}</strong></div>
          </div>
        </article>
      </section>

      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2>Recent leave requests</h2>
            <p>The five most recently created requests.</p>
          </div>
          <Link to="/leave-requests" className="text-link">View all requests</Link>
        </div>

        {requests.length === 0 ? (
          <EmptyState title="No leave requests yet" message="Create a leave request to begin tracking approvals." />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 5).map((request) => (
                  <tr key={request.leaveRequestId}>
                    <td>
                      <div className="primary-cell"><strong>{request.employeeName}</strong><span>{request.employeeCode}</span></div>
                    </td>
                    <td>{request.leaveTypeName}</td>
                    <td>{formatDate(request.startDate)} – {formatDate(request.endDate)}</td>
                    <td>{request.totalDays}</td>
                    <td><StatusBadge status={request.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
