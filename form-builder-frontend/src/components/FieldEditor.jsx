import React from 'react';

export default function FieldEditor({ field, onChange }) {
  const set = (patch) => onChange({ ...field, ...patch });

  return (
    <div style={{ marginBottom: 10 }}>
      {/* Label Input */}
      <input
        style={{
          padding: 6,
          borderRadius: 5,
          border: '1px solid #ccc',
          width: '60%',
          marginRight: 10
        }}
        value={field.label}
        onChange={e => set({ label: e.target.value })}
      />

      {/* Type Selector */}
      <select
        style={{ padding: 6, borderRadius: 5, border: '1px solid #ccc' }}
        value={field.type}
        onChange={e => set({ type: e.target.value, options: e.target.value === 'text' || e.target.value === 'textarea' ? [] : (field.options || []) })}
      >
        <option value="text">Text</option>
        <option value="textarea">Textarea</option>
        <option value="checkbox">Checkbox</option>
        <option value="radio">Radio</option>
      </select>

      {/* Required Toggle */}
      <label style={{ marginLeft: 10 }}>
        <input type="checkbox" checked={!!field.required} onChange={e => set({ required: e.target.checked })} /> Required
      </label>

      {/* Options Editor */}
      {(field.type === 'checkbox' || field.type === 'radio') && (
        <div style={{ marginTop: 8 }}>
          {(field.options || []).map((opt, idx) => (
            <div key={idx} style={{ marginBottom: 5 }}>
              <input
                style={{ padding: 4, borderRadius: 5, border: '1px solid #ccc', marginRight: 5 }}
                value={opt}
                onChange={e => {
                  const copy = [...(field.options || [])];
                  copy[idx] = e.target.value;
                  set({ options: copy });
                }}
              />
              <button
                style={{ padding: '2px 6px', borderRadius: 5, backgroundColor: '#f44336', color: 'white', border: 'none', cursor: 'pointer' }}
                onClick={() => {
                  const copy = [...(field.options || [])];
                  copy.splice(idx, 1);
                  set({ options: copy });
                }}
              >
                Delete
              </button>
            </div>
          ))}
          <button
            style={{ padding: '4px 8px', borderRadius: 5, border: 'none', backgroundColor: '#2196F3', color: 'white', cursor: 'pointer' }}
            onClick={() => set({ options: [...(field.options || []), ''] })}
          >
            Add Option
          </button>
        </div>
      )}
    </div>
  );
}
