// Utilities for accent-insensitive normalization and fuzzy matching

export function normalizeName(input) {
  if (input == null) return '';
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function normalizeText(input) {
  return normalizeName(input);
}

function isOneEditAway(a, b) {
  // Returns true if Levenshtein distance between a and b is <= 1
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > 1) return false;
  if (a === b) return true;

  // Ensure a is the shorter or equal string
  if (lenA > lenB) return isOneEditAway(b, a);

  let i = 0;
  let j = 0;
  let foundDifference = false;
  while (i < lenA && j < lenB) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (foundDifference) return false;
    foundDifference = true;
    if (lenA === lenB) {
      // replacement case
      i++;
      j++;
    } else {
      // insertion into a (or deletion from b)
      j++;
    }
  }
  // If there's remaining extra char in b or a, that's okay if it's just one
  return true;
}

export function isFuzzyMatch(query, text) {
  if (!query) return true;
  if (text == null) return false;
  const a = normalizeText(query);
  const b = normalizeText(text);
  if (!a) return true;
  if (!b) return false;

  // Exact or substring match
  if (b.includes(a)) return true;

  // One edit away for the whole string
  if (isOneEditAway(a, b)) return true;

  // Heuristic: try one-edit-away against substrings near potential matches
  // Slide a window of size len(a) and len(a)+1 to catch insertion/deletion
  const m = a.length;
  for (let k = 0; k <= b.length - Math.max(1, m - 1); k++) {
    const subSame = b.slice(k, k + m);
    if (subSame && isOneEditAway(a, subSame)) return true;
    const subLonger = b.slice(k, k + m + 1);
    if (subLonger && isOneEditAway(a, subLonger)) return true;
  }
  return false;
} 