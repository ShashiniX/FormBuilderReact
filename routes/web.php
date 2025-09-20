<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FormController;
use App\Http\Controllers\SubmissionController;

Route::get('/', function () {
    return view('welcome');
});


Route::get('/api/forms', [FormController::class, 'index']);
Route::post('/api/forms', [FormController::class, 'store']);
Route::get('/api/forms/{form}', [FormController::class, 'show']);
Route::put('/api/forms/{form}', [FormController::class, 'update']);
Route::delete('/api/forms/{form}', [FormController::class, 'destroy']);

Route::post('/forms/{form}/submit', [SubmissionController::class, 'store']);
Route::get('/forms/{form}/submissions', [SubmissionController::class, 'index']);
Route::get('/submissions/{submission}', [SubmissionController::class, 'show']);
