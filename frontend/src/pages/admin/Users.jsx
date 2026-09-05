import React, { useState, useEffect } from "react";
import { users } from "../../services/api";
import {
  Users as UsersIcon,
  Search,
  Mail,
  Calendar,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const AdminUsers = () => {
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await users.getAll();
      const rawData = response?.data?.data;
      const data = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
          ? rawData.data
          : Array.isArray(response?.data)
            ? response.data
            : [];
      setUserList(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យអ្នកប្រើប្រាស់។ សូមព្យាយាមម្តងទៀត។");
      setUserList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await users.updateStatus(id, status);
      toast.success("បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពអ្នកប្រើប្រាស់");
      fetchUsers();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពស្ថានភាព",
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("តើអ្នកពិតជាចង់លុបអ្នកប្រើប្រាស់នេះមែនទេ?")) return;
    try {
      await users.delete(id);
      toast.success("លុបអ្នកប្រើប្រាស់បានជោគជ័យ");
      fetchUsers();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "បរាជ័យក្នុងការលុបអ្នកប្រើប្រាស់",
      );
    }
  };

  // Safe filtering
  const filteredUsers = Array.isArray(userList)
    ? userList
        .filter((user) => filterRole === "all" || user?.role === filterRole)
        .filter(
          (user) => filterStatus === "all" || user?.status === filterStatus,
        )
        .filter(
          (user) =>
            user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user?.email?.toLowerCase().includes(searchTerm.toLowerCase()),
        )
    : [];

  const roleOptions = [
    { value: "all", label: "គ្រប់តួនាទី" },
    { value: "admin", label: "អ្នកគ្រប់គ្រង (Admin)" },
    { value: "employer", label: "និយោជក (Employer)" },
    { value: "seeker", label: "អ្នកស្វែងរកការងារ (Seeker)" },
  ];

  const statusOptions = [
    { value: "all", label: "គ្រប់ស្ថានភាព" },
    { value: "active", label: "សកម្ម" },
    { value: "inactive", label: "អសកម្ម" },
    { value: "suspended", label: "ត្រូវបានផ្អាក" },
  ];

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

  if (loading) {
    return <Loading message="កំពុងផ្ទុកទិន្នន័យអ្នកប្រើប្រាស់..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchUsers} />;
  }

  return (
    <div className="font-kantrumruy">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            គ្រប់គ្រងអ្នកប្រើប្រាស់
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            អ្នកប្រើប្រាស់សរុប {Array.isArray(userList) ? userList.length : 0}{" "}
            នាក់
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-medium"
          >
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-medium"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="relative md:ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="ស្វែងរកអ្នកប្រើប្រាស់..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full md:w-64"
          />
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <UsersIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            មិនរកឃើញអ្នកប្រើប្រាស់ឡើយ
          </h3>
          <p className="text-gray-500 text-sm">
            មិនមានអ្នកប្រើប្រាស់ដែលត្រូវគ្នានឹងការស្វែងរករបស់អ្នកទេ
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">អ្នកប្រើប្រាស់</th>
                  <th className="px-6 py-3.5">តួនាទី</th>
                  <th className="px-6 py-3.5">ស្ថានភាព</th>
                  <th className="px-6 py-3.5">ថ្ងៃចូលរួម</th>
                  <th className="px-6 py-3.5 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-sm">
                          {user.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {user.name || "មិនបញ្ជាក់ឈ្មោះ"}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : user.role === "employer"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                        }`}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={user.status || "active"}
                        onChange={(e) =>
                          handleStatusChange(user.id, e.target.value)
                        }
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium focus:ring-2 focus:ring-blue-500 outline-none ${
                          user.status === "active"
                            ? "border-green-300 bg-green-50 text-green-700"
                            : user.status === "inactive"
                              ? "border-yellow-300 bg-yellow-50 text-yellow-700"
                              : "border-red-300 bg-red-50 text-red-700"
                        }`}
                      >
                        <option value="active">សកម្ម</option>
                        <option value="inactive">អសកម្ម</option>
                        <option value="suspended">ត្រូវបានផ្អាក</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString(
                              "km-KH",
                            )
                          : "ថ្មីៗនេះ"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {user.role !== "admin" && (
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="លុបអ្នកប្រើប្រាស់"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
