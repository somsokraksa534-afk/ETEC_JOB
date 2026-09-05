import React from "react";
import ChatInterface from "../../components/common/ChatInterface";
import { MessageSquare, Sparkles } from "lucide-react";

const EmployerMessages = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6 font-['Kantumruy_Pro',sans-serif] text-slate-800">
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      {/* Modern Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -top-10 w-48 h-48 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-medium border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ប្រព័ន្ធសារផ្ទាល់</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              សារផ្ទាល់ខ្លួន (Direct Messages)
            </h1>
            <p className="text-emerald-100/80 text-sm max-w-xl">
              ជជែកកំសាន្តជាមួយបេក្ខជន
              និងកំណត់ពេលសម្ភាសន៍ការងារយ៉ាងងាយស្រួលនិងរហ័ស។
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6 text-emerald-200" />
          </div>
        </div>
      </div>

      {/* Chat Interface Container */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <ChatInterface role="employer" />
      </div>
    </div>
  );
};

export default EmployerMessages;
