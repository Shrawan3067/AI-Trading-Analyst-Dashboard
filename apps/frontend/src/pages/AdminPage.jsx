import { useQuery } from '@tanstack/react-query'
import { adminAPI } from '../lib/api.js'
import { Users, Activity, FileText, FolderOpen } from 'lucide-react'

export default function AdminPage() {
  const { data: health } = useQuery({
    queryKey: ['systemHealth'],
    queryFn: () => adminAPI.getSystemHealth(),
  })

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 mt-1 text-sm sm:text-base">System administration and monitoring</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <MetricCard
          title="Total Users"
          value={health?.data?.metrics?.users ?? '—'}
          icon={Users}
          gradient="from-indigo-500 to-indigo-600"
        />
        <MetricCard
          title="Active Alerts"
          value={health?.data?.metrics?.activeAlerts ?? '—'}
          icon={Activity}
          gradient="from-orange-500 to-orange-600"
        />
        <MetricCard
          title="Published Reports"
          value={health?.data?.metrics?.publishedReports ?? '—'}
          icon={FileText}
          gradient="from-green-500 to-green-600"
        />
        <MetricCard
          title="Documents"
          value={health?.data?.metrics?.documents ?? '—'}
          icon={FolderOpen}
          gradient="from-purple-500 to-purple-600"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">System Health</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {Object.entries(health?.data?.services || {}).map(([service, status]) => (
            <div
              key={service}
              className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 sm:p-4 bg-gray-100 rounded-xl"
            >
              <span className="text-gray-700 capitalize font-medium text-sm">{service}</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  status === 'connected'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {status}
              </span>
            </div>
          ))}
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

function MetricCard({ title, value, icon: Icon, gradient }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 p-6">
      <div className="p-3 bg-gradient-to-br rounded-xl w-fit mb-4 shadow-md">
        <div className={`bg-gradient-to-br ${gradient} p-3 rounded-xl`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <h3 className="text-gray-600 text-sm font-medium uppercase tracking-wider">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  )
}
