import { authService } from '../services/authService.js';
import { logger } from '../utils/logger.js';

export const authController = {
  async register(req, res, next) {
    try {
      const { email, password, firstName, lastName, role } = req.body;
      const result = await authService.register({
        email,
        password,
        firstName,
        lastName,
        role,
      });
      res.status(201).json(result);
    } catch (error) {
      logger.error('Register controller error:', error);
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login({ email, password });
      res.json(result);
    } catch (error) {
      logger.error('Login controller error:', error);
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const { token } = req.body;
      const userId = req.user?.id;
      await authService.logout(userId, token);
      res.json({ message: 'Logged out successfully' });
    } catch (error) {
      logger.error('Logout controller error:', error);
      next(error);
    }
  },

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const tokens = await authService.refreshToken(refreshToken);
      res.json(tokens);
    } catch (error) {
      logger.error('Refresh token controller error:', error);
      next(error);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      res.json(result);
    } catch (error) {
      logger.error('Forgot password controller error:', error);
      next(error);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;
      const result = await authService.resetPassword(token, newPassword);
      res.json(result);
    } catch (error) {
      logger.error('Reset password controller error:', error);
      next(error);
    }
  },

  async getCurrentUser(req, res, next) {
    try {
      const userId = req.user?.id;
      const user = await authService.getCurrentUser(userId);
      res.json(user);
    } catch (error) {
      logger.error('Get current user controller error:', error);
      next(error);
    }
  },
};
