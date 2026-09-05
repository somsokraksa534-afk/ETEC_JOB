import React, { useState, useEffect, useRef } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { notifications as notificationsApi } from "../services/api";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  ChevronDown,
  Home,
  BarChart3,
  FileText,
  MessageSquare,
  Star,
  Flag,
  Sparkles,
  Moon,
  Sun,
  Shield,
  CheckCheck,
} from "lucide-react";

const AdminLayout = ({ role = "admin" }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationList, setNotificationList] = useState([]);
  const [isDark, setIsDark] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    fetchNotificationData();
    const interval = setInterval(fetchNotificationData, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotificationData = async () => {
    try {
      const [countRes, unreadRes] = await Promise.all([
        notificationsApi
          .getUnreadCount()
          .catch(() => ({ data: { data: { count: 0 } } })),
        notificationsApi.getUnread().catch(() => ({ data: { data: [] } })),
      ]);
      const count = countRes?.data?.data?.count ?? countRes?.data?.count ?? 0;
      const list = unreadRes?.data?.data || unreadRes?.data || [];
      setUnreadCount(Number(count) || 0);
      setNotificationList(Array.isArray(list) ? list : []);
    } catch (e) {}
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotificationList((prev) => prev.filter((n) => n.id !== id));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotificationList([]);
      setUnreadCount(0);
    } catch (e) {}
  };

  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const getNavItems = () => {
    if (role === "admin") {
      return [
        {
          name: "ផ្ទាំងគ្រប់គ្រង",
          icon: LayoutDashboard,
          path: "/admin",
          description: "ទិន្នន័យទូទៅ និងស្ថិតិ",
        },
        {
          name: "ការងារ",
          icon: Briefcase,
          path: "/admin/jobs",
          description: "គ្រប់គ្រងការផ្សាយពាណិជ្ជកម្ម",
        },
        {
          name: "អ្នកប្រើប្រាស់",
          icon: Users,
          path: "/admin/users",
          description: "គ្រប់គ្រងគណនីអ្នកប្រើប្រាស់",
        },
        {
          name: "ក្រុមហ៊ុន",
          icon: Building2,
          path: "/admin/companies",
          description: "គ្រប់គ្រងក្រុមហ៊ុនទាំងអស់",
        },
        {
          name: "របាយការណ៍",
          icon: Flag,
          path: "/admin/reports",
          description: "មើលរបាយការណ៍ផ្សេងៗ",
        },
        {
          name: "ការកំណត់",
          icon: Settings,
          path: "/admin/settings",
          description: "ការកំណត់ប្រព័ន្ធ",
        },
      ];
    }

    if (role === "employer") {
      return [
        {
          name: "ផ្ទាំងគ្រប់គ្រង",
          icon: LayoutDashboard,
          path: "/employer",
          description: "ទិន្នន័យទូទៅ និងស្ថិតិ",
        },
        {
          name: "ព័ត៌មានក្រុមហ៊ុន",
          icon: Building2,
          path: "/employer/company",
          description: "ប្រវត្តិរូបក្រុមហ៊ុន",
        },
        {
          name: "ប្រកាសការងារ",
          icon: FileText,
          path: "/employer/post-job",
          description: "បង្កើតការប្រកាសការងារថ្មី",
        },
        {
          name: "ការងាររបស់ខ្ញុំ",
          icon: Briefcase,
          path: "/employer/jobs",
          description: "គ្រប់គ្រងការងារដែលបានប្រកាស",
        },
        {
          name: "ពាក្យសុំធ្វើការ",
          icon: Users,
          path: "/employer/applications",
          description: "មើលបេក្ខជនដែលបានដាក់ពាក្យ",
        },
        {
          name: "សារ",
          icon: MessageSquare,
          path: "/employer/messages",
          description: "ជជែកជាមួយបេក្ខជន",
        },
        {
          name: "ការវាយតម្លៃ",
          icon: Star,
          path: "/employer/reviews",
          description: "ការវាយតម្លៃក្រុមហ៊ុន",
        },
        {
          name: "ការកំណត់",
          icon: Settings,
          path: "/employer/settings",
          description: "ការកំណត់គណនី",
        },
      ];
    }

    // Seeker
    return [
      {
        name: "ផ្ទាំងគ្រប់គ្រង",
        icon: LayoutDashboard,
        path: "/seeker",
        description: "ទិន្នន័យទូទៅ និងស្ថិតិ",
      },
      {
        name: "ប្រវត្តិរូបសង្ខេប",
        icon: User,
        path: "/seeker/profile",
        description: "ព័ត៌មានផ្ទាល់ខ្លួន",
      },
      {
        name: "ប្រវត្តិការងារ (CV)",
        icon: FileText,
        path: "/seeker/resume",
        description: "គ្រប់គ្រងប្រវត្តិរូបសង្ខេប",
      },
      {
        name: "ការងារដែលបានដាក់",
        icon: Briefcase,
        path: "/seeker/applications",
        description: "ពាក្យសុំធ្វើការរបស់អ្នក",
      },
      {
        name: "ការងារដែលបានរក្សាទុក",
        icon: Star,
        path: "/seeker/saved-jobs",
        description: "ការងារដែលបានចំណាំ",
      },
      {
        name: "សារ",
        icon: MessageSquare,
        path: "/seeker/messages",
        description: "ជជែកជាមួយនិយោជក",
      },
      {
        name: "ការកំណត់",
        icon: Settings,
        path: "/seeker/settings",
        description: "ការកំណត់គណនី",
      },
    ];
  };

  const navItems = getNavItems();

  const isActive = (path) => {
    if (path === "/admin" && location.pathname === "/admin") return true;
    if (path === "/employer" && location.pathname === "/employer") return true;
    if (path === "/seeker" && location.pathname === "/seeker") return true;
    return (
      location.pathname.startsWith(path) &&
      path !== "/admin" &&
      path !== "/employer" &&
      path !== "/seeker"
    );
  };

  const getRoleColor = () => {
    const colors = {
      admin: "from-blue-600 to-indigo-600",
      employer: "from-emerald-600 to-teal-600",
      seeker: "from-purple-600 to-pink-600",
    };
    return colors[role] || "from-blue-600 to-indigo-600";
  };

  const getRoleLabel = () => {
    const labels = {
      admin: "អ្នកគ្រប់គ្រងប្រព័ន្ធ",
      employer: "និយោជក",
      seeker: "អ្នកស្វែងរកការងារ",
    };
    return labels[role] || "អ្នកប្រើប្រាស់";
  };

  const getRoleIcon = () => {
    const icons = {
      admin: <Shield className="w-4 h-4" />,
      employer: <Building2 className="w-4 h-4" />,
      seeker: <User className="w-4 h-4" />,
    };
    return icons[role] || <User className="w-4 h-4" />;
  };

  return (
    <div
      className={`min-h-screen font-['Kantumruy_Pro',sans-serif] ${isDark ? "dark bg-gray-900" : "bg-gray-50/80"}`}
    >
      {/* ភ្ជាប់ពុម្ពអក្សរ Kantumruy Pro */}
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      {/* Top Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 ${isDark ? "bg-gray-800 border-gray-700" : "bg-white/80 backdrop-blur-lg border-b border-gray-100"}`}
      >
        <div className="flex items-center justify-between h-16 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="បើក/បិទ ម៉ឺនុយ"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link to="/" className="flex items-center gap-2 group">
              <div
                className={`w-8 h-8 rounded-xl bg-gradient-to-br ${getRoleColor()} flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-110 transition-transform`}
              >
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span
                className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"} hidden sm:block`}
              >
                ETEC CENTER
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              className={`p-2 rounded-xl transition-colors ${isDark ? "hover:bg-gray-700 text-yellow-400" : "hover:bg-gray-100 text-gray-600"}`}
            >
              {isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className={`p-2 rounded-xl transition-colors relative ${
                  isDark
                    ? "hover:bg-gray-700 text-gray-300"
                    : "hover:bg-gray-100 text-gray-600"
                }`}
                aria-label="ការជម្រុញដំណឹង"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div
                  className={`absolute right-0 mt-2 w-80 rounded-2xl shadow-xl border overflow-hidden animate-fadeIn z-50 ${
                    isDark
                      ? "bg-gray-800 border-gray-700"
                      : "bg-white border-gray-100"
                  }`}
                >
                  <div
                    className={`p-3.5 border-b flex items-center justify-between ${
                      isDark
                        ? "border-gray-700 text-white"
                        : "border-gray-100 text-gray-900"
                    }`}
                  >
                    <span className="font-bold text-sm">ការជម្រុញដំណឹង</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> អានទាំងអស់
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
                    {notificationList.length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-xs">
                        <Bell className="w-8 h-8 mx-auto mb-1 text-gray-400" />
                        គ្មានការជម្រុញដំណឹងថ្មីទេ
                      </div>
                    ) : (
                      notificationList.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleMarkAsRead(item.id)}
                          className={`p-3 cursor-pointer transition-colors ${
                            isDark ? "hover:bg-gray-700/60" : "hover:bg-gray-50"
                          }`}
                        >
                          <p
                            className={`text-xs font-semibold ${
                              isDark ? "text-gray-200" : "text-gray-900"
                            }`}
                          >
                            {item.title || item.data?.title || "ការជម្រុញដំណឹង"}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2">
                            {item.message || item.data?.message || item.body}
                          </p>
                          <span className="text-[10px] text-gray-500 mt-1 block">
                            {item.created_at
                              ? new Date(item.created_at).toLocaleTimeString(
                                  [],
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : "ថ្មីៗ"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${getRoleColor()} flex items-center justify-center text-white font-semibold text-sm shadow-md`}
                >
                  {user?.name?.charAt(0) || "U"}
                </div>
                <div className="hidden sm:block text-left">
                  <p
                    className={`text-sm font-medium ${isDark ? "text-white" : "text-gray-900"}`}
                  >
                    {user?.name}
                  </p>
                  <p
                    className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"} flex items-center gap-1`}
                  >
                    {getRoleIcon()}
                    {getRoleLabel()}
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 ${isDark ? "text-gray-400" : "text-gray-400"} transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isDropdownOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-xl border ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"} overflow-hidden animate-fadeIn`}
                >
                  <div
                    className={`px-4 py-3 border-b ${isDark ? "border-gray-700" : "border-gray-100"}`}
                  >
                    <p
                      className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}
                    >
                      {user?.name}
                    </p>
                    <p
                      className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}
                    >
                      {user?.email}
                    </p>
                    <span
                      className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 ${isDark ? "bg-blue-900/30 text-blue-400" : ""}`}
                    >
                      {getRoleLabel()}
                    </span>
                  </div>
                  <Link
                    to="/"
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isDark ? "text-gray-300 hover:bg-gray-700" : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"}`}
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    <Home className="w-4 h-4" />
                    ទៅកាន់ទំព័រដើម
                  </Link>
                  <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full border-t ${isDark ? "border-gray-700 hover:bg-gray-700" : "border-gray-100"}`}
                  >
                    <LogOut className="w-4 h-4" />
                    ចាកចេញ
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-72 transform transition-transform duration-300 z-30 overflow-y-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${isDark ? "bg-gray-800 border-r border-gray-700" : "bg-white/80 backdrop-blur-lg border-r border-gray-100"}`}
      >
        <div className="p-4">
          {/* User Info */}
          <div
            className={`flex items-center gap-3 p-3 rounded-xl ${isDark ? "bg-gray-700" : "bg-gradient-to-br from-blue-50 to-indigo-50"} mb-4`}
          >
            <div
              className={`w-10 h-10 rounded-full bg-gradient-to-br ${getRoleColor()} flex items-center justify-center text-white font-semibold shadow-md`}
            >
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"} truncate`}
              >
                {user?.name}
              </p>
              <p
                className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"} flex items-center gap-1`}
              >
                {getRoleIcon()}
                {getRoleLabel()}
              </p>
            </div>
            <Sparkles
              className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-500"}`}
            />
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
                  isActive(item.path)
                    ? isDark
                      ? "bg-blue-900/30 text-blue-400 shadow-sm"
                      : "bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 shadow-sm"
                    : isDark
                      ? "text-gray-300 hover:bg-gray-700 hover:text-white"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <div
                  className={`p-1.5 rounded-lg ${isActive(item.path) ? (isDark ? "bg-blue-800/50" : "bg-blue-100") : isDark ? "bg-gray-700" : "bg-gray-100"} transition-colors`}
                >
                  <item.icon
                    className={`w-4 h-4 ${isActive(item.path) ? (isDark ? "text-blue-400" : "text-blue-600") : isDark ? "text-gray-400" : "text-gray-500"}`}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p
                    className={`text-xs ${isDark ? "text-gray-500" : "text-gray-400"}`}
                  >
                    {item.description}
                  </p>
                </div>
                {isActive(item.path) && (
                  <div
                    className={`w-1.5 h-8 rounded-full bg-gradient-to-b ${getRoleColor()}`}
                  ></div>
                )}
              </Link>
            ))}
          </nav>

          {/* Bottom Links */}
          <div
            className={`mt-4 pt-4 border-t ${isDark ? "border-gray-700" : "border-gray-100"}`}
          >
            <Link
              to="/"
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors ${isDark ? "text-gray-400 hover:bg-gray-700 hover:text-white" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Home className="w-4 h-4" />
              ត្រឡប់ទៅទំព័រដើម
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`lg:pl-72 pt-16 transition-all duration-300 ${sidebarOpen ? "pl-72" : ""}`}
      >
        <div className={`p-4 sm:p-6 ${isDark ? "text-white" : ""}`}>
          <Outlet />
        </div>
      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .dark {
          background-color: #111827;
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
