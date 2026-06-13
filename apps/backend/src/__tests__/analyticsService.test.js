import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { analyticsService } from '../services/analyticsService.js'
import { prisma } from '../config/database.js'
import { redis } from '../config/redis.js'

jest.mock('../config/database.js')
jest.mock('../config/redis.js')

describe('AnalyticsService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getAnalytics', () => {
    it('should return analytics data for electricity', async () => {
      const mockData = [
        { timestamp: '2024-01-01', value: 100 },
        { timestamp: '2024-01-02', value: 105 },
      ]

      redis.get.mockResolvedValue(null)
      prisma.energyPrice.findMany.mockResolvedValue(mockData)

      const result = await analyticsService.getAnalytics('electricity', 'daily')

      expect(result).toHaveProperty('electricity')
      expect(result.electricity.dataPoints).toEqual(mockData)
    })

    it('should calculate moving average', async () => {
      const mockData = [
        { timestamp: '2024-01-01', value: 100 },
        { timestamp: '2024-01-02', value: 105 },
        { timestamp: '2024-01-03', value: 110 },
      ]

      prisma.energyPrice.findMany.mockResolvedValue(mockData)

      const result = await analyticsService.getAnalytics('electricity', 'daily')

      expect(result.electricity.movingAverage).toBeCloseTo(105, 1)
    })

    it('should calculate volatility', async () => {
      const mockData = [
        { timestamp: '2024-01-01', value: 100 },
        { timestamp: '2024-01-02', value: 110 },
        { timestamp: '2024-01-03', value: 90 },
      ]

      prisma.energyPrice.findMany.mockResolvedValue(mockData)

      const result = await analyticsService.getAnalytics('electricity', 'daily')

      expect(result.electricity.volatility).toBeGreaterThan(0)
    })
  })
})
