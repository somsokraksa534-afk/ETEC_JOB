import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { messages } from "../../services/api";
import {
  MessageSquare,
  Send,
  User,
  Search,
  Check,
  CheckCheck,
  Trash2,
  Loader2,
  Clock,
  Circle,
} from "lucide-react";
import toast from "react-hot-toast";

const ChatInterface = ({ role = "seeker" }) => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    if (activeContact) {
      fetchConversation(activeContact.id);
      const interval = setInterval(() => {
        fetchConversation(activeContact.id, true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeContact]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchContacts = async () => {
    try {
      setLoadingContacts(true);
      const response = await messages.getChatUsers();
      const data = response?.data?.data || response?.data || [];
      const contactList = Array.isArray(data) ? data : [];
      setContacts(contactList);

      if (contactList.length > 0 && !activeContact) {
        setActiveContact(contactList[0]);
      }
    } catch (err) {
      console.warn("Could not fetch chat users:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchConversation = async (contactId, isPolling = false) => {
    if (!isPolling) setLoadingConversation(true);
    try {
      const response = await messages.getConversation(contactId);
      const data = response?.data?.data || response?.data || [];
      setConversation(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Error fetching conversation:", err);
    } finally {
      if (!isPolling) setLoadingConversation(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeContact) return;

    const payload = {
      receiver_id: activeContact.id,
      message: messageText.trim(),
    };

    setSending(true);
    try {
      const response = await messages.send(payload);
      const newMsg = response?.data?.data || response?.data;
      if (newMsg) {
        setConversation((prev) => [...prev, newMsg]);
      }
      setMessageText("");
      fetchConversation(activeContact.id, true);
    } catch (err) {
      toast.error(err.response?.data?.message || "បរាជ័យក្នុងការផ្ញើសារ");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      await messages.delete(msgId);
      setConversation((prev) => prev.filter((m) => m.id !== msgId));
      toast.success("បានលុបសារដោយជោគជ័យ");
    } catch (err) {
      toast.error("បរាជ័យក្នុងការលុបសារ");
    }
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
        return role || "អ្នកប្រើប្រាស់";
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden h-[75vh] flex flex-col md:flex-row font-['Kantumruy_Pro',sans-serif]">
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      {/* Contact List Sidebar */}
      <div className="w-full md:w-80 border-r border-gray-100 flex flex-col h-full bg-gray-50/50">
        <div className="p-4 border-b border-gray-100 bg-white">
          <h2 className="text-lg font-bold text-gray-900 mb-3">សារជជែក</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ស្វែងរកការសន្ទនា..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {loadingContacts ? (
            <div className="p-6 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />{" "}
              កំពុងផ្ទុកការសន្ទនា...
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-xs font-medium">មិនទាន់មានការសន្ទនានៅឡើយទេ</p>
              <p className="text-[11px] text-gray-400 mt-1">
                {role === "seeker"
                  ? "និយោជកដែលអ្នកបានដាក់ពាក្យនឹងបង្ហាញនៅទីនេះ"
                  : "បេក្ខជនដែលបានដាក់ពាក្យនឹងបង្ហាញនៅទីនេះ"}
              </p>
            </div>
          ) : (
            filteredContacts.map((contact) => {
              const isSelected = activeContact?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors ${
                    isSelected
                      ? "bg-blue-50/80 border-l-4 border-blue-600"
                      : "hover:bg-gray-100/70"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm">
                    {contact.name?.charAt(0) || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-gray-900 text-xs truncate">
                        {contact.name}
                      </p>
                      {contact.role && (
                        <span className="text-[10px] font-bold text-gray-400">
                          {getRoleLabel(contact.role)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {contact.last_message || contact.email}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Conversation Area */}
      <div className="flex-1 flex flex-col h-full bg-white">
        {activeContact ? (
          <>
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                  {activeContact.name?.charAt(0) || "U"}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">
                    {activeContact.name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {getRoleLabel(activeContact.role)} • {activeContact.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-3 bg-gray-50/40">
              {loadingConversation ? (
                <div className="flex items-center justify-center h-full text-gray-400 text-xs gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> កំពុងផ្ទុកសារ...
                </div>
              ) : conversation.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <MessageSquare className="w-12 h-12 mb-2 text-gray-300" />
                  <p className="text-sm font-semibold text-gray-700">
                    មិនទាន់មានសារនៅឡើយទេ
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    ផ្ញើសារដើម្បីចាប់ផ្តើមការសន្ទនា!
                  </p>
                </div>
              ) : (
                conversation.map((msg) => {
                  const isMine =
                    msg.sender_id === user?.id || msg.from_user_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex group ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm relative ${
                          isMine
                            ? "bg-blue-600 text-white rounded-br-none"
                            : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                        }`}
                      >
                        <p className="whitespace-pre-line leading-relaxed">
                          {msg.message || msg.content}
                        </p>
                        <div
                          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                            isMine ? "text-blue-100" : "text-gray-400"
                          }`}
                        >
                          <span>
                            {msg.created_at
                              ? new Date(msg.created_at).toLocaleTimeString(
                                  [],
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : "អម្បាញ់មិញ"}
                          </span>
                          {isMine && (
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="opacity-0 group-hover:opacity-100 ml-1 text-red-300 hover:text-red-100 transition-opacity"
                              title="លុប"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 md:p-4 border-t border-gray-100 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="សរសេរដកស្រង់សារ..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                type="submit"
                disabled={sending || !messageText.trim()}
                className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <MessageSquare className="w-16 h-16 text-gray-300 mb-3" />
            <h3 className="font-semibold text-gray-700 text-base">
              សូមជ្រើសរើសការសន្ទនា
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              ជ្រើសរើសអ្នកប្រើប្រាស់ពីខាងឆ្វេងដើម្បីចាប់ផ្តើមជជែក
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
