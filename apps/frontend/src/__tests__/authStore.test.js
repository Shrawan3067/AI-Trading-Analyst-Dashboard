import { describe, it, expect, beforeEach } from '@jest/globals'
import { useAuthStore } from '../store/authStore.js'

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: () => {},
      setToken: () => {},
      logout: () => {},
    })
  })

  it('should initialize with default state', () => {
    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
  })

  it('should set user and update authentication status', () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'USER',
    }

    useAuthStore.getState().setUser(mockUser)

    const state = useAuthStore.getState()
    expect(state.user).toEqual(mockUser)
    expect(state.isAuthenticated).toBe(true)
  })

  it('should set token', () => {
    const mockToken = 'test-token'

    useAuthStore.getState().setToken(mockToken)

    const state = useAuthStore.getState()
    expect(state.token).toBe(mockToken)
  })

  it('should logout and clear state', () => {
    useAuthStore.getState().setUser({ id: '1', email: 'test@example.com', firstName: 'John', lastName: 'Doe', role: 'USER' })
    useAuthStore.getState().setToken('test-token')

    useAuthStore.getState().logout()

    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
  })
})
