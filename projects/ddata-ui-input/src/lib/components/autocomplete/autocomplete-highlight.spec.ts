import { highlightParts } from './autocomplete-highlight';

describe('highlightParts', () => {
  it('should give the whole text for an empty query', () => {
    expect(highlightParts('Kovács Kft.', '')).toEqual([{ text: 'Kovács Kft.', isMatch: false }]);
    expect(highlightParts('Kovács Kft.', '   ')).toEqual([{ text: 'Kovács Kft.', isMatch: false }]);
  });

  it('should mark the match case insensitive', () => {
    expect(highlightParts('Kovács Kft.', 'KOV')).toEqual([
      { text: 'Kov', isMatch: true },
      { text: 'ács Kft.', isMatch: false }
    ]);
  });

  it('should mark the match accent insensitive, keeping the original characters', () => {
    expect(highlightParts('Kovács Kft.', 'kovacs')).toEqual([
      { text: 'Kovács', isMatch: true },
      { text: ' Kft.', isMatch: false }
    ]);
    expect(highlightParts('Arvíztűrő', 'tukorfurogep')).toEqual([
      { text: 'Arvíztűrő', isMatch: false }
    ]);
  });

  it('should mark every occurrence and the text between them', () => {
    expect(highlightParts('ab-ab-x', 'ab')).toEqual([
      { text: 'ab', isMatch: true },
      { text: '-', isMatch: false },
      { text: 'ab', isMatch: true },
      { text: '-x', isMatch: false }
    ]);
  });

  it('should mark a match at the end', () => {
    expect(highlightParts('Nagy Bt.', 'bt.')).toEqual([
      { text: 'Nagy ', isMatch: false },
      { text: 'Bt.', isMatch: true }
    ]);
  });

  it('should keep characters outside of the basic plane in one piece', () => {
    expect(highlightParts('😀 Kovács', 'kov')).toEqual([
      { text: '😀 ', isMatch: false },
      { text: 'Kov', isMatch: true },
      { text: 'ács', isMatch: false }
    ]);
  });

  it('should give one piece for an empty text or a longer query', () => {
    expect(highlightParts('', 'kov')).toEqual([{ text: '', isMatch: false }]);
    expect(highlightParts('ko', 'kovacs')).toEqual([{ text: 'ko', isMatch: false }]);
  });
});
