import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore.js'
import {
  LayoutDashboard,
  TrendingUp,
  AlertTriangle,
  FileText,
  MessageSquare,
  FolderOpen,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Shield,
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { name: 'Dashboard',    href: '/dashboard',  icon: LayoutDashboard },
  { name: 'Analytics',    href: '/analytics',  icon: TrendingUp },
  { name: 'Forecasts',    href: '/forecasts',  icon: TrendingUp },
  { name: 'Alerts',       href: '/alerts',     icon: AlertTriangle },
  { name: 'Reports',      href: '/reports',    icon: FileText },
  { name: 'AI Assistant', href: '/chat',       icon: MessageSquare },
  { name: 'Documents',    href: '/documents',  icon: FolderOpen },
  { name: 'Admin',        href: '/admin',       icon: Shield },
  { name: 'Settings',     href: '/settings',   icon: Settings },
]

function SidebarContent({ location, onLinkClick, logout }) {
  return (
    <div className="flex h-full flex-col bg-white border-r border-gray-200 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-100">
        <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Energy Trading
        </h1>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onLinkClick}
              className={`flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-200'
                  : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              <Icon
                className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-indigo-600'
                }`}
              />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 sm:p-4 border-t border-gray-100 space-y-1">
        <Link
          to="/profile"
          onClick={onLinkClick}
          className="flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium text-gray-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-200 group"
        >
          <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
          Profile
        </Link>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 w-full group"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-red-500 transition-colors" />
          Logout
        </button>
      </div>
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">

      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div
          className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 left-0 w-64 sm:w-72 shadow-2xl animate-slideIn">
          {/* Mobile close button */}
          <div className="absolute top-4 right-4 z-10">
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          <SidebarContent
            location={location}
            onLinkClick={() => setSidebarOpen(false)}
            logout={logout}
          />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:w-64 xl:w-72 lg:block">
        <SidebarContent location={location} onLinkClick={undefined} logout={logout} />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 xl:pl-72 flex flex-col min-h-screen">

        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-4 py-3 lg:px-8">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all duration-200"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>

            {/* Spacer on desktop */}
            <div className="hidden lg:block" />

            {/* User info */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-md shadow-indigo-200">
                <span className="text-white text-sm font-bold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to   { transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.25s ease-out;
        }
      `}</style>
    </div>
  )
}
