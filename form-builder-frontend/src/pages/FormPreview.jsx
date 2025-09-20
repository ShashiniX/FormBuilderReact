import React, { useState, useEffect } from 'react';
import api from '../api';

export default function FormPreview({ formId }) {
  const [form, setForm] = useState(null);
  const [fields, setFields] = useState([]);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get(`/forms/${formId}`).then(r => {
      setForm(r.data);
      setFields(r.data.fields || []);
      // initialize values
      const init = {};
      r.data.fields.forEach(f => init['f_' + f.id] = f.type === 'checkbox' ? [] : '');
      setValues(init);
    });
  }, [formId]);

  // --- Add new field dynamically ---
  const addField = (type = 'text') => {
    const newField = {
      id: `new_${Date.now()}`,
      label: 'New field',
      type,
      required: false,
      options: type === 'checkbox' || type === 'radio' ? ['Option 1'] : [],
      order: fields.length
    };
    setFields(prev => [...prev, newField]);
    setValues(prev => ({ ...prev, ['f_' + newField.id]: type === 'checkbox' ? [] : '' }));
  };

  const handleChange = (field, val) => {
    setValues(v => ({ ...v, ['f_' + field.id]: val }));
  };

  const validate = () => {
    const errs = {};
    fields.forEach(f => {
      const v = values['f_' + f.id];
      if (f.required) {
        if (f.type === 'checkbox' && (!Array.isArray(v) || v.length === 0)) errs[f.id] = 'Required';
        if ((f.type === 'text' || f.type === 'textarea' || f.type === 'radio') && (v === '' || v == null)) errs[f.id] = 'Required';
      }
    });
    return errs;
  };

  const submit = () => {
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    // build payload
    const payload = {};
    fields.forEach(f => {
      payload['field_' + f.id] = values['f_' + f.id];
    });
    api.post(`/forms/${formId}/submit`, payload)
      .then(() => setSuccess(true))
      .catch(err => {
        if (err.response?.data?.errors) setErrors(err.response.data.errors);
      });
  };

  if (!form) return <div>Loading...</div>;

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: 'auto' }}>
      <h2>{form.title}</h2>

      {/* Add new fields */}
      <div style={{ marginBottom: 15 }}>
        <button onClick={() => addField('text')}>Add Text</button>
        <button onClick={() => addField('textarea')}>Add Textarea</button>
        <button onClick={() => addField('checkbox')}>Add Checkbox</button>
        <button onClick={() => addField('radio')}>Add Radio</button>
      </div>

      {/* Render fields */}
      {fields.map((f, i) => (
        <div key={f.id} style={{ marginBottom: 15 }}>
          <label>{f.label}{f.required && <span style={{ color: 'red' }}> *</span>}</label>
          {f.type === 'text' && <input style={{ width: '100%', padding: 5 }} value={values['f_' + f.id] || ''} onChange={e => handleChange(f, e.target.value)} />}
          {f.type === 'textarea' && <textarea style={{ width: '100%', padding: 5 }} rows={3} value={values['f_' + f.id] || ''} onChange={e => handleChange(f, e.target.value)} />}
          {f.type === 'radio' && (f.options || []).map((opt, idx) => (
            <div key={idx}>
              <label>
                <input type="radio" name={'field_' + f.id} checked={values['f_' + f.id] === opt} onChange={() => handleChange(f, opt)} /> {opt}
              </label>
            </div>
          ))}
          {f.type === 'checkbox' && (f.options || []).map((opt, idx) => {
            const arr = values['f_' + f.id] || [];
            return (
              <div key={idx}>
                <label>
                  <input type="checkbox" checked={arr.includes(opt)} onChange={e => handleChange(f, e.target.checked ? [...arr, opt] : arr.filter(x => x !== opt))} /> {opt}
                </label>
              </div>
            );
          })}
          {errors[f.id] && <div style={{ color: 'red' }}>{errors[f.id]}</div>}
        </div>
      ))}

      <button onClick={submit}>Submit</button>
      {success && <div>Submission received — thank you!</div>}
    </div>
  );
}
