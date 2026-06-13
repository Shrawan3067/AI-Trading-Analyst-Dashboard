import { describe, it, expect, beforeEach } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import DashboardPage from '../pages/DashboardPage.jsx'

const mockMetrics = {
  currentElectricityPrice: 120.5,
  currentGasPrice: 45.2,
  currentCarbonPrice: 85.3,
  activeAlerts: 5,
  aiInsights: ['Price expected to rise'],
  marketSentimentScore: 75,
  forecastAccuracy: 85.5,
}

jest.mock('../lib/api.js', () => ({
  dashboardAPI: {
    getMetrics: jest.fn(() => Promise.resolve({ data: mockMetrics })),
  },
}))

describe('DashboardPage', () => {
  let queryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    })
  })

  it('renders dashboard title', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <DashboardPage />
      </QueryClientProvider>
    )

    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('renders metric cards', async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <DashboardPage />
      </QueryClientProvider>
    )

    expect(await screen.findByText('Electricity Price')).toBeInTheDocument()
    expect(await screen.findByText('Gas Price')).toBeInTheDocument()
    expect(await screen.findByText('Carbon Price')).toBeInTheDocument()
    expect(await screen.findByText('Active Alerts')).toBeInTheDocument()
  })
})
