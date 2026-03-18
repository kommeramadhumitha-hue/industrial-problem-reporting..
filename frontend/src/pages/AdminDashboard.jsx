import { useState, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Shield, ClipboardList, BarChart2, CheckCircle, Clock, Users, Wrench, X } from 'lucide-react';

const COLORS = ['#10B981', '#F59E0B', '#3B82F6', '#EF4444'];

// Custom label for pie chart: shows "Status: count"
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, name, count }) => {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 28;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#e2e8f0" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${name}: ${count}`}
    </text>
  );
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [maintenanceUsers, setMaintenanceUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(null); // { type: 'status'|'location', value: string }

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [analyticsRes, reportsRes, usersRes] = await Promise.all([
        api.get('/reports/analytics'),
        api.get('/reports'),
        api.get('/users/maintenance')
      ]);
      setAnalytics(analyticsRes.data);
      setReports(reportsRes.data);
      setMaintenanceUsers(usersRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const assignReport = async (reportId, userId) => {
    if (!userId) return;
    try {
      await api.put(`/reports/${reportId}/assign`, { assignedTo: userId });
      toast.success('Report assigned successfully');
      fetchAll();
    } catch (err) {
      toast.error('Failed to assign report');
    }
  };

  const updateStatus = async (reportId, status) => {
    try {
      await api.put(`/reports/${reportId}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchAll();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': '#f59e0b',
      'Assigned': '#3b82f6',
      'In Progress': '#8b5cf6',
      'Maintenance Completed': '#06b6d4',
      'Resolved': '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  // Drill-down: navigate to reports tab with a filter
  const drillDown = (type, value) => {
    setFilter({ type, value });
    setActiveTab('reports');
  };

  // Filtered reports based on active filter
  const filteredReports = filter
    ? reports.filter(r => {
        if (filter.type === 'status') return r.status === filter.value;
        if (filter.type === 'location') return r.location === filter.value;
        return true;
      })
    : reports;

  const TabButton = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.625rem 1.25rem', borderRadius: '8px',
        border: 'none', cursor: 'pointer', fontWeight: 600,
        fontSize: '0.9rem', transition: 'all 0.2s',
        background: activeTab === id ? 'var(--primary)' : 'rgba(255,255,255,0.07)',
        color: activeTab === id ? '#000' : 'var(--text-dim)',
      }}
    >
      <Icon size={18} />{label}
    </button>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Shield size={28} color="var(--primary)" />
          <div>
            <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-dim)' }}>Manage reports and analytics</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <TabButton id="overview" label="Overview" icon={BarChart2} />
        <TabButton id="reports" label="Manage Reports" icon={ClipboardList} />
        <TabButton id="analytics" label="Analytics" icon={BarChart2} />
      </div>

      {loading && <p style={{ color: 'var(--text-dim)' }}>Loading dashboard data...</p>}

      {/* ── OVERVIEW TAB ── */}
      {!loading && activeTab === 'overview' && analytics && (
        <div className="animate-fade-in">
          {/* Stat Cards */}
          <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
            {[
              { label: 'Total Reports', value: analytics.totalReports, color: '#6366f1', icon: ClipboardList, action: () => { setFilter(null); setActiveTab('reports'); } },
              { label: 'Pending', value: analytics.pendingReports, color: '#f59e0b', icon: Clock, action: () => drillDown('status', 'Pending') },
              { label: 'Resolved', value: analytics.resolvedReports, color: '#10b981', icon: CheckCircle, action: () => drillDown('status', 'Resolved') },
              { label: 'Maintenance Team', value: maintenanceUsers.length, color: '#3b82f6', icon: Users, action: null },
            ].map(({ label, value, color, icon: Icon, action }) => (
              <div
                key={label}
                className="card"
                onClick={action || undefined}
                style={{
                  textAlign: 'center',
                  borderBottom: `4px solid ${color}`,
                  padding: '2rem 1rem',
                  cursor: action ? 'pointer' : 'default',
                  transition: 'transform 0.18s, box-shadow 0.18s',
                }}
                onMouseEnter={e => { if (action) { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${color}33`; } }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <Icon size={24} color={color} style={{ marginBottom: '0.75rem' }} />
                <h3 style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</h3>
                <p style={{ fontSize: '2.75rem', fontWeight: 800, margin: 0, color }}>{value}</p>
                {action && <p style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>Click to view reports →</p>}
              </div>
            ))}
          </div>

          {/* Recent Reports */}
          <div className="card">
            <h4 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardList size={20} /> Recent Reports
            </h4>
            {reports.slice(0, 5).map(r => (
              <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 600 }}>{r.title}</p>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-dim)' }}>{r.machineId} · {r.location}</p>
                </div>
                <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, background: `${getStatusColor(r.status)}22`, color: getStatusColor(r.status), border: `1px solid ${getStatusColor(r.status)}55` }}>
                  {r.status}
                </span>
              </div>
            ))}
            {reports.length === 0 && <p style={{ color: 'var(--text-dim)', textAlign: 'center' }}>No reports yet.</p>}
          </div>
        </div>
      )}

      {/* ── MANAGE REPORTS TAB ── */}
      {!loading && activeTab === 'reports' && (
        <div className="animate-fade-in">
          <div className="card" style={{ overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <ClipboardList size={20} />
                {filter ? (
                  <>Filtered Reports: <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{filter.value}</span></>
                ) : 'All Reports'}
              </h4>
              {filter && (
                <button
                  onClick={() => setFilter(null)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.4rem 0.9rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', color: 'var(--text-dim)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.07)'}
                >
                  <X size={14} /> Clear Filter
                </button>
              )}
            </div>
            {filteredReports.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '2rem' }}>No reports found{filter ? ` for "${filter.value}"` : ''}.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.08)' }}>
                    {['Title', 'Machine', 'Location', 'Status', 'Worker', 'Assign To', 'Maintenance Work', 'Action'].map(h => (
                      <th key={h} style={{ padding: '0.875rem 0.75rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map(report => (
                    <tr key={report._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.875rem 0.75rem', maxWidth: '160px' }}>
                        <p style={{ margin: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{report.title}</p>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem', whiteSpace: 'nowrap', color: 'var(--primary)', fontWeight: 600 }}>{report.machineId}</td>
                      <td style={{ padding: '0.875rem 0.75rem', whiteSpace: 'nowrap', color: 'var(--text-dim)' }}>{report.location}</td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        <span style={{ padding: '0.25rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, background: `${getStatusColor(report.status)}22`, color: getStatusColor(report.status), border: `1px solid ${getStatusColor(report.status)}55` }}>
                          {report.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem', whiteSpace: 'nowrap' }}>{report.workerId?.name || '—'}</td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        <select
                          defaultValue={report.assignedTo?._id || report.assignedTo || ''}
                          onChange={e => assignReport(report._id, e.target.value)}
                          style={{ padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: '#1e2330', color: '#ffffff', fontSize: '0.82rem', minWidth: '140px', cursor: 'pointer', outline: 'none' }}
                        >
                          <option value="" style={{ background: '#1e2330', color: '#ffffff' }}>-- Select --</option>
                          {maintenanceUsers.map(u => (
                            <option key={u._id} value={u._id} style={{ background: '#1e2330', color: '#ffffff' }}>{u.name}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem', maxWidth: '180px' }}>
                        {report.maintenanceReport ? (
                          <div style={{ fontSize: '0.82rem', background: 'rgba(59,130,246,0.1)', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid rgba(59,130,246,0.2)', color: 'var(--text)' }}>
                            {report.maintenanceReport}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>No report yet</span>
                        )}
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        {(report.status === 'Maintenance Completed') && (
                          <button
                            onClick={() => updateStatus(report._id, 'Resolved')}
                            style={{ padding: '0.4rem 0.75rem', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                          >
                            <CheckCircle size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                            Verify & Resolve
                          </button>
                        )}
                        {report.status === 'Resolved' && (
                          <span style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>✓ Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── ANALYTICS TAB ── */}
      {!loading && activeTab === 'analytics' && analytics && (
        <div className="animate-fade-in">
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            💡 Click on any segment or bar to drill into the filtered reports.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '2rem' }}>
            <div className="card">
              <h4 style={{ marginBottom: '2rem' }}>Reports by Status</h4>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={analytics.statusCounts}
                    dataKey="count"
                    nameKey="_id"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={60}
                    paddingAngle={5}
                    labelLine={false}
                    label={(props) => renderCustomLabel({ ...props, name: props._id || props.name, count: props.count || props.value })}
                    cursor="pointer"
                    onClick={(data) => drillDown('status', data._id)}
                  >
                    {analytics.statusCounts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} reports`, name]}
                    contentStyle={{ backgroundColor: '#1a1d21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h4 style={{ marginBottom: '2rem' }}>Incidents by Location</h4>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={analytics.locationCounts} onClick={(data) => { if (data && data.activePayload) drillDown('location', data.activePayload[0].payload._id); }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="_id" stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    formatter={(value) => [`${value} reports`, 'Count']}
                    contentStyle={{ backgroundColor: '#1a1d21', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  />
                  <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={40} cursor="pointer" label={{ position: 'top', fill: '#e2e8f0', fontSize: 12, fontWeight: 600, formatter: (val) => val }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
