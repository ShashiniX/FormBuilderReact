<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Form;
use App\Models\Field;
use App\Models\FieldOption;

class FormController extends Controller
{
    // List all forms
    public function index()
    {
        return Form::all();
    }

    // Create a new form
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'fields' => 'array',
        ]);

        $form = Form::create(['title' => $request->title]);

        if ($request->has('fields')) {
            foreach ($request->fields as $f) {
                $field = new Field([
                    'label' => $f['label'],
                    'type' => $f['type'],
                    'required' => $f['required'] ?? false,
                    'order' => $f['order'] ?? 0
                ]);
                $form->fields()->save($field);

                if (in_array($f['type'], ['checkbox', 'radio']) && !empty($f['options'])) {
                    foreach ($f['options'] as $idx => $opt) {
                        $field->options()->create([
                            'value' => $opt,
                            'order' => $idx
                        ]);
                    }
                }
            }
        }

        return response()->json($form->load('fields.options'), 201);
    }

    // Show a form with fields and options
    public function show(Form $form)
    {
        return $form->load('fields.options');
    }

    // Update a form
    public function update(Request $request, Form $form)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'fields' => 'array',
        ]);

        $form->update(['title' => $request->title]);

        if ($request->has('fields')) {
            // Delete existing fields & options
            $form->fields()->each(function($field){
                $field->options()->delete();
            });
            $form->fields()->delete();

            // Re-create fields & options
            foreach ($request->fields as $f) {
                $field = new Field([
                    'label' => $f['label'],
                    'type' => $f['type'],
                    'required' => $f['required'] ?? false,
                    'order' => $f['order'] ?? 0
                ]);
                $form->fields()->save($field);

                if (in_array($f['type'], ['checkbox', 'radio']) && !empty($f['options'])) {
                    foreach ($f['options'] as $idx => $opt) {
                        $field->options()->create([
                            'value' => $opt,
                            'order' => $idx
                        ]);
                    }
                }
            }
        }

        return response()->json($form->load('fields.options'));
    }

    // Delete a form
    public function destroy(Form $form)
    {
        $form->delete();
        return response()->json(['message' => 'Form deleted']);
    }
}
