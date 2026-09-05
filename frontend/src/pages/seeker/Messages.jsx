import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { messages } from "../../services/api";
import {
  MessageSquare,
  Search,
  Send,
  User,
  Building2,
  Clock,
  CheckCheck,
  Check,
  Loader2,
  Sparkles,
  ArrowLeft,
  Briefcase,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";

const SeekerMessages = () => {
  const { user } = useAuth();
  const [chatUsers, setChatUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChatUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchConversation(selectedUser.id);
    }
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChatUsers = async () => {
    try {
      setLoading(true);
      const response = await messages.getChatUsers();
      setChatUsers(response.data.data || []);
    } catch (error) {
      console.error("Error fetching chat users:", error);
      toast.error("មិនអាចទាញយកបញ្ជីការសន្ទនាបានទេ");
    } finally {
      setLoading(false);
    }
  };

  const fetchConversation = async (userId) => {
    try {
      const response = await messages.getConversation(userId);
      setConversation(response.data.data || []);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      toast.error("មិនអាចទាញយកសារសន្ទនាបានទេ");
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const messageContent = newMessage.trim();
    setSending(true);

    try {
      const response = await messages.send({
        receiver_id: selectedUser.id,
        message: messageContent,
      });

      if (response.data.success) {
        setConversation((prev) => [...prev, response.data.data]);
        setNewMessage("");

        // Update active user in list
        const updatedUsers = chatUsers.map((u) => {
          if (u.id === selectedUser.id) {
            return {
              ...u,
              last_message: messageContent,
              last_message_time: new Date().toISOString(),
            };
          }
          return u;
        });
        setChatUsers(updatedUsers);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "ការផ្ញើសារបរាជ័យ សូមព្យាយាមម្តងទៀត",
      );
    } finally {
      setSending(false);
    }
  };

  const getTimeAgo = (date) => {
    if (!date) return "";
    const now = new Date();
    const diff = Math.floor((now - new Date(date)) / 1000 / 60);
    if (diff < 1) return "ទើបតែឥឡូវ";
    if (diff < 60) return `${diff} នាទីមុន`;
    if (diff < 1440) return `${Math.floor(diff / 60)} ម៉ោងមុន`;
    return `${Math.floor(diff / 1440)} ថ្ងៃមុន`;
  };

  const filteredUsers = chatUsers.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return <Loading message="កំពុងទាញយកការសន្ទនា..." />;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            សារសន្ទនាផ្ទាល់
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
              <Sparkles className="w-3 h-3" />
              ផ្សារភ្ជាប់ផ្ទាល់
            </span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ទាក់ទង និងពិភាក្សាការងារផ្ទាល់ជាមួយក្រុមហ៊ុន និងអ្នកជ្រើសរើសបុគ្គលិក
          </p>
        </div>
      </div>

      {/* Main Chat Box */}
      {chatUsers.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            មិនទាន់មានការសន្ទនានៅឡើយទេ
          </h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto mt-2">
            នៅពេលអ្នកដាក់ពាក្យសុំការងារ ក្រុមហ៊ុននឹងអាចផ្ញើសារមកកាន់អ្នកនៅទីនេះ។
          </p>
          <button
            onClick={() => (window.location.href = "/jobs")}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            <Briefcase className="w-4 h-4" />
            ស្វែងរកការងារ
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-210px)] min-h-[550px]">
          {/* Chat List Column */}
          <div
            className={`md:col-span-5 lg:col-span-4 border-r border-slate-100 flex flex-col bg-slate-50/50 ${
              selectedUser ? "hidden md:flex" : "flex"
            }`}
          >
            {/* Search input */}
            <div className="p-4 bg-white border-b border-slate-100">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="ស្វែងរកការសន្ទនា..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100/80">
              {filteredUsers.map((chatUser) => {
                const isSelected = selectedUser?.id === chatUser.id;
                return (
                  <button
                    key={chatUser.id}
                    onClick={() => setSelectedUser(chatUser)}
                    className={`w-full text-left p-4 flex items-center gap-3.5 transition-all ${
                      isSelected
                        ? "bg-blue-50/80 border-l-4 border-blue-600"
                        : "hover:bg-slate-100/60"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center overflow-hidden shadow-sm">
                        {chatUser.avatar ? (
                          <img
                            src={chatUser.avatar}
                            alt={chatUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          chatUser.name?.charAt(0).toUpperCase() || "U"
                        )}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <p
                          className={`text-sm truncate ${
                            isSelected
                              ? "font-bold text-blue-900"
                              : "font-semibold text-slate-900"
                          }`}
                        >
                          {chatUser.name}
                        </p>
                        {chatUser.last_message_time && (
                          <span className="text-[11px] text-slate-400 shrink-0 font-medium">
                            {getTimeAgo(chatUser.last_message_time)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate font-medium">
                        {chatUser.last_message || "មិនទាន់មានសារនៅឡើយទេ"}
                      </p>
                    </div>

                    {chatUser.unread_count > 0 && (
                      <span className="shrink-0 px-2 py-0.5 text-xs font-bold bg-blue-600 text-white rounded-full shadow-sm shadow-blue-500/30">
                        {chatUser.unread_count}
                      </span>
                    )}
                  </button>
                );
              })}

              {filteredUsers.length === 0 && (
                <div className="text-center py-12 px-4 text-slate-400">
                  <p className="text-sm font-medium">
                    មិនមានការសន្ទនាត្រូវគ្នាទេ
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Active Conversation Pane */}
          <div
            className={`md:col-span-7 lg:col-span-8 flex flex-col bg-white ${
              !selectedUser ? "hidden md:flex" : "flex"
            }`}
          >
            {selectedUser ? (
              <>
                {/* Active Chat Header */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
                      aria-label="Back"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                      {selectedUser.avatar ? (
                        <img
                          src={selectedUser.avatar}
                          alt={selectedUser.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        selectedUser.name?.charAt(0).toUpperCase() || "U"
                      )}
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 leading-tight">
                        {selectedUser.name}
                      </h2>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        {selectedUser.role === "employer"
                          ? "តំណាងក្រុមហ៊ុន (Employer)"
                          : "សកម្ម"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30">
                  {conversation.length === 0 ? (
                    <div className="text-center py-16 text-slate-400">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3 text-slate-400">
                        <MessageSquare className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-700">
                        មិនទាន់មានសារនៅឡើយទេ
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        សរសេរសារខាងក្រោមដើម្បីចាប់ផ្តើមការសន្ទនា
                      </p>
                    </div>
                  ) : (
                    conversation.map((msg) => {
                      const isMe = msg.sender_id === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${
                              isMe
                                ? "bg-blue-600 text-white rounded-br-none"
                                : "bg-white text-slate-800 border border-slate-100 rounded-bl-none"
                            }`}
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words font-medium">
                              {msg.message}
                            </p>
                            <div
                              className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 font-semibold ${
                                isMe ? "text-blue-200" : "text-slate-400"
                              }`}
                            >
                              <span>{getTimeAgo(msg.created_at)}</span>
                              {isMe &&
                                (msg.read_at ? (
                                  <CheckCheck className="w-3.5 h-3.5" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Form */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3.5 sm:p-4 bg-white border-t border-slate-100"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="សរសេរសាររបស់អ្នកនៅទីនេះ..."
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <button
                      type="submit"
                      disabled={sending || !newMessage.trim()}
                      className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                      aria-label="Send Message"
                    >
                      {sending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Send className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/20">
                <div className="w-16 h-16 bg-blue-50 rounded-3xl border border-blue-100 flex items-center justify-center text-blue-600 mb-4 shadow-sm">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  សូមជ្រើសរើសការសន្ទនាមួយ
                </h3>
                <p className="text-sm text-slate-500 max-w-xs mt-1 font-medium">
                  ជ្រើសរើសអ្នកប្រើប្រាស់ពីខាងឆ្វេងដើម្បីចាប់ផ្តើមការសន្ទនា
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerMessages;
