import React from "react";

const Loading = ({ message = "កំពុងផ្ទុក...", fullScreen = true }) => {
  const containerClass = fullScreen
    ? "min-h-[60vh] flex items-center justify-center font-['Kantumruy_Pro',sans-serif]"
    : "flex items-center justify-center py-12 font-['Kantumruy_Pro',sans-serif]";

  return (
    <div className={containerClass}>
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-lg animate-pulse"></div>
          <div className="w-12 h-12 rounded-full border-3 border-slate-200 border-t-blue-600 animate-spin"></div>
        </div>
        <p className="text-slate-600 text-sm font-semibold tracking-wide">{message}</p>
      </div>
    </div>
  );
};

export default Loading;
