import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { jobs, categories, jobTypes, skills } from "../../services/api";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  Users,
  FileText,
  Send,
  X,
  Plus,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";

const EmployerPostJob = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [jobTypeList, setJobTypeList] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    responsibilities: "",
    category_id: "",
    job_type_id: "",
    salary_min: "",
    salary_max: "",
    salary_type: "monthly",
    location: "",
    deadline: "",
    vacancies: 1,
    status: "published",
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [categoriesRes, jobTypesRes, skillsRes] = await Promise.all([
        categories.getAll(),
        jobTypes.getAll(),
        skills.getAll(),
      ]);

      setCategoryList(categoriesRes?.data?.data || categoriesRes?.data || []);
      setJobTypeList(jobTypesRes?.data?.data || jobTypesRes?.data || []);
      setSkillsList(skillsRes?.data?.data || skillsRes?.data || []);

      if (isEditMode) {
        const jobRes = await jobs.getEmployerJob(id);
        const job = jobRes?.data?.data;

        if (job) {
          setFormData({
            title: job.title || "",
            description: job.description || "",
            requirements: job.requirements || "",
            responsibilities: job.responsibilities || "",
            category_id: job.category_id || "",
            job_type_id: job.job_type_id || "",
            salary_min: job.salary_min || "",
            salary_max: job.salary_max || "",
            salary_type: job.salary_type || "monthly",
            location: job.location || "",
            deadline: job.deadline || "",
            vacancies: job.vacancies || 1,
            status: job.status || "published",
          });

          if (job.skills && Array.isArray(job.skills)) {
            const skillIds = job.skills.map((s) => s.id);
            setSelectedSkills(skillIds);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      toast.error("ទាញយកទិន្នន័យមិនបានសម្រេច");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title || formData.title.trim() === "") {
      newErrors.title = "សូមបញ្ចូលចំណងជើងការងារ";
    }

    if (!formData.description || formData.description.trim() === "") {
      newErrors.description = "សូមបញ្ចូលការពណ៌នាពីការងារ";
    }

    if (!formData.category_id) {
      newErrors.category_id = "សូមជ្រើសរើសប្រភេទការងារ";
    }

    if (!formData.location || formData.location.trim() === "") {
      newErrors.location = "សូមបញ្ចូលទីតាំងការងារ";
    }

    if (!formData.deadline) {
      newErrors.deadline = "សូមកំណត់កាលបរិច្ឆេទកំណត់";
    }

    if (
      formData.salary_min &&
      formData.salary_max &&
      parseFloat(formData.salary_min) > parseFloat(formData.salary_max)
    ) {
      newErrors.salary = "ប្រាក់ខែអប្បបរមា មិនអាចធំជាងប្រាក់ខែអតិបរមាទេ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("សូមកែសម្រួលកំហុសមុនពេលដាក់ស្នើ");
      return;
    }

    setSubmitting(true);
    try {
      const jobData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        requirements: formData.requirements?.trim() || null,
        responsibilities: formData.responsibilities?.trim() || null,
        category_id: parseInt(formData.category_id),
        job_type_id: formData.job_type_id
          ? parseInt(formData.job_type_id)
          : null,
        salary_min: formData.salary_min
          ? parseFloat(formData.salary_min)
          : null,
        salary_max: formData.salary_max
          ? parseFloat(formData.salary_max)
          : null,
        salary_type: formData.salary_type || "monthly",
        location: formData.location.trim(),
        deadline: formData.deadline,
        vacancies: parseInt(formData.vacancies) || 1,
        status: formData.status || "published",
        skills: selectedSkills.filter((id) =>
          skillsList.some((s) => s.id === id),
        ),
      };

      let response;
      if (isEditMode) {
        response = await jobs.update(id, jobData);
        toast.success("បានកែប្រែការងារដោយជោគជ័យ!");
      } else {
        response = await jobs.create(jobData);
        toast.success("បានបង្ហោះការងារដោយជោគជ័យ!");
      }

      if (response.data.success) {
        navigate("/employer/jobs");
      }
    } catch (err) {
      console.error("❌ Error:", err);
      if (err.response?.status === 422) {
        const validationErrors = err.response.data.errors || {};
        setErrors(validationErrors);
      } else {
        toast.error(
          err.response?.data?.message || "បរាជ័យក្នុងការរក្សាទុកការងារ",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSkill = () => {
    if (!skillInput.trim()) return;

    const foundSkill = skillsList.find(
      (s) => s.name.toLowerCase() === skillInput.trim().toLowerCase(),
    );

    if (!foundSkill) {
      toast.error("រកមិនឃើញជំនាញនេះទេ។ សូមជ្រើសរើសពីក្នុងបញ្ជី។");
      return;
    }

    if (!selectedSkills.includes(foundSkill.id)) {
      setSelectedSkills([...selectedSkills, foundSkill.id]);
      setSkillInput("");
    } else {
      toast.info("ជំនាញនេះត្រូវបានបន្ថែមរួចហើយ");
    }
  };

  const handleRemoveSkill = (skillId) => {
    setSelectedSkills(selectedSkills.filter((id) => id !== skillId));
  };

  if (loading) {
    return (
      <Loading
        message={isEditMode ? "កំពុងផ្ទុកទិន្នន័យការងារ..." : "កំពុងផ្ទុក..."}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? "កែប្រែការងារ" : "បង្កើតការងារថ្មី"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isEditMode
              ? "ធ្វើបច្ចុប្បន្នភាពព័ត៌មានការងាររបស់អ្នក"
              : "បំពេញព័ត៌មានលម្អិតដើម្បីបង្កើតបញ្ជីការងារ"}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Job Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ចំណងជើងការងារ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: "" });
              }}
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                errors.title ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="ឧ. បុគ្គលិកផ្នែកសរសេរកូដជាន់ខ្ពស់ (Senior Software Engineer)"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ការពណ៌នាពីការងារ <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="5"
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description)
                  setErrors({ ...errors, description: "" });
              }}
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                errors.description ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="ពណ៌នាអំពីតួនាទីការងារ..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">{errors.description}</p>
            )}
          </div>

          {/* Requirements & Responsibilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                លក្ខខណ្ឌតម្រូវ
              </label>
              <textarea
                rows="4"
                value={formData.requirements}
                onChange={(e) =>
                  setFormData({ ...formData, requirements: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="រាយបញ្ជីលក្ខខណ្ឌតម្រូវ..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ភារកិច្ច និងទំនួលខុសត្រូវ
              </label>
              <textarea
                rows="4"
                value={formData.responsibilities}
                onChange={(e) =>
                  setFormData({ ...formData, responsibilities: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="រាយបញ្ជីភារកិច្ច..."
              />
            </div>
          </div>

          {/* Category & Job Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ប្រភេទការងារ (Category) <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => {
                  setFormData({ ...formData, category_id: e.target.value });
                  if (errors.category_id)
                    setErrors({ ...errors, category_id: "" });
                }}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white ${
                  errors.category_id ? "border-red-500" : "border-gray-200"
                }`}
              >
                <option value="">ជ្រើសរើសប្រភេទ</option>
                {categoryList.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.category_id}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ទម្រង់ការងារ (Job Type)
              </label>
              <select
                value={formData.job_type_id}
                onChange={(e) =>
                  setFormData({ ...formData, job_type_id: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                <option value="">ជ្រើសរើសទម្រង់ការងារ</option>
                {jobTypeList.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location & Salary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ទីតាំង <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value });
                    if (errors.location) setErrors({ ...errors, location: "" });
                  }}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                    errors.location ? "border-red-500" : "border-gray-200"
                  }`}
                  placeholder="រាជធានី/ខេត្ត, ប្រទេស"
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-sm text-red-500">{errors.location}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ប្រាក់ខែអប្បបរមា
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  value={formData.salary_min}
                  onChange={(e) =>
                    setFormData({ ...formData, salary_min: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ប្រាក់ខែអតិបរមា
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  value={formData.salary_max}
                  onChange={(e) =>
                    setFormData({ ...formData, salary_max: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
          </div>
          {errors.salary && (
            <p className="text-sm text-red-500">{errors.salary}</p>
          )}

          {/* Salary Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ទម្រង់ប្រាក់ខែ <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.salary_type}
              onChange={(e) =>
                setFormData({ ...formData, salary_type: e.target.value })
              }
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white ${
                errors.salary_type ? "border-red-500" : "border-gray-200"
              }`}
            >
              <option value="monthly">ប្រចាំខែ (Monthly)</option>
              <option value="yearly">ប្រចាំឆ្នាំ (Yearly)</option>
              <option value="hourly">ប្រចាំម៉ោង (Hourly)</option>
            </select>
            {errors.salary_type && (
              <p className="mt-1 text-sm text-red-500">{errors.salary_type}</p>
            )}
          </div>

          {/* Deadline & Vacancies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                កាលបរិច្ឆេទផុតកំណត់ <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => {
                    setFormData({ ...formData, deadline: e.target.value });
                    if (errors.deadline) setErrors({ ...errors, deadline: "" });
                  }}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                    errors.deadline ? "border-red-500" : "border-gray-200"
                  }`}
                />
              </div>
              {errors.deadline && (
                <p className="mt-1 text-sm text-red-500">{errors.deadline}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ចំនួនអត្រាទទួល (Vacancies)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="number"
                  value={formData.vacancies}
                  onChange={(e) =>
                    setFormData({ ...formData, vacancies: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  min="1"
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ស្ថានភាព (Status)
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            >
              <option value="published">បានផ្សព្វផ្សាយ (Published)</option>
              <option value="draft">ព្រាង (Draft)</option>
              <option value="closed">បានបិទ (Closed)</option>
              <option value="expired">ផុតកំណត់ (Expired)</option>
            </select>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ជំនាញ (Skills)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddSkill())
                }
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="វាយបញ្ចូលឈ្មោះជំនាញ..."
                list="skill-options"
              />
              <datalist id="skill-options">
                {skillsList.map((skill) => (
                  <option key={skill.id} value={skill.name} />
                ))}
              </datalist>
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              វាយឈ្មោះជំនាញ រួចជ្រើសរើសពីបញ្ជីទម្លាក់ចុះ បន្ទាប់មកចុចសញ្ញា +
            </p>

            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {selectedSkills.map((skillId) => {
                  const skill = skillsList.find((s) => s.id === skillId);
                  return skill ? (
                    <span
                      key={skillId}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-sm"
                    >
                      {skill.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skillId)}
                        className="hover:text-emerald-900"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {isEditMode ? "កំពុងកែប្រែ..." : "កំពុងបង្ហោះ..."}
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                {isEditMode ? "ធ្វើបច្ចុប្បន្នភាពការងារ" : "បង្ហោះការងារ"}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployerPostJob;
