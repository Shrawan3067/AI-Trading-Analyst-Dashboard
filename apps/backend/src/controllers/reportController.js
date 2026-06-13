import { reportService } from '../services/reportService.js';
import { logger } from '../utils/logger.js';

export const reportController = {
  async getReports(req, res, next) {
    try {
      const { isPublished } = req.query;
      const reports = await reportService.getReports(isPublished === 'true');
      res.json(reports);
    } catch (error) {
      logger.error('Get reports controller error:', error);
      next(error);
    }
  },

  async getReportById(req, res, next) {
    try {
      const { id } = req.params;
      const report = await reportService.getReportById(id);
      res.json(report);
    } catch (error) {
      logger.error('Get report by id controller error:', error);
      next(error);
    }
  },

  async createReport(req, res, next) {
    try {
      const data = req.body;
      const report = await reportService.createReport(data);
      res.status(201).json(report);
    } catch (error) {
      logger.error('Create report controller error:', error);
      next(error);
    }
  },

  async updateReport(req, res, next) {
    try {
      const { id } = req.params;
      const data = req.body;
      const report = await reportService.updateReport(id, data);
      res.json(report);
    } catch (error) {
      logger.error('Update report controller error:', error);
      next(error);
    }
  },

  async deleteReport(req, res, next) {
    try {
      const { id } = req.params;
      const result = await reportService.deleteReport(id);
      res.json(result);
    } catch (error) {
      logger.error('Delete report controller error:', error);
      next(error);
    }
  },

  async publishReport(req, res, next) {
    try {
      const { id } = req.params;
      const report = await reportService.publishReport(id);
      res.json(report);
    } catch (error) {
      logger.error('Publish report controller error:', error);
      next(error);
    }
  },
};
