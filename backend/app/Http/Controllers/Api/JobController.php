<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Category;
use App\Models\Skill;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class JobController extends Controller
{
    /**
     * Get all jobs with pagination and filters
     */
    public function index(Request $request)
    {
        $query = Job::with(['company', 'category', 'jobType', 'skills'])
            ->where('status', 'published')
            ->where('deadline', '>=', now());

        // Search by keyword
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'LIKE', "%{$request->search}%")
                    ->orWhere('description', 'LIKE', "%{$request->search}%")
                    ->orWhere('location', 'LIKE', "%{$request->search}%");
            });
        }

        // Filter by category
        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by job type
        if ($request->job_type_id) {
            $query->where('job_type_id', $request->job_type_id);
        }

        // Filter by location
        if ($request->location) {
            $query->where('location', 'LIKE', "%{$request->location}%");
        }

        // Filter by experience level
        if ($request->experience_level) {
            $query->where('experience_level', $request->experience_level);
        }

        // Filter by salary range
        if ($request->salary_min) {
            $query->where('salary_min', '>=', $request->salary_min);
        }
        if ($request->salary_max) {
            $query->where('salary_max', '<=', $request->salary_max);
        }

        // Filter by skills
        if ($request->skills) {
            $skillIds = explode(',', $request->skills);
            $query->whereHas('skills', function ($q) use ($skillIds) {
                $q->whereIn('skills.id', $skillIds);
            });
        }

        // Sort
        $sortBy = $request->sort_by ?? 'created_at';
        $sortOrder = strtolower($request->sort_order ?? 'desc');
        if (!in_array($sortOrder, ['asc', 'desc'])) {
            $sortOrder = 'desc';
        }

        $allowedSortColumns = [
            'created_at' => 'created_at',
            'title' => 'title',
            'deadline' => 'deadline',
            'salary' => 'salary_min',
            'salary_min' => 'salary_min',
            'salary_max' => 'salary_max',
        ];

        $column = $allowedSortColumns[$sortBy] ?? 'created_at';
        $query->orderBy($column, $sortOrder);

        // Pagination
        $perPage = $request->per_page ?? 10;
        $jobs = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get featured jobs
     */
    public function featured()
    {
        $jobs = Job::with(['company', 'category', 'jobType'])
            ->where('status', 'published')
            ->where('is_featured', true)
            ->where('deadline', '>=', now())
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get latest jobs
     */
    public function latest()
    {
        $jobs = Job::with(['company', 'category', 'jobType'])
            ->where('status', 'published')
            ->where('deadline', '>=', now())
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get a single job
     */
    public function show($id)
    {
        $job = Job::with(['company', 'category', 'jobType', 'skills', 'company.user'])
            ->where('status', 'published')
            ->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        // Increment view count if you have a views column
        // $job->increment('views');

        return response()->json([
            'success' => true,
            'data' => $job
        ]);
    }

    /**
     * Get job by slug
     */
    public function showBySlug($slug)
    {
        $job = Job::with(['company', 'category', 'jobType', 'skills', 'company.user'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->first();

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $job
        ]);
    }

    /**
     * Get similar jobs
     */
    public function similar($id)
    {
        $job = Job::find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found'
            ], 404);
        }

        $similarJobs = Job::with(['company', 'category', 'jobType'])
            ->where('status', 'published')
            ->where('id', '!=', $id)
            ->where(function ($query) use ($job) {
                $query->where('category_id', $job->category_id)
                    ->orWhere('job_type_id', $job->job_type_id)
                    ->orWhere('location', $job->location);
            })
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $similarJobs
        ]);
    }

    /**
     * Create a new job (Employer only)
     */
    public function store(Request $request)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Please create your company profile first'
            ], 400);
        }

        if ($company->status !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Your company profile is not approved yet'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'requirements' => 'nullable|string',
            'responsibilities' => 'nullable|string',
            'category_id' => 'required|exists:categories,id',
            'job_type_id' => 'nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0|gte:salary_min',
            'salary_type' => 'nullable|in:yearly,monthly,hourly',
            'location' => 'required|string|max:255',
            'experience_level' => 'nullable|string|max:50',
            'education' => 'nullable|string|max:100',
            'deadline' => 'required|date',
            'vacancies' => 'nullable|integer|min:1',
            'status' => 'nullable|in:draft,published,closed,expired',
            'skills' => 'nullable|array',
            'skills.*' => 'exists:skills,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $job = Job::create([
            'company_id' => $company->id,
            'title' => $request->title,
            'slug' => Str::slug($request->title) . '-' . uniqid(),
            'description' => $request->description,
            'requirements' => $request->requirements,
            'responsibilities' => $request->responsibilities,
            'category_id' => $request->category_id,
            'job_type_id' => $request->job_type_id ?? 1,
            'salary_min' => $request->salary_min,
            'salary_max' => $request->salary_max,
            'salary_type' => $request->salary_type ?: 'monthly',
            'location' => $request->location,
            'experience_level' => $request->experience_level,
            'education' => $request->education,
            'deadline' => $request->deadline,
            'vacancies' => $request->vacancies ?? 1,
            'status' => $request->status ?? 'published',
            'is_featured' => false,
        ]);

        // Attach skills
        if ($request->skills) {
            $job->skills()->attach($request->skills);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job created successfully',
            'data' => $job->load(['company', 'category', 'jobType', 'skills'])
        ], 201);
    }

    /**
     * Update a job (Employer only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = Job::where('company_id', $company->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'requirements' => 'nullable|string',
            'responsibilities' => 'nullable|string',
            'category_id' => 'sometimes|required|exists:categories,id',
            'job_type_id' => 'sometimes|nullable|exists:job_types,id',
            'salary_min' => 'nullable|numeric|min:0',
            'salary_max' => 'nullable|numeric|min:0|gte:salary_min',
            'salary_type' => 'sometimes|nullable|in:yearly,monthly,hourly',
            'location' => 'sometimes|required|string|max:255',
            'experience_level' => 'nullable|string|max:50',
            'education' => 'nullable|string|max:100',
            'deadline' => 'sometimes|required|date',
            'vacancies' => 'nullable|integer|min:1',
            'status' => 'nullable|in:draft,published,closed,expired',
            'skills' => 'nullable|array',
            'skills.*' => 'exists:skills,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $job->update($request->except(['skills']));

        // Update skills
        if ($request->has('skills')) {
            $job->skills()->sync($request->skills);
        }

        return response()->json([
            'success' => true,
            'message' => 'Job updated successfully',
            'data' => $job->load(['company', 'category', 'jobType', 'skills'])
        ]);
    }

    /**
     * Delete a job (Employer only)
     */
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = Job::where('company_id', $company->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        // Check if job has applications
        if ($job->applications()->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete job with existing applications'
            ], 400);
        }

        $job->skills()->detach();
        $job->delete();

        return response()->json([
            'success' => true,
            'message' => 'Job deleted successfully'
        ]);
    }

    /**
     * Update job status (Employer only)
     */
    public function updateStatus(Request $request, $id)
    {
        $user = $request->user();
        $company = $user->company;

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $job = Job::where('company_id', $company->id)->find($id);

        if (!$job) {
            return response()->json([
                'success' => false,
                'message' => 'Job not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:draft,published,closed,expired',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $job->status = $request->status;
        $job->save();

        return response()->json([
            'success' => true,
            'message' => 'Job status updated successfully',
            'data' => $job
        ]);
    }

    /**
     * Get jobs by company
     */
    public function byCompany($companyId)
    {
        $jobs = Job::with(['category', 'jobType'])
            ->where('company_id', $companyId)
            ->where('status', 'published')
            ->where('deadline', '>=', now())
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get job statistics
     */
    public function stats()
    {
        $stats = [
            'total_jobs' => Job::where('status', 'published')->count(),
            'total_companies' => \App\Models\Company::where('status', 'approved')->count(),
            'total_categories' => \App\Models\Category::where('status', 'active')->count(),
            'total_applications' => \App\Models\Application::count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Get all job statuses (for dropdowns)
     */
    public function statuses()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'draft' => 'Draft',
                'published' => 'Published',
                'closed' => 'Closed',
                'expired' => 'Expired',
            ]
        ]);
    }

    /**
     * Get all salary types (for dropdowns)
     */
    public function salaryTypes()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'yearly' => 'Per Year',
                'monthly' => 'Per Month',
                'hourly' => 'Per Hour',
            ]
        ]);
    }

    /**
     * Get all experience levels (for dropdowns)
     */
    public function experienceLevels()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'entry' => 'Entry Level',
                'junior' => 'Junior',
                'mid' => 'Mid Level',
                'senior' => 'Senior',
                'lead' => 'Lead',
                'manager' => 'Manager',
                'director' => 'Director',
                'executive' => 'Executive',
            ]
        ]);
    }
}
