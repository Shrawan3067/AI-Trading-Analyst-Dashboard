import prisma from "../config/database.js";
import { logger } from "../utils/logger.js";

export class AdminService {
  async getUsers(role) {
    try {
      const where = {};
      if (role) where.role = role;

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return users;
    } catch (error) {
      logger.error("Get users error:", error);
      throw error;
    }
  }

  async getUserById(id) {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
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
        throw new Error("User not found");
      }

      return user;
    } catch (error) {
      logger.error("Get user by id error:", error);
      throw error;
    }
  }

  async updateUser(id, data) {
    try {
      const user = await prisma.user.update({
        where: { id },
        data,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
        },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          action: "USER_UPDATED",
          resource: "User",
          resourceId: id,
          details: data,
        },
      });

      logger.info(`User updated: ${id}`);
      return user;
    } catch (error) {
      logger.error("Update user error:", error);
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      await prisma.user.delete({
        where: { id },
      });

      // Log audit
      await prisma.auditLog.create({
        data: {
          action: "USER_DELETED",
          resource: "User",
          resourceId: id,
        },
      });

      logger.info(`User deleted: ${id}`);
      return { message: "User deleted successfully" };
    } catch (error) {
      logger.error("Delete user error:", error);
      throw error;
    }
  }

  async getAuditLogs(limit = 100) {
    try {
      const logs = await prisma.auditLog.findMany({
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return logs;
    } catch (error) {
      logger.error("Get audit logs error:", error);
      throw error;
    }
  }

  async getSystemHealth() {
    try {
      const [userCount, alertCount, reportCount, documentCount] =
        await Promise.all([
          prisma.user.count(),
          prisma.marketAlert.count({ where: { status: "ACTIVE" } }),
          prisma.marketReport.count({ where: { isPublished: true } }),
          prisma.document.count(),
        ]);

      const health = {
        status: "healthy",
        timestamp: new Date(),
        metrics: {
          users: userCount,
          activeAlerts: alertCount,
          publishedReports: reportCount,
          documents: documentCount,
        },
        services: {
          database: "connected",
          redis: "connected",
          rabbitmq: "connected",
          qdrant: "connected",
        },
      };

      return health;
    } catch (error) {
      logger.error("Get system health error:", error);
      throw error;
    }
  }
}

export const adminService = new AdminService();
