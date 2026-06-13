import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { authService } from '../services/authService.js'
import { prisma } from '../config/database.js'
import bcrypt from 'bcryptjs'

jest.mock('../config/database.js')
jest.mock('bcryptjs')
jest.mock('../config/redis.js')
jest.mock('../config/rabbitmq.js')

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      }

      prisma.user.findUnique.mockResolvedValue(null)
      bcrypt.hash.mockResolvedValue('hashedPassword')
      prisma.user.create.mockResolvedValue({
        id: '1',
        ...userData,
        password: 'hashedPassword',
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const result = await authService.register(userData)

      expect(result).toHaveProperty('user')
      expect(result).toHaveProperty('tokens')
      expect(result.user.email).toBe(userData.email)
    })

    it('should throw error if user already exists', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      }

      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: userData.email,
      })

      await expect(authService.register(userData)).rejects.toThrow('User already exists')
    })
  })

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123',
      }

      const mockUser = {
        id: '1',
        email: loginData.email,
        password: 'hashedPassword',
        firstName: 'John',
        lastName: 'Doe',
        role: 'USER',
      }

      prisma.user.findUnique.mockResolvedValue(mockUser)
      bcrypt.compare.mockResolvedValue(true)

      const result = await authService.login(loginData)

      expect(result).toHaveProperty('user')
      expect(result).toHaveProperty('tokens')
      expect(result.user.email).toBe(loginData.email)
    })

    it('should throw error with invalid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      }

      prisma.user.findUnique.mockResolvedValue(null)

      await expect(authService.login(loginData)).rejects.toThrow('Invalid credentials')
    })
  })
})
