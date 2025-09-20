<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    use HasFactory;

    protected $fillable = ['form_id'];

    // A Submission belongs to a Form
    public function form()
    {
        return $this->belongsTo(Form::class);
    }

    // A Submission has many Answers
    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}
