import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import { Settings, CheckCircle, Clock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const MaintenanceDashboard = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [maintenanceReportText, setMaintenanceReportText] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports');
      let fetchedReports = res.data;
      if (user) {
        fetchedReports.sort((a, b) => {
          const aIsMine = a.assignedTo?._id === user.id ? 1 : 0;
          const bIsMine = b.assignedTo?._id === user.id ? 1 : 0;
          return bIsMine - aIsMine;
        });
      }
      setReports(fetchedReports);
    } catch (err) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status, maintenanceReport = null) => {
    try {
      const data = { status };
      if (maintenanceReport) data.maintenanceReport = maintenanceReport;
      
      await api.put(`/reports/${id}/status`, data);
      toast.success(`Task marked as ${status}`);
      setShowReportModal(false);
      setMaintenanceReportText('');
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleCompleteClick = (id) => {
    setSelectedReportId(id);
    setShowReportModal(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
        <Settings size={32} color="var(--primary)" />
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Maintenance Portal</h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Manage assigned repair and inspection tasks</p>
        </div>
      </div>

      {loading ? <p>Loading assigned tasks...</p> : (
        reports.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-light)' }}>No tasks assigned to you currently.</p>
          </div>
        ) : (
          <div className="dashboard-grid">
            {reports.map(report => (
              <div key={report._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1.125rem' }}>
                    {report.title}
                    {report.assignedTo?._id === user?.id && (
                      <span style={{ fontSize: '0.7rem', marginLeft: '0.75rem', background: 'var(--primary)', color: '#000', padding: '0.15rem 0.5rem', borderRadius: '1rem', verticalAlign: 'middle', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Your Task</span>
                    )}
                  </h4>
                  <span className={`badge ${report.status.toLowerCase().replace(' ', '')}`}>
                    {report.status}
                  </span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '0.5rem' }}>
                  <strong>Machine ID:</strong> {report.machineId} <br />
                  <strong>Location:</strong> {report.location} <br />
                  <strong style={{ color: 'var(--primary)' }}>Assigned To:</strong> {report.assignedTo?.name || 'Unassigned'}
                </p>
                <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1.25rem', borderRadius: '1rem', marginBottom: '1.5rem', fontSize: '0.9375rem', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.375rem' }}>Description</p>
                  <p style={{ margin: 0, color: 'var(--text)' }}>{report.description}</p>
                </div>

                {report.images && report.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {report.images.map((img, idx) => (
                      <a key={idx} href={`http://localhost:5001${img}`} target="_blank" rel="noreferrer">
                        <img src={`http://localhost:5001${img}`} alt="issue" style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '1rem', border: '2px solid rgba(255,255,255,0.1)', transition: 'all 0.3s ease' }} onMouseOver={e => {e.currentTarget.style.transform='scale(1.1)'; e.currentTarget.style.borderColor='var(--primary)'}} onMouseOut={e => {e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'}} />
                      </a>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                  {report.assignedTo?._id === user?.id && (
                    <>
                      {report.status === 'Assigned' && (
                        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => updateStatus(report._id, 'In Progress')}>
                          <Clock size={16} /> Mark In Progress
                        </button>
                      )}
                      {report.status === 'In Progress' && (
                        <button className="btn" style={{ width: '100%', justifyContent: 'center', background: 'var(--secondary)', color: 'white' }} onClick={() => handleCompleteClick(report._id)}>
                          <CheckCircle size={16} /> Mark Completed (Notify Admin)
                        </button>
                      )}
                    </>
                  )}
                  {report.assignedTo?._id !== user?.id && ['Assigned', 'In Progress'].includes(report.status) && (
                     <div style={{ textAlign: 'center', color: 'var(--text-light)', fontSize: '0.875rem', padding: '0.5rem' }}>
                       Belongs to {report.assignedTo?.name}
                     </div>
                  )}
                  {(report.status === 'Maintenance Completed' || report.status === 'Resolved') && (
                    <div style={{ textAlign: 'center', color: 'var(--secondary)', fontWeight: 500, padding: '0.5rem', background: '#D1FAE5', borderRadius: '0.375rem' }}>
                      <CheckCircle size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                      {report.status === 'Maintenance Completed' ? 'Awaiting Admin Verification' : `Resolved on ${new Date(report.dateResolved).toLocaleDateString()}`}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}
      {/* Maintenance Report Modal */}
      {showReportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', margin: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Submit Maintenance Report</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '1.5rem' }}>
              Describe the work done to resolve this issue. This will be reviewed by the Admin.
            </p>
            <div className="form-group">
              <label>Maintenance Details</label>
              <textarea 
                className="form-control" 
                rows="5" 
                placeholder="e.g., Replaced the faulty capacitor on the control board... (min 20 characters)" 
                value={maintenanceReportText} 
                onChange={e => setMaintenanceReportText(e.target.value)}
                minLength={20}
                maxLength={2000}
                required
              ></textarea>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1 }} 
                onClick={() => { setShowReportModal(false); setMaintenanceReportText(''); }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }} 
                disabled={!maintenanceReportText.trim()}
                onClick={() => updateStatus(selectedReportId, 'Maintenance Completed', maintenanceReportText)}
              >
                Submit & Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceDashboard;
