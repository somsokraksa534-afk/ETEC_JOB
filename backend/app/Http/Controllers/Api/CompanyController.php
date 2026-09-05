<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class CompanyController extends Controller
{
    /**
     * Get all companies with pagination
     */
    public function index(Request $request)
    {
        $perPage = $request->per_page ?? 10;
        $companies = Company::with('user')
            ->where('status', 'approved')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    /**
     * Get featured companies
     */
    public function featured()
    {
        $companies = Company::with('user')
            ->where('status', 'approved')
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    /**
     * Search companies
     */
    public function search(Request $request)
    {
        $query = $request->q;
        $industry = $request->industry;
        $location = $request->location;

        $companies = Company::with('user')
            ->where('status', 'approved');

        if ($query) {
            $companies->where('name', 'LIKE', "%{$query}%")
                ->orWhere('description', 'LIKE', "%{$query}%");
        }

        if ($industry) {
            $companies->where('industry', $industry);
        }

        if ($location) {
            $companies->where('city', 'LIKE', "%{$location}%")
                ->orWhere('province', 'LIKE', "%{$location}%");
        }

        $result = $companies->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    /**
     * Get a single company
     */
    public function show($id)
    {
        $company = Company::with([
            'user',
            'jobs' => function ($query) {
                $query->with(['category', 'jobType'])->orderBy('created_at', 'desc');
            },
            'reviews' => function ($query) {
                $query->where('status', '!=', 'rejected')->with('user:id,name,avatar')->orderBy('created_at', 'desc');
            }
        ])->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Calculate average rating
        $company->average_rating = round($company->reviews->avg('rating') ?? 0, 1);
        $company->total_reviews = $company->reviews->count();

        return response()->json([
            'success' => true,
            'data' => $company
        ]);
    }

    /**
     * Get company by slug
     */
    public function showBySlug($slug)
    {
        $company = Company::with(['user', 'jobs', 'reviews' => function ($query) {
            $query->where('status', '!=', 'rejected')->orderBy('created_at', 'desc');
        }])->where('name', 'LIKE', "%{$slug}%")->first();

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $company->average_rating = $company->reviews->avg('rating') ?? 0;
        $company->total_reviews = $company->reviews->count();

        return response()->json([
            'success' => true,
            'data' => $company
        ]);
    }

    /**
     * Create company profile (Employer only)
     */
    public function store(Request $request)
    {
        $user = $request->user();

        // Check if user already has a company
        if ($user->company) {
            return response()->json([
                'success' => false,
                'message' => 'You already have a company profile'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:companies',
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company = Company::create([
            'user_id' => $user->id,
            'name' => $request->name,
            'description' => $request->description,
            'industry' => $request->industry,
            'company_size' => $request->company_size,
            'website' => $request->website,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'city' => $request->city,
            'province' => $request->province,
            'country' => $request->country,
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Company profile created successfully. Waiting for admin approval.',
            'data' => $company
        ], 201);
    }

    /**
     * Update company profile (Employer only)
     */
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255|unique:companies,name,' . $id,
            'description' => 'nullable|string',
            'industry' => 'nullable|string|max:100',
            'company_size' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $company->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Company profile updated successfully',
            'data' => $company
        ]);
    }

    /**
     * Upload company logo (Employer only)
     */
    public function uploadLogo(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp,avif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        // Delete old logo if exists
        if ($company->logo) {
            Storage::disk('public')->delete($company->logo);
        }

        $path = $request->file('logo')->store('companies/logos', 'public');

        $company->logo = $path;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Logo uploaded successfully',
            'data' => [
                'logo_url' => Storage::url($path)
            ]
        ]);
    }

    /**
     * Upload company cover image (Employer only)
     */
    public function uploadCover(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::where('user_id', $user->id)->find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found or you don\'t have permission'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'cover_image' => 'required|image|mimes:jpeg,png,jpg,gif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        if ($company->cover_image) {
            Storage::disk('public')->delete($company->cover_image);
        }

        $path = $request->file('cover_image')->store('companies/covers', 'public');

        $company->cover_image = $path;
        $company->save();

        return response()->json([
            'success' => true,
            'message' => 'Cover image uploaded successfully',
            'data' => [
                'cover_url' => Storage::url($path)
            ]
        ]);
    }

    /**
     * Get company jobs
     */
    public function jobs($id)
    {
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $jobs = $company->jobs()
            ->with(['category', 'jobType'])
            ->where('status', 'published')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $jobs
        ]);
    }

    /**
     * Get company reviews
     */
    public function reviews($id)
    {
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $reviews = $company->reviews()
            ->with('user')
            ->where('status', '!=', 'rejected')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $reviews
        ]);
    }

    /**
     * Follow a company (Seeker only)
     */
    public function follow(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        // Idempotent follow
        if (!$user->followedCompanies()->where('company_id', $id)->exists()) {
            $user->followedCompanies()->attach($id);
        }

        return response()->json([
            'success' => true,
            'is_following' => true,
            'message' => 'Company followed successfully'
        ]);
    }

    /**
     * Unfollow a company (Seeker only)
     */
    public function unfollow(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $user->followedCompanies()->detach($id);

        return response()->json([
            'success' => true,
            'message' => 'Company unfollowed successfully'
        ]);
    }

    /**
     * Check if user is following a company
     */
    public function isFollowing(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::find($id);

        if (!$company) {
            return response()->json([
                'success' => false,
                'message' => 'Company not found'
            ], 404);
        }

        $isFollowing = $user->followedCompanies()->where('company_id', $id)->exists();

        return response()->json([
            'success' => true,
            'data' => [
                'is_following' => $isFollowing
            ]
        ]);
    }

    /**
     * Get companies followed by user (Seeker only)
     */
    public function followed(Request $request)
    {
        $user = $request->user();
        $companies = $user->followedCompanies()->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $companies
        ]);
    }

    /**
     * Get industries list
     */
    public function industries()
    {
        $industries = Company::where('status', 'approved')
            ->distinct()
            ->pluck('industry')
            ->filter()
            ->values();

        return response()->json([
            'success' => true,
            'data' => $industries
        ]);
    }
}
