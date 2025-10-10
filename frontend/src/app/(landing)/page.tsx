import { MapPin, Search, History, Shield } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen">
      {/* Navigation */}
      <nav className="bg-white dark:bg-slate-800 shadow-sm border-slate-200 dark:border-slate-700 border-b">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="font-bold text-slate-700 dark:text-slate-300 text-xl">
                JLabs IP Tracker
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <a href="#features" className="text-slate-700 hover:text-indigo-600 dark:text-slate-300 transition-colors">
                Features
              </a>
              <a href="#about" className="text-slate-700 hover:text-indigo-600 dark:text-slate-300 transition-colors">
                About
              </a>
              <Link
                href="/login"
                className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium text-white transition-colors"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8">
            <span className="inline-block bg-indigo-100 dark:bg-indigo-900 mb-4 px-3 py-1 rounded-full font-medium text-indigo-600 dark:text-indigo-400 text-sm">
              JLabs Full Stack Engineer Exam
            </span>
            <h1 className="mb-6 font-bold text-slate-900 dark:text-white text-4xl md:text-6xl">
              IP Geolocation
              <span className="text-indigo-600"> Tracker</span>
            </h1>
            <p className="mx-auto max-w-2xl text-slate-600 dark:text-slate-400 text-xl">
              A full-stack application that tracks IP addresses and displays detailed geolocation information with interactive mapping and search history.
            </p>
          </div>

          {/* Tech Stack */}
          <div className="flex justify-center items-center space-x-8 mb-12">
            <div className="flex flex-col items-center">
              <div className="flex justify-center items-center bg-blue-100 dark:bg-blue-900 mb-2 rounded-lg w-16 h-16">
                <span className="font-bold text-blue-600 text-2xl">R</span>
              </div>
              <span className="text-slate-600 dark:text-slate-400 text-sm">ReactJS</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex justify-center items-center bg-red-100 dark:bg-red-900 mb-2 rounded-lg w-16 h-16">
                <span className="font-bold text-red-600 text-2xl">L</span>
              </div>
              <span className="text-slate-600 dark:text-slate-400 text-sm">Laravel</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex justify-center items-center bg-blue-100 dark:bg-blue-900 mb-2 rounded-lg w-16 h-16">
                <span className="font-bold text-blue-800 text-2xl">P</span>
              </div>
              <span className="text-slate-600 dark:text-slate-400 text-sm">PostgreSQL</span>
            </div>
          </div>

          <div className="flex sm:flex-row flex-col justify-center gap-4">
            <Link
              href="/login"
              className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-lg font-medium text-white text-center transition-colors"
            >
              Get Started
            </Link>
            <button className="hover:bg-slate-100 dark:hover:bg-slate-800 px-8 py-3 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 transition-colors">
              View Demo
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white dark:bg-slate-800 py-16">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white text-3xl">
              Key Features
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600 dark:text-slate-400">
              Powerful IP geolocation tracking with comprehensive features for monitoring and analysis.
            </p>
          </div>

          <div className="gap-8 grid md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="flex justify-center items-center bg-indigo-100 dark:bg-indigo-900 mx-auto mb-4 rounded-lg w-12 h-12">
                <Search className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                IP Lookup
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Enter any IP address to get detailed geolocation information instantly.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center items-center bg-emerald-100 dark:bg-emerald-900 mx-auto mb-4 rounded-lg w-12 h-12">
                <MapPin className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                Interactive Map
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Visual pin location on map with detailed geographic coordinates.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center items-center bg-slate-100 dark:bg-slate-700 mx-auto mb-4 rounded-lg w-12 h-12">
                <History className="w-6 h-6 text-slate-700 dark:text-slate-300" />
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                Search History
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Store and manage all your IP search history with bulk operations.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center items-center bg-indigo-100 dark:bg-indigo-900 mx-auto mb-4 rounded-lg w-12 h-12">
                <Shield className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                Error Handling
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Robust validation and error handling for invalid IP addresses.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <div className="bg-amber-50 dark:bg-amber-900/20 mx-auto p-4 border border-amber-200 dark:border-amber-800 rounded-lg max-w-2xl">
              <p className="text-amber-800 dark:text-amber-200 text-sm">
                <strong>Note:</strong> Full geolocation features are available after login.
                Please authenticate to access IP tracking and search history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Guide Section */}
      <section className="bg-slate-50 dark:bg-slate-900 py-16">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white text-3xl">
              Quick Start Guide
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Get started with IP geolocation tracking in just a few steps.
            </p>
          </div>

          <div className="gap-8 grid md:grid-cols-3">
            <div className="text-center">
              <div className="flex justify-center items-center bg-indigo-600 mx-auto mb-4 rounded-full w-8 h-8 font-bold text-white text-sm">
                1
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                Login to Your Account
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Access your dashboard with secure authentication powered by Laravel Sanctum.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center items-center bg-indigo-600 mx-auto mb-4 rounded-full w-8 h-8 font-bold text-white text-sm">
                2
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                Enter IP Address
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Input any valid IP address to retrieve comprehensive geolocation data.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center items-center bg-indigo-600 mx-auto mb-4 rounded-full w-8 h-8 font-bold text-white text-sm">
                3
              </div>
              <h3 className="mb-2 font-semibold text-slate-900 dark:text-white text-lg">
                View Results
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                See location details on an interactive map and manage your search history.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-white dark:bg-slate-800 py-16">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center">
          <h2 className="mb-8 font-bold text-slate-900 dark:text-white text-3xl">
            About This Project
          </h2>
          <div className="bg-slate-50 dark:bg-slate-700 p-8 rounded-lg">
            <p className="mb-4 text-slate-700 dark:text-slate-300">
              This application was developed as part of the <strong>JLabs Full Stack Engineer Examination</strong>,
              showcasing proficiency in modern web development technologies and best practices.
            </p>
            <p className="mb-6 text-slate-600 dark:text-slate-400">
              Built with ReactJS frontend, Laravel backend, and PostgreSQL database, the application demonstrates
              full-stack development capabilities including authentication, API integration, database management,
              and responsive user interface design.
            </p>
            <div className="flex justify-center">
              <span className="inline-block bg-indigo-100 dark:bg-indigo-900 px-4 py-2 rounded-full font-medium text-indigo-600 dark:text-indigo-400 text-sm">
                API Powered by ipinfo.io
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-slate-950 py-8 text-white">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="flex md:flex-row flex-col justify-between items-center">
            <div className="mb-4 md:mb-0">
              <h3 className="font-bold text-lg">JLabs IP Tracker</h3>
              <p className="text-slate-400 text-sm">Full Stack Engineer Exam Project</p>
            </div>
            <div className="flex space-x-6 text-slate-400 text-sm">
              <span>ReactJS • Laravel • PostgreSQL</span>
            </div>
          </div>
          <div className="mt-8 pt-8 border-slate-800 border-t text-slate-400 text-sm text-center">
            <p>&copy; 2025 JLabs Full Stack Exam. Built with modern web technologies.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
