const dictionary = JSON.parse(document.querySelector('#localized-messages')?.textContent ?? '{}');

export function message(english, values = {}) {
  return (dictionary[english] ?? english).replace(/\{(\w+)\}/g, (placeholder, key) => values[key] ?? placeholder);
}
