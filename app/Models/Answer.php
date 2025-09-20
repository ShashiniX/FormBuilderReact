<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    use HasFactory;

    protected $fillable = ['submission_id', 'field_id', 'value'];

    // An Answer belongs to a Submission
    public function submission()
    {
        return $this->belongsTo(Submission::class);
    }

    // An Answer belongs to a Field
    public function field()
    {
        return $this->belongsTo(Field::class);
    }
}
