import { describe, it, expect } from '@jest/globals'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import LoginPage from '../pages/LoginPage.jsx'
import { useAuthStore } from '../store/authStore.js'

jest.mock('../lib/api.js', () => ({
  authAPI: {
    login: jest.fn(() =>
      Promise.resolve({
        data: {
          user: { id: '1', email: 'test@example.com', firstName: 'John', lastName: 'Doe', role: 'USER' },
          tokens: { accessToken: 'token', refreshToken: 'refresh' },
        },
      })
    ),
  },
}))

jest.mock('../store/authStore.js')

describe('LoginPage', () => {
  it('renders login form', () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    expect(screen.getByText('Welcome Back')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('submits login form with valid data', async () => {
    const mockSetUser = jest.fn()
    const mockSetToken = jest.fn()

    useAuthStore.mockReturnValue({
      setUser: mockSetUser,
      setToken: mockSetToken,
    })

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    )

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/password/i)
    const submitButton = screen.getByRole('button', { name: /sign in/i })

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalled()
      expect(mockSetToken).toHaveBeenCalled()
    })
  })
})
