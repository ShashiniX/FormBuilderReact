import React, { useState, useEffect } from 'react';
import api from '../api';
import FieldEditor from '../components/FieldEditor';

export default function FormBuilder({ formId }) {
  const [title, setTitle] = useState('');
  const [fields, setFields] = useState([]);

  useEffect(() => {
    if (formId) {
      api.get(`/forms/${formId}`).then(r => {
        setTitle(r.data.title);
        setFields(r.data.fields);
      });
    }
  }, [formId]);

  function addField(type = 'text') {
  setFields(prev => [
    ...prev,
    {
      id: `new_${Date.now()}`,
      label: 'New field',
      type,
      required: false,
      options: type === 'checkbox' || type === 'radio' ? ['Option 1'] : [],
      order: prev.length
    }
  ]);
}


  function updateField(idx, newField) {
    setFields(prev => prev.map((f, i) => (i === idx ? { ...f, ...newField } : f)));
  }

  function moveUp(idx) {
    if (idx === 0) return;
    const copy = [...fields];
    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
    setFields(copy.map((f, i) => ({ ...f, order: i })));
  }

  function moveDown(idx) {
    if (idx === fields.length - 1) return;
    const copy = [...fields];
    [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
    setFields(copy.map((f, i) => ({ ...f, order: i })));
  }

  function saveForm() {
    const payload = {
      title,
      fields: fields.map(f => ({
        id: (f.id && String(f.id).startsWith('new_')) ? null : f.id,
        label: f.label,
        type: f.type,
        required: !!f.required,
        order: f.order,
        options: (f.options || []).map(o => o.value || o)
      }))
    };
    if (formId) {
      api.put(`/forms/${formId}`, payload).then(() => alert('Saved'));
    } else {
      api.post('/forms', payload).then(() => alert('Created'));
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: 'auto' }}>
      <h2>Form Builder</h2>
      <input
        style={{ width: '100%', padding: 8, marginBottom: 10 }}
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Form title"
      />

      <div style={{ marginBottom: 10 }}>
        <button onClick={() => addField('text')}>Add Text</button>
        <button onClick={() => addField('textarea')}>Add Textarea</button>
        <button onClick={() => addField('checkbox')}>Add Checkbox</button>
        <button onClick={() => addField('radio')}>Add Radio</button>
      </div>

      <div>
        {fields.map((f, i) => (
          <div key={f.id || i} style={{ border: '1px solid #ddd', padding: 10, marginBottom: 10, borderRadius: 5 }}>
            <FieldEditor field={f} onChange={nf => updateField(i, nf)} />
            <div style={{ marginTop: 5 }}>
              <button onClick={() => moveUp(i)}>Up</button>
              <button onClick={() => moveDown(i)}>Down</button>
            </div>
          </div>
        ))}
      </div>

      <button onClick={saveForm} style={{ marginTop: 10, padding: '8px 16px' }}>Save Form</button>

      {/* Preview Section */}
      <div style={{ marginTop: 30 }}>
        <h3>Preview Form</h3>
        <div style={{ border: '1px solid #ccc', padding: 15, borderRadius: 5 }}>
          <h4>{title || 'Untitled Form'}</h4>
          {fields.map((f, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <label>
                {f.label} {f.required && <span style={{ color: 'red' }}>*</span>}
              </label>
              {f.type === 'text' && <input type="text" style={{ width: '100%', padding: 5 }} />}
              {f.type === 'textarea' && <textarea style={{ width: '100%', padding: 5 }} rows={3} />}
              {f.type === 'radio' &&
                (f.options || []).map((opt, idx) => (
                  <div key={idx}>
                    <label>
                      <input type="radio" name={`field_${i}`} /> {opt}
                    </label>
                  </div>
                ))
              }
              {f.type === 'checkbox' &&
                (f.options || []).map((opt, idx) => (
                  <div key={idx}>
                    <label>
                      <input type="checkbox" /> {opt}
                    </label>
                  </div>
                ))
              }
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
