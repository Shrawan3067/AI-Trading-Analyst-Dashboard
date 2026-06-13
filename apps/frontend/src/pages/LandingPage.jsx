import { Link } from 'react-router-dom'
import { TrendingUp, Zap, Brain, Shield, ArrowRight } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-950">
      <nav className="border-b border-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Energy Analytics</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-dark-300 hover:text-white transition-colors">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl font-bold text-white mb-6">
              AI-Powered Energy Trading Analytics
            </h1>
            <p className="text-xl text-dark-400 mb-8">
              Real-time market insights, intelligent forecasting, and automated alerts for energy traders and analysts.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/register" className="btn-primary flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary">
                View Demo
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={Zap}
              title="Real-Time Data"
              description="Live electricity, gas, and carbon prices from major European markets with instant updates."
            />
            <FeatureCard
              icon={Brain}
              title="AI Forecasting"
              description="Machine learning models predict price movements and demand patterns with high accuracy."
            />
            <FeatureCard
              icon={Shield}
              title="Smart Alerts"
              description="Automated notifications for price thresholds, demand spikes, and market anomalies."
            />
          </div>
        </section>

        <section className="bg-dark-900 py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">Trusted by Energy Professionals</h2>
              <p className="text-dark-400">Join hundreds of traders making data-driven decisions</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-dark-800 rounded-lg" />
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Trading?</h2>
            <p className="text-dark-400 mb-8">Start your free 14-day trial today</p>
            <Link to="/register" className="btn-primary">
              Get Started Now
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-dark-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-dark-500">
          <p>&copy; 2024 Energy Analytics. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="card">
      <div className="p-3 bg-primary-600/20 rounded-lg w-fit mb-4">
        <Icon className="w-6 h-6 text-primary-400" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-dark-400">{description}</p>
    </div>
  )
}
