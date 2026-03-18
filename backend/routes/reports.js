const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/authMiddleware');
const multer = require('multer');

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Worker: Submit Report
router.post('/', protect, authorize('worker'), upload.array('images', 3), async (req, res) => {
  try {
    const { title, description, machineId, location } = req.body;
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    const report = new Report({
      title,
      description,
      machineId,
      location,
      images,
      workerId: req.user.userId
    });

    await report.save();

    // Notify admins and maintenance users
    const targetUsers = await User.find({ role: { $in: ['admin', 'maintenance'] } });
    
    // Create notifications for each
    const notifications = targetUsers.map(u => ({
      recipientId: u._id,
      reportId: report._id,
      message: `New Machine Breakdown Reported: ${report.machineId}`,
      isRead: false
    }));
    
    const createdNotifications = await Notification.insertMany(notifications);

    // Emit real-time events via Socket.io
    if (req.io) {
      createdNotifications.forEach(notif => {
        req.io.to(notif.recipientId.toString()).emit('new_notification', {
          _id: notif._id,
          reportId: {
            _id: report._id,
            machineId: report.machineId
          },
          message: notif.message,
          location: report.location,
          createdAt: notif.createdAt
        });
      });
    }

    res.status(201).json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// All: Get Reports
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    // Admin, Worker, and Maintenance see all reports

    const reports = await Report.find(query)
      .populate('workerId', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Admin: Get Analytics
router.get('/analytics', protect, authorize('admin'), async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const resolvedReports = await Report.countDocuments({ status: 'Resolved' });
    const pendingReports = await Report.countDocuments({ status: 'Pending' });

    const statusCounts = await Report.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const locationCounts = await Report.aggregate([
      { $group: { _id: '$location', count: { $sum: 1 } } }
    ]);

    res.json({
      totalReports,
      resolvedReports,
      pendingReports,
      statusCounts,
      locationCounts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Admin: Assign Report
router.put('/:id/assign', protect, authorize('admin'), async (req, res) => {
  try {
    const { assignedTo } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.assignedTo = assignedTo;
    report.status = 'Assigned';
    await report.save();
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Admin or Maintenance: Update Status
router.put('/:id/status', protect, authorize('maintenance', 'admin'), async (req, res) => {
  try {
    const { status, maintenanceReport } = req.body; 
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const currentUserId = String(req.user.userId);
    const currentUserRole = req.user.role;

    // Maintenance logic
    if (currentUserRole === 'maintenance') {
      // Robustly get the assigned user ID string
      let assignedId = null;
      if (report.assignedTo) {
        assignedId = report.assignedTo._id ? String(report.assignedTo._id) : String(report.assignedTo);
      }
      
      if (assignedId !== currentUserId) {
        console.warn(`[StatusUpdate] Unauthorized: ${assignedId} !== ${currentUserId}`);
        return res.status(403).json({ message: 'This task is assigned to another maintenance worker.' });
      }
      
      if (status === 'Resolved') {
        return res.status(403).json({ message: 'Only an Admin can mark a task as fully Resolved.' });
      }
    }

    report.status = status;
    if (maintenanceReport) {
      report.maintenanceReport = maintenanceReport;
    }
    
    if (status === 'Resolved') {
      report.dateResolved = Date.now();
    }
    
    await report.save();
    res.json(report);
  } catch (error) {
    console.error('[StatusUpdate] Database error:', error);
    res.status(500).json({ message: `Database error: ${error.message}` });
  }
});

// Worker: Provide Feedback
router.put('/:id/feedback', protect, authorize('worker'), async (req, res) => {
  try {
    const { rating, comments } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    if (report.workerId.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized for this report' });
    }

    if (report.status !== 'Resolved') {
      return res.status(400).json({ message: 'Can only provide feedback on resolved reports' });
    }

    report.feedback = { rating, comments };
    await report.save();
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
