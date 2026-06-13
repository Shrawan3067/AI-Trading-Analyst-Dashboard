import { useQuery } from '@tanstack/react-query'
import { dashboardAPI } from '../lib/api.js'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Activity,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Zap,
} from 'lucide-react'
import { useState } from 'react'

export default function DashboardPage() {
  const [refreshing, setRefreshing] = useState(false)

  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: ['dashboardMetrics'],
    queryFn: () => dashboardAPI.getMetrics(),
  })

  const handleRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setTimeout(() => setRefreshing(false), 1000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Real-time energy market overview</p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 bg-white rounded-xl border-2 border-gray-200 hover:border-indigo-500 transition-all duration-300 hover:rotate-180 shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <MetricCard
          title="Electricity Price"
          value={`€${metrics?.data?.currentElectricityPrice?.toFixed(2) ?? '—'}`}
          change={5.2}
          icon={TrendingUp}
          gradient="from-green-400 to-green-600"
          positive
        />
        <MetricCard
          title="Gas Price"
          value={`€${metrics?.data?.currentGasPrice?.toFixed(2) ?? '—'}`}
          change={-2.1}
          icon={TrendingDown}
          gradient="from-red-400 to-red-600"
          positive={false}
        />
        <MetricCard
          title="Carbon Price"
          value={`€${metrics?.data?.currentCarbonPrice?.toFixed(2) ?? '—'}`}
          change={3.8}
          icon={Activity}
          gradient="from-blue-400 to-blue-600"
          positive
        />
        <MetricCard
          title="Active Alerts"
          value={metrics?.data?.activeAlerts ?? '—'}
          change={0}
          icon={AlertTriangle}
          gradient="from-orange-400 to-orange-600"
          positive={null}
        />
      </div>

      {/* Quick Insights Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl p-4 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm opacity-90">Market Sentiment</p>
              <p className="text-white text-2xl font-bold mt-1">
                {metrics?.data?.marketSentimentScore?.toFixed(0) ?? '—'}/100
              </p>
            </div>
            <Zap className="w-8 h-8 text-white opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-4 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm opacity-90">Forecast Accuracy</p>
              <p className="text-white text-2xl font-bold mt-1">
                {metrics?.data?.forecastAccuracy?.toFixed(1) ?? '—'}%
              </p>
            </div>
            <Activity className="w-8 h-8 text-white opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm opacity-90">AI Insights</p>
              <p className="text-white text-2xl font-bold mt-1">
                {metrics?.data?.aiInsights?.length ?? '—'} Active
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-white opacity-80" />
          </div>
        </div>
      </div>

      {/* Bottom Row: AI Insights + Market Sentiment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

        {/* AI Insights */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">AI Insights</h2>
          <ul className="space-y-3">
            {metrics?.data?.aiInsights?.map((insight, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-300 cursor-default"
              >
                <div className="mt-1.5 w-2.5 h-2.5 flex-shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 shadow-sm" />
                <span className="text-sm text-gray-600 leading-relaxed">{insight}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Market Sentiment */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Market Sentiment</h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500 font-medium">Sentiment Score</span>
                <span className="text-gray-900 font-bold">
                  {metrics?.data?.marketSentimentScore?.toFixed(0) ?? '—'}/100
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-700"
                  style={{ width: `${metrics?.data?.marketSentimentScore ?? 0}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">Bearish</span>
                <span className="text-xs text-gray-400">Bullish</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500 font-medium">Forecast Accuracy</span>
                <span className="text-gray-900 font-bold">
                  {metrics?.data?.forecastAccuracy?.toFixed(1) ?? '—'}%
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-700"
                  style={{ width: `${metrics?.data?.forecastAccuracy ?? 0}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-400">0%</span>
                <span className="text-xs text-gray-400">100%</span>
              </div>
            </div>

            {/* Price change indicators */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-100">
              {[
                { label: 'Electricity', change: 5.2 },
                { label: 'Gas', change: -2.1 },
                { label: 'Carbon', change: 3.8 },
              ].map(({ label, change }) => (
                <div key={label} className="text-center p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 font-medium">{label}</p>
                  <div className={`flex items-center justify-center mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {change >= 0
                      ? <ArrowUp className="w-3 h-3 mr-0.5" />
                      : <ArrowDown className="w-3 h-3 mr-0.5" />}
                    <span className="text-xs font-bold">{Math.abs(change)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}

function MetricCard({ title, value, change, icon: Icon, gradient, positive }) {
  return (
    <div className="relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
      {/* Decorative background orb */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-500`}
      />
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
            <p className="text-3xl font-bold mt-2 bg-gradient-to-r bg-clip-text text-transparent from-gray-900 to-gray-600">
              {value}
            </p>
            {change !== 0 && positive !== null && (
              <div className="flex items-center mt-2">
                {positive ? (
                  <ArrowUp className="w-4 h-4 text-green-500" />
                ) : (
                  <ArrowDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-xs font-medium ml-1 ${positive ? 'text-green-600' : 'text-red-600'}`}>
                  {Math.abs(change)}% from last period
                </span>
              </div>
            )}
          </div>
          <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </div>
  )
}
