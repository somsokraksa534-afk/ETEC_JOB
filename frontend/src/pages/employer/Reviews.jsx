import React, { useState, useEffect } from "react";
import { companies, reviews } from "../../services/api";
import {
  Star,
  Building2,
  Users,
  MessageSquare,
  Filter,
  CheckCircle,
  Clock,
  Loader2,
  ThumbsUp,
} from "lucide-react";
import toast from "react-hot-toast";

const EmployerReviews = () => {
  const [reviewList, setReviewList] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState("all");

  useEffect(() => {
    fetchCompanyReviews();
  }, []);

  const fetchCompanyReviews = async () => {
    setLoading(true);
    try {
      const compRes = await companies.getEmployerCompany();
      const compData = compRes?.data?.data || compRes?.data;
      setCompany(compData);

      if (compData?.id) {
        const revRes = await reviews.getByCompany(compData.id);
        const raw = revRes?.data?.data || revRes?.data;
        let list = [];
        if (Array.isArray(raw)) {
          list = raw;
        } else if (Array.isArray(raw?.reviews?.data)) {
          list = raw.reviews.data;
        } else if (Array.isArray(raw?.reviews)) {
          list = raw.reviews;
        } else if (Array.isArray(raw?.data)) {
          list = raw.data;
        }
        setReviewList(list);
      }
    } catch (err) {
      console.warn("Error fetching company reviews:", err);
      toast.error("បរាជ័យក្នុងការទាញយកមតិយោបល់របស់ក្រុមហ៊ុន");
    } finally {
      setLoading(false);
    }
  };

  const averageRating =
    reviewList.length > 0
      ? (
          reviewList.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviewList.length
        ).toFixed(1)
      : 0;

  const filteredReviews =
    filterRating === "all"
      ? reviewList
      : reviewList.filter((r) => Number(r.rating) === Number(filterRating));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            មតិយោបល់ក្រុមហ៊ុន
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            មតិយោបល់ និងការវាយតម្លៃពីអ្នកស្វែងរកការងារ និងសមាជិកក្រុម
          </p>
        </div>
      </div>

      {/* Ratings Overview Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="text-center md:text-left border-b md:border-b-0 md:border-r border-gray-100 pb-6 md:pb-0 md:pr-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              ការវាយតម្លៃសរុប
            </p>
            <div className="flex items-baseline justify-center md:justify-start gap-2 mt-2">
              <span className="text-5xl font-extrabold text-gray-900">
                {averageRating}
              </span>
              <span className="text-gray-400 text-lg">/ 5.0</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= Math.round(Number(averageRating))
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-200"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              ផ្អែកលើការវាយតម្លៃរបស់បេក្ខជនចំនួន {reviewList.length} នាក់
            </p>
          </div>

          <div className="col-span-2">
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = reviewList.filter(
                  (r) => Number(r.rating) === stars,
                ).length;
                const percentage =
                  reviewList.length > 0 ? (count / reviewList.length) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-12 text-gray-600 font-medium flex items-center gap-1">
                      {stars}{" "}
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-gray-400">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-medium text-gray-500 mr-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> ត្រងតាម៖
        </span>
        {["all", "5", "4", "3", "2", "1"].map((val) => (
          <button
            key={val}
            onClick={() => setFilterRating(val)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filterRating === val
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {val === "all" ? "ផ្កាយទាំងអស់" : `${val} ផ្កាយ`}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            រកមិនឃើញមតិយោបល់ទេ
          </h3>
          <p className="text-sm text-gray-500">
            {filterRating !== "all"
              ? `រកមិនឃើញមតិយោបល់ដែលមានផ្កាយ ${filterRating} ទេ។`
              : "ក្រុមហ៊ុនរបស់អ្នកនៅមិនទាន់ទទួលបានមតិយោបល់ណាមួយនៅឡើយទេក."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= (rev.rating || 5)
                              ? "text-amber-400 fill-amber-400"
                              : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-bold text-gray-900 text-sm">
                      {rev.title || "មតិយោបល់ពីបេក្ខជន"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    ដោយ {rev.user?.name || "អ្នកស្វែងរកការងារដែលបានផ្ទៀងផ្ទាត់"}{" "}
                    •{" "}
                    {rev.created_at
                      ? new Date(rev.created_at).toLocaleDateString()
                      : "ថ្មីៗនេះ"}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {rev.review || rev.comment}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerReviews;
