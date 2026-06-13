import { useQuery } from '@tanstack/react-query'
import { alertAPI } from '../lib/api.js'
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

export default function AlertsPage() {
  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => alertAPI.getAlerts({}),
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading alerts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Alerts
        </h1>
        <p className="text-gray-600 mt-1 text-sm sm:text-base">Market alerts and notifications</p>
      </div>

      <div className="space-y-4">
        {alerts?.data?.map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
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

function AlertCard({ alert }) {
  const getStatusIcon = () => {
    switch (alert.status) {
      case 'ACTIVE':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case 'RESOLVED':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'DISMISSED':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return null
    }
  }

  const getSeverityColor = () => {
    switch (alert.severity) {
      case 'high':
        return 'border-red-500'
      case 'medium':
        return 'border-yellow-500'
      case 'low':
        return 'border-green-500'
      default:
        return 'border-gray-300'
    }
  }

  return (
    <div className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-l-4 ${getSeverityColor()} p-4 sm:p-6`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          {getStatusIcon()}
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-800">{alert.title}</h3>
            <p className="text-gray-600 mt-1 text-sm">{alert.description}</p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-3 text-xs sm:text-sm text-gray-500">
              <span>Type: {alert.type}</span>
              <span>Region: {alert.region}</span>
              <span>Triggered: {new Date(alert.triggeredAt).toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {alert.status === 'ACTIVE' && (
            <>
              <button className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-xl hover:border-indigo-500 hover:text-indigo-600 transition-colors text-sm font-medium">
                Resolve
              </button>
              <button className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-xl hover:border-indigo-500 hover:text-indigo-600 transition-colors text-sm font-medium">
                Dismiss
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
