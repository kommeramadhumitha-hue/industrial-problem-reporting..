import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import { PlusCircle, List, MessageSquare, CheckCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const WorkerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('list');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [machineId, setMachineId] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState(null);

  // Feedback State
  const [feedbackReport, setFeedbackReport] = useState(null);
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  // Notification State
  const [notificationReport, setNotificationReport] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports');
      const fetchedReports = res.data;
      setReports(fetchedReports);

      // Check for newly resolved reports for this user
      if (user) {
         const newlyResolved = fetchedReports.find(r => 
           r.workerId?._id === user.id && 
           r.status === 'Resolved' && 
           !r.feedback && 
           !localStorage.getItem(`notified_${r._id}`)
         );
         
         if (newlyResolved) {
           setNotificationReport(newlyResolved);
         }
      }
    } catch (err) {
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('machineId', machineId);
    formData.append('location', location);
    
    if (images) {
      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }
    }

    try {
      await api.post('/reports', formData);
      toast.success('Report submitted successfully');
      setTitle(''); setDescription(''); setMachineId(''); setLocation(''); setImages(null);
      setActiveTab('list');
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/reports/${feedbackReport._id}/feedback`, { rating, comments });
      toast.success('Feedback submitted');
      setFeedbackReport(null);
      setRating(5);
      setComments('');
      fetchReports();
    } catch (err) {
      toast.error('Failed to submit feedback');
    }
  };

  const handleAcknowledgeNotification = () => {
    localStorage.setItem(`notified_${notificationReport._id}`, 'true');
    const reportToFeedback = notificationReport;
    setNotificationReport(null);
    setFeedbackReport(reportToFeedback);
  };

  const handleDismissNotification = () => {
    localStorage.setItem(`notified_${notificationReport._id}`, 'true');
    setNotificationReport(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Worker Dashboard</h2>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Report and track industrial issues</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className={`btn ${activeTab === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('list')}
          >
            <List size={18} /> My Reports
          </button>
          <button 
            className={`btn ${activeTab === 'new' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('new')}
          >
            <PlusCircle size={18} /> New Report
          </button>
        </div>
      </div>

      {activeTab === 'new' && (
        <div className="card animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Report an Issue</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input type="text" className="form-control" placeholder="Brief summary of the issue (letters only)" value={title}
                onChange={e => setTitle(e.target.value.replace(/[0-9]/g, ''))}
                pattern="[A-Za-z .,\-!?']+"
                title="Title must contain letters only — no numbers allowed"
                required
                minLength={5}
                maxLength={100} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Machine ID</label>
                <input type="text" className="form-control" placeholder="e.g. MCH-123" value={machineId} onChange={e => setMachineId(e.target.value)} required
                  pattern="[A-Za-z0-9\-]+"
                  title="Machine ID: letters, numbers, and hyphens only (e.g. MCH-123)"
                  maxLength={20} />
              </div>
              <div className="form-group">
                <label>Location Area</label>
                <input type="text" className="form-control" placeholder="e.g. Section A / Floor 2" value={location} onChange={e => setLocation(e.target.value)} required
                  minLength={2}
                  maxLength={60} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-control" rows="4" placeholder="Detail the problem... (min 10 characters)" value={description} onChange={e => setDescription(e.target.value)} required
                minLength={10}
                maxLength={1000}></textarea>
            </div>
            <div className="form-group">
              <label>Upload Images (Max 3)</label>
              <input type="file" className="form-control" multiple accept="image/*" onChange={e => setImages(e.target.files)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', height: '3.5rem' }}>
              Submit Report
            </button>
          </form>
        </div>
      )}

      {activeTab === 'list' && (
        <div>
          {loading ? <p>Loading reports...</p> : (
            reports.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: 'var(--text-light)' }}>No issues have been reported yet.</p>
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setActiveTab('new')}>
                  Create First Report
                </button>
              </div>
            ) : (
              <div className="dashboard-grid">
                {reports.map(report => (
                  <div key={report._id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <h4 style={{ margin: 0, fontSize: '1.125rem' }}>{report.title}</h4>
                      <span className={`badge ${report.status.toLowerCase().replace(' ', '')}`}>
                        {report.status}
                      </span>
                    </div>
                    <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1.25rem', fontSize: '0.9375rem', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Description</p>
                  <p style={{ margin: 0 }}>{report.description}</p>
                </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '0.5rem' }}>
                      <strong>Machine ID:</strong> {report.machineId} <br/>
                      <strong>Location:</strong> {report.location} <br/>
                      <strong style={{ color: 'var(--primary)' }}>Reported by:</strong> {report.workerId?.name || 'Unknown User'}
                    </p>
                    
                    {report.images && report.images.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                        {report.images.map((img, idx) => (
                           <a key={idx} href={`http://localhost:5001${img}`} target="_blank" rel="noreferrer">
                             <img src={`http://localhost:5001${img}`} alt="issue" style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '0.75rem', border: '2px solid rgba(255,255,255,0.1)', transition: 'transform 0.2s' }} onMouseOver={e => e.currentTarget.style.transform='scale(1.05)'} onMouseOut={e => e.currentTarget.style.transform='scale(1)'} />
                           </a>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid #E5E7EB', paddingTop: '1rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                      {report.status === 'Resolved' && !report.feedback && report.workerId?._id === user?.id && (
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }} onClick={() => setFeedbackReport(report)}>
                          <MessageSquare size={14} /> Leave Feedback
                        </button>
                      )}
                      {report.feedback && (
                        <span style={{ fontSize: '0.875rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CheckCircle size={14} /> Feedback Provided ({report.feedback.rating}/5)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackReport && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Provide Feedback</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '1.5rem' }}>For: {feedbackReport.title}</p>
            <form onSubmit={handleFeedbackSubmit}>
              <div className="form-group">
                <label>Rating (1-5)</label>
                <input type="number" min="1" max="5" step="1" className="form-control" value={rating} onChange={e => setRating(Number(e.target.value))} required
                  title="Rating must be a whole number between 1 and 5"
                  placeholder="Enter 1–5" />
              </div>
              <div className="form-group">
                <label>Comments</label>
                <textarea className="form-control" rows="3" value={comments} onChange={e => setComments(e.target.value)} required
                  placeholder="Share your experience with the resolution..."
                  minLength={5}
                  maxLength={500}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setFeedbackReport(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolution Notification Modal */}
      {notificationReport && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px', margin: '2rem', textAlign: 'center' }}>
            <CheckCircle size={48} color="var(--secondary)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Issue Resolved!</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>
              Admin has verified and resolved your report:<br/>
              <strong>"{notificationReport.title}"</strong>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={handleAcknowledgeNotification}>
                Provide Feedback Now
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: 'center' }} onClick={handleDismissNotification}>
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerDashboard;
