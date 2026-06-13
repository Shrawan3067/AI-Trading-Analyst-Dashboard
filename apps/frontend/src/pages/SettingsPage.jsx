export default function SettingsPage() {
  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn bg-gradient-to-br from-indigo-50 via-white to-purple-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-gray-600 mt-1 text-sm sm:text-base">Application preferences and configuration</p>
      </div>

      <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Preferences</h2>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select className="w-full px-3 sm:px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 text-sm">
              <option>UTC</option>
              <option>Europe/Berlin</option>
              <option>America/New_York</option>
              <option>Asia/Tokyo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select className="w-full px-3 sm:px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 text-sm">
              <option>EUR</option>
              <option>USD</option>
              <option>GBP</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select className="w-full px-3 sm:px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors text-gray-900 text-sm">
              <option>English</option>
              <option>German</option>
              <option>French</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <h3 className="text-gray-900 font-medium">Dark Mode</h3>
              <p className="text-gray-600 text-sm">Use dark theme</p>
            </div>
            <button className="w-12 h-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full relative transition-all duration-300">
              <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-md" />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <h3 className="text-gray-900 font-medium">Email Notifications</h3>
              <p className="text-gray-600 text-sm">Receive email alerts</p>
            </div>
            <button className="w-12 h-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full relative transition-all duration-300">
              <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-md" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="px-4 sm:px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium text-sm">
          Save Changes
        </button>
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
