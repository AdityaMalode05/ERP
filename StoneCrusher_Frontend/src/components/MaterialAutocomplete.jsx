// Temporary stub to satisfy existing import and prevent build error.
// Remove this file AND the import in ViewQuotation.jsx if autocomplete is no longer needed.
import React from 'react';

const MaterialAutocomplete = ({ value = '', onChange, placeholder = 'Material name', autoFocus }) => {
  return (
    <input
      type="text"
      className="form-input"
      value={value}
      autoFocus={autoFocus}
      onChange={(e) => onChange && onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
};

export default MaterialAutocomplete;
