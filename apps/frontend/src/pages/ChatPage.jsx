import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { chatAPI } from '../lib/api.js'
import { Send, MessageSquare } from 'lucide-react'

export default function ChatPage() {
  const [message, setMessage] = useState('')
  const [sessionId, setSessionId] = useState(null)

  const { data: sessions } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: () => chatAPI.getSessions(),
  })

  const sendMessageMutation = useMutation({
    mutationFn: (data) => chatAPI.sendMessage(data),
    onSuccess: (response) => {
      setSessionId(response.data.sessionId)
      setMessage('')
    },
  })

  const handleSend = () => {
    if (message.trim()) {
      sendMessageMutation.mutate({ message, sessionId })
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          AI Market Assistant
        </h1>
        <p className="text-gray-600 mt-1 text-sm sm:text-base">Ask questions about energy markets</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 h-[calc(100vh-200px)] lg:h-[calc(100vh-250px)]">
        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden p-3 sm:p-4">
          <h2 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Sessions</h2>
          <div className="space-y-2 overflow-y-auto h-full">
            {sessions?.data?.map((session) => (
              <button
                key={session.id}
                onClick={() => setSessionId(session.id)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-300 ${
                  sessionId === session.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <div className="font-medium truncate">{session.title}</div>
                <div className="text-xs opacity-70 mt-1">
                  {new Date(session.updatedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col p-4 sm:p-6">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-md">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="bg-gray-100 rounded-xl p-4 max-w-[80%]">
                <p className="text-gray-800">
                  Hello! I'm your AI Market Assistant. Ask me anything about electricity, gas, or carbon markets.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a question about energy markets..."
              className="flex-1 px-3 sm:px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 placeholder-gray-400 text-sm"
            />
            <button
              onClick={handleSend}
              disabled={sendMessageMutation.isPending}
              className="px-4 sm:px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium"
            >
              <Send className="w-5 h-5" />
            </button>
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
