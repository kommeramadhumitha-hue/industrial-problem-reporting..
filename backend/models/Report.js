const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  machineId: { type: String, required: true },
  location: { type: String, required: true },
  dateReported: { type: Date, default: Date.now },
  images: [{ type: String }],
  status: { 
    type: String, 
    enum: ['Pending', 'Assigned', 'In Progress', 'Maintenance Completed', 'Resolved'], 
    default: 'Pending' 
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comments: { type: String }
  },
  dateResolved: { type: Date },
  maintenanceReport: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
