import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

export class UserService {
  async getProfile(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          userPreferences: true,
        },
      });

      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  async updateProfile(userId, data) {
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'PROFILE_UPDATED',
          resource: 'User',
          resourceId: userId,
          details: data,
        },
      });

      logger.info(`Profile updated: ${userId}`);
      return user;
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }

  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);

      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'PASSWORD_CHANGED',
          resource: 'User',
          resourceId: userId,
        },
      });

      logger.info(`Password changed: ${userId}`);
      return { message: 'Password changed successfully' };
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  async getPreferences(userId) {
    try {
      const preferences = await prisma.userPreferences.findUnique({
        where: { userId },
      });

      if (!preferences) {
        throw new Error('Preferences not found');
      }

      return preferences;
    } catch (error) {
      logger.error('Get preferences error:', error);
      throw error;
    }
  }

  async updatePreferences(userId, data) {
    try {
      const preferences = await prisma.userPreferences.update({
        where: { userId },
        data,
      });

      logger.info(`Preferences updated: ${userId}`);
      return preferences;
    } catch (error) {
      logger.error('Update preferences error:', error);
      throw error;
    }
  }
}

export const userService = new UserService();
