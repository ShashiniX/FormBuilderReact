<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Form;
use App\Models\Submission;
use App\Models\Answer;

class SubmissionController extends Controller
{
    // Submit a form
    public function store(Request $request, $formId)
    {
        $form = Form::with('fields.options')->findOrFail($formId);
        $input = $request->all();
        $errors = [];

        foreach($form->fields as $field){
            $val = $request->input('field_'.$field->id);

            // Required validation
            if($field->required){
                if($field->type==='checkbox' && (!is_array($val) || count($val)===0)){
                    $errors[$field->id] = 'This field is required';
                }
                if(in_array($field->type, ['text','textarea','radio']) && ($val===null || $val==='')){
                    $errors[$field->id] = 'This field is required';
                }
            }

            // Option validation for checkbox/radio
            if(in_array($field->type,['checkbox','radio']) && isset($val)){
                $allowed = $field->options->pluck('value')->toArray();
                if($field->type==='radio' && !in_array($val, $allowed)){
                    $errors[$field->id] = 'Invalid option';
                }
                if($field->type==='checkbox' && is_array($val)){
                    foreach($val as $v){
                        if(!in_array($v, $allowed)){
                            $errors[$field->id] = 'Invalid option';
                            break;
                        }
                    }
                }
            }
        }

        if(!empty($errors)){
            return response()->json(['errors'=>$errors], 422);
        }

        // Create submission
        $submission = Submission::create(['form_id'=>$form->id]);

        // Save answers
        foreach($form->fields as $field){
            $val = $request->input('field_'.$field->id);
            if($field->type==='checkbox' && is_array($val)){
                $val = json_encode($val);
            }
            Answer::create([
                'submission_id' => $submission->id,
                'field_id' => $field->id,
                'value' => $val
            ]);
        }

        return response()->json(['message'=>'Submission saved successfully']);
    }

    // List all submissions for a form
    public function index($formId)
    {
        $form = Form::findOrFail($formId);
        $submissions = $form->submissions()->get();
        return response()->json($submissions);
    }

    // Show a submission with answers
    public function show($submissionId)
    {
        $submission = Submission::with('answers.field')->findOrFail($submissionId);
        return response()->json($submission);
    }
}
