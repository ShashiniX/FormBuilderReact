<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Field extends Model {
    protected $fillable = ['form_id','label','type','required','order'];
    public function options() { return $this->hasMany(FieldOption::class)->orderBy('order'); }
}