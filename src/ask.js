// The question for one field: what to send and in which unit.
function question({ field }) {
  const how = {
    decimal: 'a number',
    integer: 'a whole number',
    boolean: 'YES or NO',
    date: 'a date as YYYY-MM-DD',
    text: 'a short text',
    choice: (field.options || []).map((o) => o.label).join(' / ')
  }[field.type];
  return field.unit
    ? `${field.label}: send ${how} with its unit (${field.unit}).`
    : `${field.label}: send ${how}.`;
}

module.exports = { question };
