import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  User,
  Mail,
  Phone,
  Camera,
  Save,
  CheckCircle,
  AlertCircle,
  X,
  Loader2,
  GraduationCap,
  Briefcase,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Building,
} from "lucide-react";
import { auth, educations, experiences, skills as skillsApi } from "../../services/api";
import toast from "react-hot-toast";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState("general");

  // Basic Info State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    avatar: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [avatarPreview, setAvatarPreview] = useState(null);

  // Educations State
  const [educationList, setEducationList] = useState([]);
  const [showEduModal, setShowEduModal] = useState(false);
  const [editingEdu, setEditingEdu] = useState(null);
  const [eduFormData, setEduFormData] = useState({
    school: "",
    institution: "",
    degree: "",
    field_of_study: "",
    start_date: "",
    end_date: "",
    grade: "",
    description: "",
  });
  const [eduSubmitting, setEduSubmitting] = useState(false);

  // Experiences State
  const [experienceList, setExperienceList] = useState([]);
  const [showExpModal, setShowExpModal] = useState(false);
  const [editingExp, setEditingExp] = useState(null);
  const [expFormData, setExpFormData] = useState({
    company_name: "",
    position: "",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
  });
  const [expSubmitting, setExpSubmitting] = useState(false);

  // Skills State
  const [skillList, setSkillList] = useState([]);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState("intermediate");
  const [skillSubmitting, setSkillSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        avatar: user.avatar || "",
      });
      setAvatarPreview(user.avatar || null);
    }
    fetchProfileExtras();
  }, [user]);

  const fetchProfileExtras = async () => {
    try {
      const [eduRes, expRes, userRes] = await Promise.all([
        educations.getAll().catch(() => ({ data: { data: [] } })),
        experiences.getAll().catch(() => ({ data: { data: [] } })),
        auth.getProfile().catch(() => ({ data: {} })),
      ]);

      const eduData = eduRes?.data?.data || eduRes?.data || [];
      const expData = expRes?.data?.data || expRes?.data || [];
      setEducationList(Array.isArray(eduData) ? eduData : []);
      setExperienceList(Array.isArray(expData) ? expData : []);

      const profileData = userRes?.data || {};
      if (profileData.skills) {
        setSkillList(profileData.skills);
      }
    } catch (err) {
      console.warn("Could not load profile extras:", err);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target.result;
      setAvatarPreview(base64String);
      setFormData((prev) => ({ ...prev, avatar: base64String }));
    };
    reader.readAsDataURL(file);
  };

  const handleBasicSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      toast.error("Name is required");
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        avatar: formData.avatar,
      };

      const response = await auth.updateProfile(updateData);
      const updatedUser = response?.data || response;

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Education Handlers
  const handleSaveEducation = async (e) => {
    e.preventDefault();
    setEduSubmitting(true);
    try {
      const payload = {
        ...eduFormData,
        school: eduFormData.school || eduFormData.institution || "",
        institution: eduFormData.school || eduFormData.institution || "",
      };
      if (editingEdu) {
        await educations.update(editingEdu.id, payload);
        toast.success("Education updated successfully!");
      } else {
        await educations.create(payload);
        toast.success("Education added successfully!");
      }
      setShowEduModal(false);
      setEditingEdu(null);
      setEduFormData({
        school: "",
        institution: "",
        degree: "",
        field_of_study: "",
        start_date: "",
        end_date: "",
        grade: "",
        description: "",
      });
      fetchProfileExtras();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save education");
    } finally {
      setEduSubmitting(false);
    }
  };

  const handleDeleteEducation = async (id) => {
    if (!window.confirm("Are you sure you want to delete this education entry?"))
      return;
    try {
      await educations.delete(id);
      toast.success("Education deleted");
      fetchProfileExtras();
    } catch (err) {
      toast.error("Failed to delete education");
    }
  };

  // Experience Handlers
  const handleSaveExperience = async (e) => {
    e.preventDefault();
    setExpSubmitting(true);
    try {
      if (editingExp) {
        await experiences.update(editingExp.id, expFormData);
        toast.success("Experience updated successfully!");
      } else {
        await experiences.create(expFormData);
        toast.success("Experience added successfully!");
      }
      setShowExpModal(false);
      setEditingExp(null);
      setExpFormData({
        company_name: "",
        position: "",
        location: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: "",
      });
      fetchProfileExtras();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save experience");
    } finally {
      setExpSubmitting(false);
    }
  };

  const handleDeleteExperience = async (id) => {
    if (!window.confirm("Are you sure you want to delete this experience entry?"))
      return;
    try {
      await experiences.delete(id);
      toast.success("Experience deleted");
      fetchProfileExtras();
    } catch (err) {
      toast.error("Failed to delete experience");
    }
  };

  // Skill Handlers
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    setSkillSubmitting(true);
    try {
      await skillsApi.create({
        name: newSkillName.trim(),
        level: newSkillLevel,
      });
      toast.success("Skill added successfully!");
      setNewSkillName("");
      fetchProfileExtras();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add skill");
    } finally {
      setSkillSubmitting(false);
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await skillsApi.delete(id);
      toast.success("Skill removed");
      fetchProfileExtras();
    } catch (err) {
      toast.error("Failed to remove skill");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Seeker Profile</h1>
          <p className="text-gray-500 text-sm mt-1">
            Build a comprehensive profile for recruiters and employers
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab("general")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "general"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          General Info
        </button>
        <button
          onClick={() => setActiveTab("education")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "education"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Education ({educationList.length})
        </button>
        <button
          onClick={() => setActiveTab("experience")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "experience"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Experience ({experienceList.length})
        </button>
        <button
          onClick={() => setActiveTab("skills")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "skills"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Skills ({skillList.length})
        </button>
      </div>

      {/* GENERAL TAB */}
      {activeTab === "general" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn">
          {/* Avatar Section */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden shadow-md">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.name?.charAt(0) || "U"
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
                <Camera className="w-4 h-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </label>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              JPG, PNG or GIF. Max size 2MB
            </p>
          </div>

          <form onSubmit={handleBasicSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed text-sm"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Email cannot be edited</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Phone className="h-5 w-5" />
                </div>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                  placeholder="+1 (234) 567-890"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save General Info
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* EDUCATION TAB */}
      {activeTab === "education" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Education History</h2>
            <button
              onClick={() => {
                setEditingEdu(null);
                setEduFormData({
                  school: "",
                  institution: "",
                  degree: "",
                  field_of_study: "",
                  start_date: "",
                  end_date: "",
                  grade: "",
                  description: "",
                });
                setShowEduModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Education
            </button>
          </div>

          {educationList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <GraduationCap className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p className="font-semibold text-gray-700">No education entries yet</p>
              <p className="text-sm text-gray-400 mt-1">Add your degree, university, and academic qualifications.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {educationList.map((edu) => (
                <div
                  key={edu.id}
                  className="p-5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-blue-100 text-blue-700">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{edu.school || edu.institution}</h3>
                      <p className="text-sm text-gray-600 font-medium">
                        {edu.degree} {edu.field_of_study ? `in ${edu.field_of_study}` : ""}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {edu.start_date || "Start"} — {edu.end_date || "Present"}
                        {edu.grade ? ` • Grade: ${edu.grade}` : ""}
                      </p>
                      {edu.description && (
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingEdu(edu);
                        setEduFormData({
                          school: edu.school || edu.institution || "",
                          institution: edu.institution || edu.school || "",
                          degree: edu.degree || "",
                          field_of_study: edu.field_of_study || "",
                          start_date: edu.start_date || "",
                          end_date: edu.end_date || "",
                          grade: edu.grade || "",
                          description: edu.description || "",
                        });
                        setShowEduModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteEducation(edu.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EXPERIENCE TAB */}
      {activeTab === "experience" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Work Experience</h2>
            <button
              onClick={() => {
                setEditingExp(null);
                setExpFormData({
                  company_name: "",
                  position: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                  is_current: false,
                  description: "",
                });
                setShowExpModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Experience
            </button>
          </div>

          {experienceList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p className="font-semibold text-gray-700">No work experience yet</p>
              <p className="text-sm text-gray-400 mt-1">Add your previous job roles, internships, and companies.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {experienceList.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{exp.position}</h3>
                      <p className="text-sm text-gray-600 font-medium">
                        {exp.company_name} {exp.location ? `• ${exp.location}` : ""}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {exp.start_date || "Start"} — {exp.is_current ? "Present" : (exp.end_date || "End")}
                      </p>
                      {exp.description && (
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingExp(exp);
                        setExpFormData({
                          company_name: exp.company_name || "",
                          position: exp.position || "",
                          location: exp.location || "",
                          start_date: exp.start_date || "",
                          end_date: exp.end_date || "",
                          is_current: exp.is_current || false,
                          description: exp.description || "",
                        });
                        setShowExpModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteExperience(exp.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SKILLS TAB */}
      {activeTab === "skills" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Skills & Proficiencies</h2>

          <form onSubmit={handleAddSkill} className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g. JavaScript, React, Project Management"
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              required
            />
            <select
              value={newSkillLevel}
              onChange={(e) => setNewSkillLevel(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
            <button
              type="submit"
              disabled={skillSubmitting}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Skill
            </button>
          </form>

          {skillList.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Sparkles className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="font-medium text-gray-700">No skills added yet</p>
              <p className="text-xs text-gray-400 mt-1">Add keywords to match with relevant job positions.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {skillList.map((skill) => (
                <span
                  key={skill.id}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 text-blue-800 text-sm font-medium"
                >
                  <span>{skill.name}</span>
                  {skill.pivot?.level && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-200/60 text-blue-900 capitalize">
                      {skill.pivot.level}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(skill.id)}
                    className="text-blue-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EDUCATION MODAL */}
      {showEduModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 animate-scaleUp">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {editingEdu ? "Edit Education" : "Add Education"}
              </h3>
              <button
                onClick={() => setShowEduModal(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEducation} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Institution / School <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={eduFormData.school || eduFormData.institution || ""}
                  onChange={(e) => setEduFormData({ ...eduFormData, school: e.target.value, institution: e.target.value })}
                  placeholder="e.g. Harvard University, ETEC Center"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Degree <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={eduFormData.degree}
                    onChange={(e) => setEduFormData({ ...eduFormData, degree: e.target.value })}
                    placeholder="e.g. Bachelor's, Diploma"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Field of Study</label>
                  <input
                    type="text"
                    value={eduFormData.field_of_study}
                    onChange={(e) => setEduFormData({ ...eduFormData, field_of_study: e.target.value })}
                    placeholder="e.g. Computer Science"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={eduFormData.start_date}
                    onChange={(e) => setEduFormData({ ...eduFormData, start_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={eduFormData.end_date}
                    onChange={(e) => setEduFormData({ ...eduFormData, end_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={eduFormData.description}
                  onChange={(e) => setEduFormData({ ...eduFormData, description: e.target.value })}
                  placeholder="Key accomplishments or coursework..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEduModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={eduSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  {eduSubmitting ? "Saving..." : "Save Education"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXPERIENCE MODAL */}
      {showExpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 animate-scaleUp">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {editingExp ? "Edit Experience" : "Add Experience"}
              </h3>
              <button
                onClick={() => setShowExpModal(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExperience} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-gray-700 mb-1">Position / Job Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={expFormData.position}
                  onChange={(e) => setExpFormData({ ...expFormData, position: e.target.value })}
                  placeholder="e.g. Frontend Developer"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Company Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={expFormData.company_name}
                    onChange={(e) => setExpFormData({ ...expFormData, company_name: e.target.value })}
                    placeholder="e.g. Google, Tech Startup"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={expFormData.location}
                    onChange={(e) => setExpFormData({ ...expFormData, location: e.target.value })}
                    placeholder="City, Country"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={expFormData.start_date}
                    onChange={(e) => setExpFormData({ ...expFormData, start_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={expFormData.end_date}
                    disabled={expFormData.is_current}
                    onChange={(e) => setExpFormData({ ...expFormData, end_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_current"
                  checked={expFormData.is_current}
                  onChange={(e) => setExpFormData({ ...expFormData, is_current: e.target.checked })}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <label htmlFor="is_current" className="text-gray-700 text-sm">
                  I currently work in this role
                </label>
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={expFormData.description}
                  onChange={(e) => setExpFormData({ ...expFormData, description: e.target.value })}
                  placeholder="Summarize your main responsibilities and achievements..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExpModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={expSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  {expSubmitting ? "Saving..." : "Save Experience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
