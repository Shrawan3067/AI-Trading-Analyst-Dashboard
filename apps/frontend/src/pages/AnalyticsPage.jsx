import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { analyticsAPI } from '../lib/api.js'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('daily')
  const [type, setType] = useState('electricity')

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', type, period],
    queryFn: () => analyticsAPI.getAnalytics({ type, period }),
  })

  const chartData = analytics?.data?.[type]?.dataPoints || []

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Analytics
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Market data analysis and trends</p>
        </div>
        <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="flex-1 px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 text-sm"
          >
            <option value="electricity">Electricity</option>
            <option value="gas">Gas</option>
            <option value="carbon">Carbon</option>
          </select>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="flex-1 px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 text-sm"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">
            {type.charAt(0).toUpperCase() + type.slice(1)} Price Chart
          </h2>
          <ResponsiveContainer width="100%" height={250} className="min-h-[250px]">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="timestamp" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4">Statistics</h3>
            <div className="space-y-4">
              <StatItem
                label="Moving Average"
                value={analytics?.data?.[type]?.movingAverage?.toFixed(2) ?? '—'}
              />
              <StatItem
                label="Volatility"
                value={analytics?.data?.[type]?.volatility?.toFixed(2) ?? '—'}
              />
              <StatItem
                label="Change"
                value={`${analytics?.data?.[type]?.percentageChange?.toFixed(2) ?? '—'}%`}
              />
              <StatItem
                label="Trend"
                value={analytics?.data?.[type]?.trend ?? '—'}
              />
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

function StatItem({ label, value }) {
  return (
    <div className="flex justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
      <span className="text-gray-600 font-medium">{label}</span>
      <span className="text-gray-900 font-bold">{value}</span>
    </div>
  )
}
