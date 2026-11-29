import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostBinding,
  Inject,
  Input,
  Optional,
  Output
} from '@angular/core';
import {
  faCircleInfo,
  faInbox,
  faMagnifyingGlass,
  IconDefinition
} from '@fortawesome/free-solid-svg-icons';
import { ModuleConfigurationInterface } from '../../models/module-configuration/module-configuration.interface';
import { noDataText, NoDataTextType } from '../../i18n/no-data.lang';

/** The variants of the `dd-no-data` empty state. */
export type NoDataVariant = 'no-results' | 'first-use' | 'not-found' | 'inline';

/** One suggestion chip of the `dd-no-data` empty state. */
export interface NoDataSuggestionInterface {
  label: string;
  count?: number;
}

/** The heading levels the `dd-no-data` title can be rendered at. */
export type NoDataHeadingLevel = 2 | 3 | 4;
const variants: ReadonlyArray<string> = ['no-results', 'first-use', 'not-found', 'inline'];
const defaultVariant: NoDataVariant = 'no-results';
const defaultHeadingLevel: NoDataHeadingLevel = 3;

/** The deterministic default icon of each variant. */
export const noDataVariantIcons: Readonly<Record<NoDataVariant, IconDefinition>> = {
  'no-results': faMagnifyingGlass,
  'first-use': faInbox,
  'not-found': faMagnifyingGlass,
  inline: faCircleInfo
};

/**
 * Empty state: an icon circle, a title, a short description, suggestion chips and a place for
 * 2-3 action buttons (`[ddNoDataActions]`, the primary one last) and for free content above them
 * (`[ddNoDataContent]`).
 *
 * The legacy API keeps working: when `title` is empty, the `sentence` or the
 * "{article} {text} {no data}." sentence is shown in the place of the title.
 */
@Component({
  selector: 'dd-no-data',
  templateUrl: './no-data.component.html',
  styleUrls: ['./no-data.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class DdataUiNoDataComponent {
  /** Legacy API: the full sentence shown in the place of the title when `title` is empty. */
  @Input() sentence = '';

  /** The title of the empty state, rendered as a real heading at `headingLevel`. */
  @Input() title = '';

  /** One or two sentences: where the system searched and where there may be results instead. */
  @Input() description = '';

  /** Suggestion chips (at most about 5); a click emits `suggestionSelected`. */
  @Input() suggestions: Array<NoDataSuggestionInterface> = [];

  /** A fixed icon; `null` means the default icon of the `variant`. */
  @Input() icon: IconDefinition | null = null;

  /** Emits the clicked suggestion chip. */
  @Output() readonly suggestionSelected: EventEmitter<NoDataSuggestionInterface> =
    new EventEmitter();

  /**
   * The `title` input must not leave a native `title` attribute (a tooltip) on the host element.
   */
  @HostBinding('attr.title') readonly hostTitle: null = null;

  private readonly config: ModuleConfigurationInterface;

  i18n: NoDataTextType;
  article: string;

  // tslint:disable-next-line: variable-name
  _text: string;

  // tslint:disable-next-line: variable-name
  _variant: NoDataVariant = defaultVariant;

  // tslint:disable-next-line: variable-name
  _headingLevel: NoDataHeadingLevel = defaultHeadingLevel;

  constructor(@Optional() @Inject('config') config?: ModuleConfigurationInterface | null) {
    this.config = config ?? { lang: 'en' };
    this.i18n = noDataText[this.config.lang] ?? noDataText.en;
    this.article = this.i18n.article_vowel.label;
  }

  /**
   * Legacy API: the subject of the "{article} {text} {no data}." sentence shown in the place of
   * the title when `title` and `sentence` are empty.
   */
  @Input() set text(value: string) {
    this._text = value;

    if (this.config.lang === 'hu' && /^[aáeéiíoóöőuúüűAÁEÉIÍOÓÖŐUÚÜŰ]/.test(value ?? '')) {
      this.article = this.i18n.article_consonant.label;
    }
  }

  /** The variant; an unknown value gives the `no-results` appearance. */
  @Input() set variant(value: NoDataVariant | null | undefined) {
    this._variant = value && variants.includes(value) ? value : defaultVariant;
  }

  get variant(): NoDataVariant {
    return this._variant;
  }

  /** The level of the title heading (`h2`, `h3` or `h4`); any other value gives `h3`. */
  @Input() set headingLevel(value: NoDataHeadingLevel | null | undefined) {
    const level = Number(value);

    this._headingLevel = level === 2 || level === 4 ? level : defaultHeadingLevel;
  }

  get headingLevel(): NoDataHeadingLevel {
    return this._headingLevel;
  }

  /** The drawn icon: the `icon` input or the default icon of the variant. */
  get resolvedIcon(): IconDefinition {
    return this.icon ?? noDataVariantIcons[this._variant];
  }

  /** The heading text: the `title`, or the legacy sentence when the title is empty. */
  get heading(): string {
    if (this.title) {
      return this.title;
    }

    if (this.sentence) {
      return this.sentence;
    }

    return `${this.article} ${this._text ?? ''} ${this.i18n.no_data.label}.`;
  }

  selectSuggestion(suggestion: NoDataSuggestionInterface): void {
    this.suggestionSelected.emit(suggestion);
  }
}
