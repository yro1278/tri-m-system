const ReportsModel = require('../models/reportsModel');
const NotificationsModel = require('../models/notificationsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const ReportsController = {
  getReportTypes: asyncHandler(async (_req, res) => {
    const data = await ReportsModel.getReportTypes();
    res.json({ success: true, data });
  }),

  getScheduledReports: asyncHandler(async (_req, res) => {
    const data = await ReportsModel.getScheduledReports();
    res.json({ success: true, data });
  }),

  createScheduledReport: asyncHandler(async (req, res) => {
    const report = await ReportsModel.createScheduledReport(req.body);
    res.status(201).json({ success: true, data: report });
  }),

  updateScheduledReport: asyncHandler(async (req, res) => {
    const report = await ReportsModel.updateScheduledReport(req.params.id, req.body);
    if (!report) return res.status(404).json({ success: false, message: 'Scheduled report not found' });
    res.json({ success: true, data: report });
  }),

  deleteScheduledReport: asyncHandler(async (req, res) => {
    await ReportsModel.deleteScheduledReport(req.params.id);
    res.json({ success: true, message: 'Scheduled report deleted successfully' });
  }),

  generateReport: asyncHandler(async (req, res) => {
    const { type } = req.params;
    const data = await ReportsModel.generateReport(type, req.query);
    try {
      const typeName = (type || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'report_generated',
        title: 'Report Generated',
        description: `A "${typeName}" report has been generated. Click to view.`,
      });
    } catch (e) { /* notification failure should not block report generation */ }
    res.json({ success: true, data });
  }),

  generateReportSummary: asyncHandler(async (req, res) => {
    const { reportType, reportData } = req.body;
    if (!reportType) {
      return res.status(400).json({ success: false, message: 'reportType is required' });
    }
    const summary = await ReportsModel.generateReportSummary(reportType, reportData || {});
    res.json({ success: true, data: summary });
  }),
};

module.exports = ReportsController;
