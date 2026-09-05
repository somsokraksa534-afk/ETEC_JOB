import React, { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center py-12 font-['Kantumruy_Pro',sans-serif]">
          {/* ភ្ជាប់ពុម្ពអក្សរ Kantumruy Pro */}
          <link
            href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
            rel="stylesheet"
          />

          <div className="text-red-600 text-lg font-bold mb-4">
            ⚠️ មានបញ្ហាមិនប្រក្រតីបានកើតឡើង
          </div>
          <p className="text-gray-600 text-sm mb-4">
            {this.state.error?.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all"
          >
            រៀបចំទំព័រឡើងវិញ (Refresh)
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
