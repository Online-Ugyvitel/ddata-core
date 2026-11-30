import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  TemplateRef
} from '@angular/core';
import { faCheck, faSpinner, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { AutocompleteTextPartInterface, highlightParts } from '../autocomplete-highlight';
import { AutocompleteItem, AutocompleteItemContext } from '../autocomplete-item.interface';
import {
  autocompleteOptionId,
  isEmptyValue,
  isSameValue,
  itemText,
  visibleAutocompleteItems
} from '../autocomplete-item.util';
import { autocompleteIdleState, AutocompleteStateInterface } from '../autocomplete-search';

/**
 * The content of the `dd-autocomplete` overlay: the `role="listbox"` of the options (the recent
 * items in a "Legutóbbiak" group), the loading / empty / error rows, the "Szűkítsd a keresést" row
 * and the create footer. The DOM focus stays in the field; the field's keyboard handling moves the
 * active option (`activeIndex`), the panel only shows it.
 */
@Component({
  selector: 'dd-autocomplete-panel',
  templateUrl: './autocomplete-panel.component.html',
  styleUrls: ['./autocomplete-panel.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataAutocompletePanelComponent {
  @Input() state: AutocompleteStateInterface = autocompleteIdleState;
  /** The text of the field, highlighted in the options. */
  @Input() query = '';
  @Input() activeIndex = -1;
  @Input() maxResults = 8;
  @Input() selectedItem: AutocompleteItem | null = null;
  @Input() text = 'name';
  @Input() valueField = 'id';
  @Input() descriptionField: string | null = null;
  @Input() disabledField = 'disabled';
  @Input() disabledReasonField = 'disabledReason';
  @Input() itemTemplate: TemplateRef<AutocompleteItemContext> | null = null;
  /** The ids: `<idPrefix>_listbox`, `<idPrefix>_option_<index>`, `<idPrefix>_heading`. */
  @Input() idPrefix = 'dd-autocomplete';
  @Input() listboxLabel = 'Találatok';
  @Input() recentHeading = 'Legutóbbiak';
  @Input() loadingText = 'Betöltés…';
  @Input() searchErrorText = 'A keresés nem sikerült';
  @Input() retryLabel = 'Újra';
  @Input() emptyText = 'Nincs találat';
  @Input() narrowSearchText = 'Szűkítsd a keresést';
  /** The create footer is shown. */
  @Input() showCreate = false;
  /** The name of the new item, e.g. "Új partner". */
  @Input() createLabel = '';

  @Output() readonly picked: EventEmitter<AutocompleteItem> = new EventEmitter();
  @Output() readonly retried: EventEmitter<void> = new EventEmitter();
  @Output() readonly createRequested: EventEmitter<void> = new EventEmitter();

  readonly icon = { check: faCheck, spinner: faSpinner, warning: faTriangleExclamation };

  get listboxId(): string {
    return `${this.idPrefix}_listbox`;
  }

  get headingId(): string {
    return `${this.idPrefix}_heading`;
  }

  get items(): Array<AutocompleteItem> {
    return visibleAutocompleteItems(this.state, this.maxResults);
  }

  get isLoading(): boolean {
    return this.state.status === 'loading';
  }

  get hasError(): boolean {
    return this.state.status === 'error';
  }

  get isEmpty(): boolean {
    return this.state.status === 'ready' && this.state.items.length === 0;
  }

  /** More items arrived than `maxResults`. */
  get hasMore(): boolean {
    return this.state.status === 'ready' && this.state.items.length > this.maxResults;
  }

  /** „Nincs találat a(z) „kov” kifejezésre.” */
  get emptyMessage(): string {
    return `${this.emptyText} a(z) „${this.state.query}” kifejezésre.`;
  }

  /** "Enter: új partner" for the label "Új partner". */
  get createHint(): string {
    return this.createLabel.toLocaleLowerCase('hu');
  }

  get trimmedQuery(): string {
    return this.query.trim();
  }

  optionId(index: number): string {
    return autocompleteOptionId(this.idPrefix, index);
  }

  labelOf(item: AutocompleteItem): string {
    return itemText(item, this.text);
  }

  /** The secondary line: the reason of a disabled item, or `item[descriptionField]`. */
  secondaryOf(item: AutocompleteItem): string {
    const reason = this.isDisabled(item) ? itemText(item, this.disabledReasonField) : '';

    return reason || itemText(item, this.descriptionField);
  }

  partsOf(item: AutocompleteItem): Array<AutocompleteTextPartInterface> {
    return highlightParts(this.labelOf(item), this.query);
  }

  isDisabled(item: AutocompleteItem): boolean {
    return !!item[this.disabledField];
  }

  isSelected(item: AutocompleteItem): boolean {
    const value = this.selectedItem?.[this.valueField];

    return !isEmptyValue(value) && isSameValue(item[this.valueField], value);
  }

  contextOf(item: AutocompleteItem, index: number): AutocompleteItemContext {
    return {
      $implicit: item,
      item,
      label: this.labelOf(item),
      query: this.query,
      active: index === this.activeIndex,
      selected: this.isSelected(item),
      disabled: this.isDisabled(item)
    };
  }

  pick(item: AutocompleteItem): void {
    if (!this.isDisabled(item)) {
      this.picked.emit(item);
    }
  }
}
