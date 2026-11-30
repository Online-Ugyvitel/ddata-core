import {
  autocompleteOptionId,
  autocompleteStatusMessage,
  isEmptyValue,
  isSameValue,
  itemText,
  visibleAutocompleteItems
} from './autocomplete-item.util';
import { AutocompleteStateInterface } from './autocomplete-search';

describe('autocomplete item helpers', () => {
  const texts = {
    loadingText: 'Betöltés…',
    searchErrorText: 'A keresés nem sikerült',
    emptyText: 'Nincs találat',
    narrowSearchText: 'Szűkítsd a keresést',
    recentHeading: 'Legutóbbiak'
  };
  const state = (
    status: AutocompleteStateInterface['status'],
    count = 0,
    isRecent = false
  ): AutocompleteStateInterface => ({
    status,
    query: 'kov',
    isRecent,
    items: Array.from({ length: count }, (_, index) => ({ id: index }))
  });

  it('should tell empty values', () => {
    expect(isEmptyValue(null)).toBe(true);
    expect(isEmptyValue(undefined)).toBe(true);
    expect(isEmptyValue('')).toBe(true);
    expect(isEmptyValue(0)).toBe(false);
    expect(isEmptyValue(false)).toBe(false);
  });

  it('should read a field as a text', () => {
    expect(itemText({ name: 'Kovács', id: 0 }, 'name')).toBe('Kovács');
    expect(itemText({ id: 0 }, 'id')).toBe('0');
    expect(itemText({ name: null }, 'name')).toBe('');
    expect(itemText({ name: 'Kovács' }, null)).toBe('');
    expect(itemText(null, 'name')).toBe('');
    expect(itemText(undefined, 'name')).toBe('');
  });

  it('should compare IDs as texts', () => {
    expect(isSameValue(12, '12')).toBe(true);
    expect(isSameValue(12, 13)).toBe(false);
  });

  it('should build the option id', () => {
    expect(autocompleteOptionId('partner_x', 2)).toBe('partner_x_option_2');
  });

  it('should give the first maxResults items of a ready state only', () => {
    expect(visibleAutocompleteItems(state('ready', 10), 8)).toHaveLength(8);
    expect(visibleAutocompleteItems(state('loading', 10), 8)).toEqual([]);
  });

  it('should build the status messages', () => {
    expect(autocompleteStatusMessage(state('idle'), 8, texts)).toBe('');
    expect(autocompleteStatusMessage(state('loading'), 8, texts)).toBe('Betöltés…');
    expect(autocompleteStatusMessage(state('error'), 8, texts)).toBe('A keresés nem sikerült');
    expect(autocompleteStatusMessage(state('ready'), 8, texts)).toBe('Nincs találat');
    expect(autocompleteStatusMessage(state('ready', 3), 8, texts)).toBe('3 találat');
    expect(autocompleteStatusMessage(state('ready', 2, true), 8, texts)).toBe(
      'Legutóbbiak: 2 elem'
    );
    expect(autocompleteStatusMessage(state('ready', 9), 8, texts)).toBe(
      '8+ találat. Szűkítsd a keresést.'
    );
  });
});
