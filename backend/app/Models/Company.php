<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'logo',
        'cover_image',
        'description',
        'industry',
        'company_size',
        'website',
        'email',
        'phone',
        'address',
        'city',
        'province',
        'country',
        'status',
    ];

    /**
     * Attributes to append to JSON serialization
     */
    protected $appends = ['logo_url', 'cover_image_url', 'is_admin_created'];

    /**
     * Determine if this company was created by an admin (on behalf of a non-registered client)
     */
    public function getIsAdminCreatedAttribute()
    {
        return $this->user ? $this->user->role === 'admin' : false;
    }

    /**
     * Get the full logo URL
     */
    public function getLogoUrlAttribute()
    {
        if (!$this->logo) {
            return null;
        }

        // Already a full URL
        if (str_starts_with($this->logo, 'http')) {
            return $this->logo;
        }

        return url('storage/' . $this->logo);
    }

    /**
     * Get the full cover image URL
     */
    public function getCoverImageUrlAttribute()
    {
        if (!$this->cover_image) {
            return null;
        }

        if (str_starts_with($this->cover_image, 'http')) {
            return $this->cover_image;
        }

        return url('storage/' . $this->cover_image);
    }

    /**
     * Get the user (employer) who owns the company
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get all jobs posted by this company
     */
    public function jobs()
    {
        return $this->hasMany(Job::class);
    }

    /**
     * Get all reviews for this company
     */
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Get all followers of this company
     */
    public function followers()
    {
        return $this->belongsToMany(User::class, 'company_followers')
            ->withTimestamps();
    }

    /**
     * Get all reports for this company
     */
    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    /**
     * Get average rating
     */
    public function getAverageRatingAttribute()
    {
        return $this->reviews()->where('status', 'approved')->avg('rating') ?? 0;
    }

    /**
     * Get total reviews count
     */
    public function getTotalReviewsAttribute()
    {
        return $this->reviews()->where('status', 'approved')->count();
    }
}
