import React from "react";
import { Package, Plus } from "lucide-react";

const EmptyState = ({
  title = "មិនមានទិន្នន័យទេ",
  description = "មិនទាន់មានទិន្នន័យសម្រាប់បង្ហាញនៅពេលនេះទេ។",
  icon: Icon = Package,
  actionText,
  onAction,
}) => {
  return (
    <div className="text-center py-16 font-['Kantumruy_Pro',sans-serif]">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-4 text-blue-600 shadow-sm">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 max-w-sm mx-auto text-sm">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
