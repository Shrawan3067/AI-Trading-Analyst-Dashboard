import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { dashboardService } from '../services/dashboardService.js'
import { prisma } from '../config/database.js'
import { redis } from '../config/redis.js'

jest.mock('../config/database.js')
jest.mock('../config/redis.js')

describe('DashboardService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getMetrics', () => {
    it('should return dashboard metrics', async () => {
      const mockMetrics = {
        currentElectricityPrice: 120.5,
        currentGasPrice: 45.2,
        currentCarbonPrice: 85.3,
        activeAlerts: 5,
        aiInsights: ['Price expected to rise', 'Demand increasing'],
        marketSentimentScore: 75,
        forecastAccuracy: 85.5,
      }

      redis.get.mockResolvedValue(null)
      prisma.energyPrice.findFirst.mockResolvedValue({ value: 120.5 })
      prisma.gasPrice.findFirst.mockResolvedValue({ value: 45.2 })
      prisma.carbonPrice.findFirst.mockResolvedValue({ value: 85.3 })
      prisma.marketAlert.count.mockResolvedValue(5)

      const result = await dashboardService.getMetrics()

      expect(result).toHaveProperty('currentElectricityPrice')
      expect(result).toHaveProperty('currentGasPrice')
      expect(result).toHaveProperty('currentCarbonPrice')
      expect(result).toHaveProperty('activeAlerts')
    })

    it('should return cached metrics if available', async () => {
      const cachedMetrics = {
        currentElectricityPrice: 120.5,
        currentGasPrice: 45.2,
        currentCarbonPrice: 85.3,
        activeAlerts: 5,
      }

      redis.get.mockResolvedValue(JSON.stringify(cachedMetrics))

      const result = await dashboardService.getMetrics()

      expect(result).toEqual(cachedMetrics)
      expect(prisma.energyPrice.findFirst).not.toHaveBeenCalled()
    })
  })

  describe('getOverview', () => {
    it('should return dashboard overview', async () => {
      const mockOverview = {
        totalUsers: 100,
        totalAlerts: 50,
        totalReports: 25,
        totalDocuments: 200,
      }

      prisma.user.count.mockResolvedValue(100)
      prisma.marketAlert.count.mockResolvedValue(50)
      prisma.marketReport.count.mockResolvedValue(25)
      prisma.document.count.mockResolvedValue(200)

      const result = await dashboardService.getOverview()

      expect(result).toEqual(mockOverview)
    })
  })
})
