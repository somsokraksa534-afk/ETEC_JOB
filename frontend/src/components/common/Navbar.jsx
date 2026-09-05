import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { notifications as notificationsApi } from "../../services/api";
import {
  Menu,
  X,
  Briefcase,
  Building2,
  User,
  LogOut,
  Home,
  ChevronDown,
  UserCircle,
  Bell,
  CheckCheck,
  Info,
  PhoneCall,
  Sparkles,
} from "lucide-react";

const NotificationMenu = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationList, setNotificationList] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    fetchNotificationData();
    const interval = setInterval(fetchNotificationData, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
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
    } catch (e) {
      console.warn("Notifications load error:", e);
    }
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

  return (
    <div className="relative font-['Kantumruy_Pro',sans-serif]" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-slate-600 relative flex items-center justify-center shadow-sm hover:shadow transition-all"
        aria-label="ការជម្រុញព័ត៌មាន"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-md animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-2xl rounded-2xl p-2 z-50 shadow-2xl border border-slate-100 animate-fadeIn">
          <div className="p-3 border-b border-slate-100 flex items-center justify-between">
            <span className="font-bold text-slate-900 text-sm">ការជូនដំណឹង</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" /> អានទាំងអស់
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 p-1">
            {notificationList.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                គ្មានការជូនដំណឹងថ្មីទេ
              </div>
            ) : (
              notificationList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleMarkAsRead(item.id)}
                  className="p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <p className="text-xs font-semibold text-slate-900">
                    {item.title || item.data?.title || "ការជូនដំណឹង"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                    {item.message || item.data?.message || item.body}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "ថ្មីៗ"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setIsDropdownOpen(false);
  };

  const getDashboardLink = () => {
    if (user?.role === "admin") return "/admin";
    if (user?.role === "employer") return "/employer";
    if (user?.role === "seeker") return "/seeker";
    return "/";
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "admin":
        return "អ្នកគ្រប់គ្រង";
      case "employer":
        return "និយោជក";
      case "seeker":
        return "អ្នកស្វែងរកការងារ";
      default:
        return role;
    }
  };

  const navLinks = [
    { name: "ស្វែងរកការងារ", path: "/jobs", icon: Briefcase },
    { name: "ក្រុមហ៊ុន", path: "/companies", icon: Building2 },
    { name: "អំពីយើង", path: "/about", icon: Info },
    { name: "ទំនាក់ទំនង", path: "/contact", icon: PhoneCall },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-['Kantumruy_Pro',sans-serif] ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)]"
          : "bg-white/80 backdrop-blur-md border-b border-slate-200/60"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 flex items-center justify-center group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/35 transition-all">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
              ETEC <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">JOB</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100/80 border border-slate-200/60">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    isActive(link.path)
                      ? "bg-white text-blue-600 shadow-sm font-bold"
                      : "text-slate-600 hover:text-blue-600 hover:bg-white/50"
                  }`}
                >
                  {link.icon && <link.icon className="w-4 h-4" />}
                  {link.name}
                </Link>
              ))}
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 ml-4">
                <NotificationMenu />

                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 shadow-sm text-slate-700 font-semibold text-sm transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                      {user?.name?.charAt(0) || "U"}
                    </div>
                    <span className="truncate max-w-[120px] text-slate-900">{user?.name}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-2xl rounded-2xl p-2 z-50 shadow-2xl border border-slate-100 animate-fadeIn">
                      <div className="px-3.5 py-3 border-b border-slate-100">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        <span className="inline-block mt-2 text-[11px] px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                          {getRoleLabel(user?.role)}
                        </span>
                      </div>
                      <Link
                        to={getDashboardLink()}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors mt-1"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <Home className="w-4 h-4 text-blue-600" />
                        ផ្ទាំងគ្រប់គ្រង (Dashboard)
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors w-full border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        ចាកចេញ
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-4">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-all"
                >
                  ចូលប្រើ
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-5 py-2.5 text-sm font-bold text-white transition-all"
                >
                  ចុះឈ្មោះ
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden w-10 h-10 rounded-xl bg-white border border-slate-200/80 text-slate-700 flex items-center justify-center shadow-sm"
            aria-label="បើក/បិទ ម៉ឺនុយ"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 animate-fadeIn">
            <div className="flex flex-col space-y-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all flex items-center gap-3 ${
                    isActive(link.path)
                      ? "bg-blue-50 text-blue-600 font-bold border border-blue-200/60"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.icon && <link.icon className="w-4 h-4" />}
                  {link.name}
                </Link>
              ))}

              {isAuthenticated ? (
                <div className="pt-3 border-t border-slate-100 mt-2 space-y-2">
                  <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm">
                      {user?.name?.charAt(0) || "U"}
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                  </div>
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-blue-600 bg-blue-50 border border-blue-100"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Home className="w-4 h-4" />
                    ផ្ទាំងគ្រប់គ្រង (Dashboard)
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-rose-600 bg-rose-50 border border-rose-100 w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    ចាកចេញ
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 mt-2">
                  <Link
                    to="/login"
                    className="py-2.5 text-center text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-xl shadow-sm"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ចូលប្រើ
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary py-2.5 text-center text-sm font-bold text-white"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    ចុះឈ្មោះ
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
