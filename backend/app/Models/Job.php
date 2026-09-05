<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Job extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'category_id',
        'job_type_id',
        'title',
        'image',
        'slug',
        'description',
        'requirements',
        'responsibilities',
        'salary_min',
        'salary_max',
        'salary_type',
        'location',
        'experience_level',
        'education',
        'deadline',
        'vacancies',
        'status',
        'is_featured',
    ];

    /**
     * The accessors to append to the model's array form.
     */
    protected $appends = ['image_url'];

    /**
     * Boot method to auto-generate slug
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($job) {
            if (empty($job->slug)) {
                $job->slug = Str::slug($job->title) . '-' . Str::random(6);
            }
        });
    }

    /**
     * Get the company that posted this job
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    /**
     * Get the category of this job
     */
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the job type of this job
     */
    public function jobType()
    {
        return $this->belongsTo(JobType::class);
    }

    /**
     * Get all skills required for this job
     */
    public function skills()
    {
        return $this->belongsToMany(Skill::class, 'job_skill')
            ->withTimestamps();
    }

    /**
     * Get all applications for this job
     */
    public function applications()
    {
        return $this->hasMany(Application::class);
    }

    /**
     * Get all users who saved this job
     */
    public function savedBy()
    {
        return $this->belongsToMany(User::class, 'saved_jobs')
            ->withTimestamps();
    }

    /**
     * Get all reports for this job
     */
    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    /**
     * ✅ Get applications count (accessor)
     */
    public function getApplicationsCountAttribute()
    {
        return $this->applications()->count();
    }

    /**
     * Scope for published jobs
     */
    public function scopePublished($query)
    {
        return $query->where('status', 'published')
            ->where('deadline', '>=', now());
    }

    /**
     * Scope for featured jobs
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Get the full URL for the job image/poster
     */
    public function getImageUrlAttribute()
    {
        if (!$this->image) {
            return null;
        }

        if (str_starts_with($this->image, 'http')) {
            return $this->image;
        }

        return url('storage/' . $this->image);
    }
}
