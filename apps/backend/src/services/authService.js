import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  async register(data) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new Error('User already exists');
      }

      const hashedPassword = await bcrypt.hash(data.password, 12);

      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          role: data.role || 'ANALYST',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
        },
      });

      // Create user preferences
      await prisma.userPreferences.create({
        data: {
          userId: user.id,
        },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'USER_REGISTERED',
          resource: 'User',
          resourceId: user.id,
        },
      });

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      logger.info(`User registered: ${user.email}`);
      return { user, tokens };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(data) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: data.email },
        include: { userPreferences: true },
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (!user.isActive) {
        throw new Error('Account is inactive');
      }

      const isPasswordValid = await bcrypt.compare(data.password, user.password);

      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'USER_LOGIN',
          resource: 'User',
          resourceId: user.id,
        },
      });

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      logger.info(`User logged in: ${user.email}`);
      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          preferences: user.userPreferences,
        },
        tokens,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  async logout(userId, token) {
    try {
      // Revoke refresh token
      await prisma.refreshToken.updateMany({
        where: { token },
        data: { revokedAt: new Date() },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'USER_LOGOUT',
          resource: 'User',
          resourceId: userId,
        },
      });

      logger.info(`User logged out: ${userId}`);
      return { message: 'Logged out successfully' };
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  async refreshToken(refreshToken) {
    try {
      const tokenRecord = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });

      if (!tokenRecord || tokenRecord.revokedAt || tokenRecord.expiresAt < new Date()) {
        throw new Error('Invalid refresh token');
      }

      if (!tokenRecord.user.isActive) {
        throw new Error('User is inactive');
      }

      // Revoke old token
      await prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { revokedAt: new Date() },
      });

      // Generate new tokens
      const tokens = await this.generateTokens(
        tokenRecord.user.id,
        tokenRecord.user.email,
        tokenRecord.user.role
      );

      logger.info(`Token refreshed for user: ${tokenRecord.user.email}`);
      return tokens;
    } catch (error) {
      logger.error('Refresh token error:', error);
      throw error;
    }
  }

  async forgotPassword(email) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists
        return { message: 'If user exists, password reset email sent' };
      }

      // Generate reset token (in production, send email)
      const resetToken = uuidv4();
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

      // Store in user preferences or create a separate table
      await prisma.userPreferences.update({
        where: { userId: user.id },
        data: {
          notificationSettings: {
            resetToken,
            resetTokenExpiry: resetTokenExpiry.toISOString(),
          },
        },
      });

      logger.info(`Password reset requested for: ${email}`);
      return { message: 'If user exists, password reset email sent' };
    } catch (error) {
      logger.error('Forgot password error:', error);
      throw error;
    }
  }

  async resetPassword(token, newPassword) {
    try {
      // Find user with valid reset token
      const users = await prisma.user.findMany({
        include: { userPreferences: true },
      });

      const user = users.find(
        (u) =>
          u.userPreferences?.notificationSettings &&
          u.userPreferences.notificationSettings.resetToken === token &&
          new Date(u.userPreferences.notificationSettings.resetTokenExpiry) > new Date()
      );

      if (!user) {
        throw new Error('Invalid or expired reset token');
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);

      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });

      // Clear reset token
      await prisma.userPreferences.update({
        where: { userId: user.id },
        data: {
          notificationSettings: {
            resetToken: null,
            resetTokenExpiry: null,
          },
        },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'PASSWORD_RESET',
          resource: 'User',
          resourceId: user.id,
        },
      });

      logger.info(`Password reset for user: ${user.email}`);
      return { message: 'Password reset successfully' };
    } catch (error) {
      logger.error('Reset password error:', error);
      throw error;
    }
  }

  async getCurrentUser(userId) {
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
      logger.error('Get current user error:', error);
      throw error;
    }
  }

  async generateTokens(userId, email, role) {
    const payload = { id: userId, email, role };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION || '15m',
    });

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRATION || '7d',
    });

    // Store refresh token in database
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt: refreshTokenExpiry,
      },
    });

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
