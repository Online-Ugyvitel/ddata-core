/** A piece of an option text; `isMatch` pieces are wrapped in `<mark>`. */
export interface AutocompleteTextPartInterface {
  text: string;
  isMatch: boolean;
}

// one folded (lower case, no accent) value for every character of the text, so the indexes of the
// folded characters are the indexes of the original ones ("Kovács" matches "kovacs" and "KOV")
function fold(text: string): Array<string> {
  return Array.from(text, (char) => {
    const withoutAccent = char.normalize('NFD').replace(/\p{M}/gu, '');

    return withoutAccent.toLocaleLowerCase('hu');
  });
}

function matchesAt(haystack: Array<string>, needle: Array<string>, index: number): boolean {
  return needle.every((char, offset) => haystack[index + offset] === char);
}

/**
 * Splits `text` into pieces where every occurrence of `query` is a match, case and accent
 * insensitive. An empty query gives the whole text as one piece.
 */
export const highlightParts = (
  text: string,
  query: string
): Array<AutocompleteTextPartInterface> => {
  const chars = Array.from(text);
  const haystack = fold(text);
  const needle = fold(query.trim());
  const parts: Array<AutocompleteTextPartInterface> = [];
  let start = 0;
  let index = 0;

  if (needle.length === 0) {
    return [{ text, isMatch: false }];
  }

  while (index <= haystack.length - needle.length) {
    if (matchesAt(haystack, needle, index)) {
      if (index > start) {
        parts.push({ text: chars.slice(start, index).join(''), isMatch: false });
      }

      parts.push({ text: chars.slice(index, index + needle.length).join(''), isMatch: true });
      index += needle.length;
      start = index;
    } else {
      index++;
    }
  }

  if (start < chars.length || parts.length === 0) {
    parts.push({ text: chars.slice(start).join(''), isMatch: false });
  }

  return parts;
};
