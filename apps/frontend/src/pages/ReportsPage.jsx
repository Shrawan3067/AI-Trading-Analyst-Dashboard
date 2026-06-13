import { useQuery } from '@tanstack/react-query'
import { reportAPI } from '../lib/api.js'
import { FileText, Calendar, Eye } from 'lucide-react'

export default function ReportsPage() {
  const { data: reports, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: () => reportAPI.getReports({ isPublished: true }),
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading reports...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Market Reports
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Comprehensive market analysis reports</p>
        </div>
        <button className="px-4 sm:px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium text-sm">
          Generate Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {reports?.data?.map((report) => (
          <ReportCard key={report.id} report={report} />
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

function ReportCard({ report }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer p-4 sm:p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-md">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <span className="text-xs text-gray-600 bg-gray-100 px-3 py-1 rounded-full font-medium">
          {report.tags[0]}
        </span>
      </div>
      <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2">{report.title}</h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{report.summary}</p>
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">{new Date(report.reportDate).toLocaleDateString()}</span>
          <span className="sm:hidden">{new Date(report.reportDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-2 text-indigo-600 font-medium">
          <Eye className="w-4 h-4" />
          <span className="hidden sm:inline">View</span>
        </div>
      </div>
    </div>
  )
}
