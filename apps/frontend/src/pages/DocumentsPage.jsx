import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { documentAPI } from '../lib/api.js'
import { Upload, Search, FileText, Trash2 } from 'lucide-react'

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: () => documentAPI.getDocuments(),
  })

  const handleUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.pdf,.txt'
    input.onchange = async (e) => {
      const file = e.target.files[0]
      if (file) {
        const formData = new FormData()
        formData.append('file', file)
        await documentAPI.uploadDocument(formData)
      }
    }
    input.click()
  }

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      await documentAPI.searchDocuments({ query: searchQuery })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading documents...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Knowledge Base
          </h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Document repository and semantic search</p>
        </div>
        <button onClick={handleUpload} className="px-4 sm:px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium flex items-center gap-2 text-sm">
          <Upload className="w-5 h-5" />
          Upload Document
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search documents..."
            className="w-full pl-12 px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 placeholder-gray-400"
          />
        </div>
        <button onClick={handleSearch} className="px-4 sm:px-6 py-2 bg-white border-2 border-gray-200 rounded-xl hover:border-indigo-500 hover:text-indigo-600 transition-colors font-medium text-sm">
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {documents?.data?.map((doc) => (
          <DocumentCard key={doc.id} document={doc} />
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

function DocumentCard({ document }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 p-4 sm:p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl shadow-md">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
          <Trash2 className="w-5 h-5 text-red-500" />
        </button>
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">{document.title}</h3>
      <div className="space-y-2 text-sm text-gray-600">
        <div>Type: {document.fileType}</div>
        <div>Size: {(document.fileSize / 1024).toFixed(2)} KB</div>
        <div>Uploaded: {new Date(document.uploadedAt).toLocaleDateString()}</div>
      </div>
    </div>
  )
}
