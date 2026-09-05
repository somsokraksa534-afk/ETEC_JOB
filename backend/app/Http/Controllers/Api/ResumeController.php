<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resume;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ResumeController extends Controller
{
    /**
     * Get all resumes for the authenticated user
     */
    public function index(Request $request)
    {
        $resumes = $request->user()->resumes()->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $resumes
        ]);
    }

    /**
     * Get a single resume
     */
    public function show(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $resume
        ]);
    }

    /**
     * Create a new resume
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'summary' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['title', 'summary', 'phone', 'email', 'address']);

        // Handle file upload
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $filename = time() . '_' . Str::slug($request->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('resumes', $filename, 'public');
            $data['file'] = $path;
        }

        $resume = $request->user()->resumes()->create($data);

        return response()->json([
            'success' => true,
            'message' => 'Resume created successfully',
            'data' => $resume
        ], 201);
    }

    /**
     * Update a resume
     */
    public function update(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'summary' => 'nullable|string',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'file' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['title', 'summary', 'phone', 'email', 'address']);

        // Handle file upload
        if ($request->hasFile('file')) {
            // Delete old file
            if ($resume->file) {
                Storage::disk('public')->delete($resume->file);
            }

            $file = $request->file('file');
            $filename = time() . '_' . Str::slug($request->title ?? $resume->title) . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('resumes', $filename, 'public');
            $data['file'] = $path;
        }

        $resume->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Resume updated successfully',
            'data' => $resume
        ]);
    }

    /**
     * Delete a resume
     */
    public function destroy(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        // Delete file
        if ($resume->file) {
            Storage::disk('public')->delete($resume->file);
        }

        $resume->delete();

        return response()->json([
            'success' => true,
            'message' => 'Resume deleted successfully'
        ]);
    }

    /**
     * Download resume file
     */
    public function download(Request $request, $id)
    {
        $user = $request->user();
        $resume = $user ? $user->resumes()->find($id) : null;

        if (!$resume && $user) {
            if ($user->role === 'admin') {
                $resume = Resume::find($id);
            } elseif ($user->role === 'employer') {
                $hasApp = \App\Models\Application::where('resume_id', $id)
                    ->whereHas('job', function ($q) use ($user) {
                        $companyId = $user->company ? $user->company->id : 0;
                        $q->where('company_id', $companyId);
                    })->exists();

                if ($hasApp) {
                    $resume = Resume::find($id);
                }
            }
        }

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        if (!$resume->file) {
            return response()->json([
                'success' => false,
                'message' => 'Resume has no file attached'
            ], 404);
        }

        $filePath = null;
        if (Storage::disk('public')->exists($resume->file)) {
            $filePath = Storage::disk('public')->path($resume->file);
        } elseif (file_exists(storage_path('app/public/' . $resume->file))) {
            $filePath = storage_path('app/public/' . $resume->file);
        } elseif (file_exists(public_path('storage/' . $resume->file))) {
            $filePath = public_path('storage/' . $resume->file);
        } elseif (file_exists(storage_path('app/' . $resume->file))) {
            $filePath = storage_path('app/' . $resume->file);
        }

        if (!$filePath || !file_exists($filePath)) {
            return response()->json([
                'success' => false,
                'message' => 'File not found on server'
            ], 404);
        }

        $extension = pathinfo($filePath, PATHINFO_EXTENSION) ?: 'pdf';
        $downloadName = Str::slug($resume->title ?: 'resume') . '.' . $extension;

        return response()->download($filePath, $downloadName);
    }

    /**
     * Set resume as default
     */
    public function setDefault(Request $request, $id)
    {
        $resume = $request->user()->resumes()->find($id);

        if (!$resume) {
            return response()->json([
                'success' => false,
                'message' => 'Resume not found'
            ], 404);
        }

        // Remove default from all other resumes
        $request->user()->resumes()->update(['is_default' => false]);

        // Set this as default
        $resume->is_default = true;
        $resume->save();

        return response()->json([
            'success' => true,
            'message' => 'Default resume set successfully',
            'data' => $resume
        ]);
    }
}
