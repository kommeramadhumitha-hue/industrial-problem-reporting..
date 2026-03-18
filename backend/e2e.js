const axios = require('axios');

const API = 'http://localhost:5001/api';

async function runTest() {
  console.log('Starting E2E Tests...');

  try {
    // 1. Register Users
    const workerRes = await axios.post(`${API}/auth/register`, { name: 'Worker One', email: 'worker@test.com', password: 'password', role: 'worker' });
    const workerToken = workerRes.data.token;
    console.log('[OK] Worker Registered');

    const adminRes = await axios.post(`${API}/auth/register`, { name: 'Admin One', email: 'admin@test.com', password: 'password', role: 'admin' });
    const adminToken = adminRes.data.token;
    console.log('[OK] Admin Registered');

    const maintRes = await axios.post(`${API}/auth/register`, { name: 'Maint One', email: 'maint@test.com', password: 'password', role: 'maintenance' });
    const maintToken = maintRes.data.token;
    const maintId = maintRes.data.user.id;
    console.log('[OK] Maintenance Registered');

    // 2. Worker Submits Report
    const reportRes = await axios.post(`${API}/reports`, {
      title: 'Broken Conveyor Belt',
      description: 'The belt stopped working suddenly at section C',
      machineId: 'CONV-102',
      location: 'Assembly Line 1'
    }, { headers: { Authorization: `Bearer ${workerToken}` } });
    const reportId = reportRes.data._id;
    console.log('[OK] Report Submitted, ID:', reportId);

    // 3. Admin Gets Analytics and Assigns Report
    const analyticsRes = await axios.get(`${API}/reports/analytics`, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log('[OK] Admin Analytics fetched. Total reports:', analyticsRes.data.totalReports);

    await axios.put(`${API}/reports/${reportId}/assign`, { assignedTo: maintId }, { headers: { Authorization: `Bearer ${adminToken}` } });
    console.log('[OK] Report Assigned to Maintenance');

    // 4. Maintenance Updates Status
    await axios.put(`${API}/reports/${reportId}/status`, { status: 'In Progress' }, { headers: { Authorization: `Bearer ${maintToken}` } });
    console.log('[OK] Maintenance marked as In Progress');
    
    await axios.put(`${API}/reports/${reportId}/status`, { status: 'Resolved' }, { headers: { Authorization: `Bearer ${maintToken}` } });
    console.log('[OK] Maintenance marked as Resolved');

    // 5. Worker Gives Feedback
    await axios.put(`${API}/reports/${reportId}/feedback`, { rating: 5, comments: 'Fixed quickly, thanks!' }, { headers: { Authorization: `Bearer ${workerToken}` } });
    console.log('[OK] Worker submitted feedback');

    // Final Check
    const finalReports = await axios.get(`${API}/reports`, { headers: { Authorization: `Bearer ${adminToken}` } });
    const resolvedReport = finalReports.data.find(r => r._id === reportId);
    if (resolvedReport.status === 'Resolved' && resolvedReport.feedback.rating === 5) {
      console.log('✅ ALL TESTS PASSED!');
    } else {
      console.log('❌ Final validation failed');
    }

  } catch (err) {
    console.error('Test Failed:', err.response ? err.response.data : err.message);
  }
}

// Wait for server to boot just in case
setTimeout(runTest, 1000);
