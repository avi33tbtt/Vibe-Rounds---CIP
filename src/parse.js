// Reads one reply for one field. Returns null when it is not certain: nothing is guessed or converted.
const plainUnit = (unit) => unit.replace(/[\s[\]]/g, '').toLowerCase();

function parseNumber(field, text) {
  const found = /^(\d{1,7}(?:\.\d{1,4})?)\s*([^\d\s.,].*)?$/.exec(text);
  if (!found) return null;
  const [, digits, unit] = found;
  // the field's unit must be written; another unit is not accepted
  if (field.unit ? !unit || plainUnit(unit) !== plainUnit(field.unit) : unit) return null;
  const value = Number(digits);
  if (field.type === 'integer' && !Number.isInteger(value)) return null;
  return { value, shown: field.unit ? `${digits} ${field.unit}` : digits };
}

const asRead = (value, shown = value) => ({ value, shown });

function parseValue(field, text) {
  const word = text.trim().toLowerCase();
  if (field.type === 'decimal' || field.type === 'integer') return parseNumber(field, text.trim());
  if (field.type === 'boolean') return word === 'yes' || word === 'no' ? asRead(word === 'yes', word.toUpperCase()) : null;
  if (field.type === 'choice') {
    const option = (field.options || []).find((o) => o.label.toLowerCase() === word || String(o.value).toLowerCase() === word);
    return option ? asRead(option.value, option.label) : null;
  }
  if (field.type === 'date') {
    const real = /^\d{4}-\d{2}-\d{2}$/.test(word) && !Number.isNaN(Date.parse(word)) && new Date(word).toISOString().startsWith(word);
    return real ? asRead(word) : null;
  }
  return field.type === 'text' && word && text.trim().length <= 500 ? asRead(text.trim()) : null;
}

module.exports = { parseValue };
