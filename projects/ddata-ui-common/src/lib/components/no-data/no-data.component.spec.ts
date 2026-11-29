import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  faCircleInfo,
  faInbox,
  faMagnifyingGlass,
  faStar,
  IconDefinition
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import {
  DdataUiNoDataComponent,
  noDataVariantIcons,
  NoDataHeadingLevel,
  NoDataSuggestionInterface,
  NoDataVariant
} from './no-data.component';
import { DdataUiCommonModule } from '../../ddata-ui-common.module';

@Component({
  template: `
    <dd-no-data
      [variant]="variant()"
      [title]="title()"
      [description]="description()"
      [suggestions]="suggestions()"
      (suggestionSelected)="selected.push($event)"
    >
      <button ddNoDataActions type="button" class="btn secondary-action">Keresés törlése</button>
      <button ddNoDataActions type="button" class="btn primary-action">Új űrlap</button>
    </dd-no-data>
  `,
  imports: [DdataUiCommonModule]
})
class HostComponent {
  readonly variant = signal<NoDataVariant>('no-results');
  readonly title = signal('');
  readonly description = signal('');
  readonly suggestions = signal<Array<NoDataSuggestionInterface> | null>([]);
  readonly selected: Array<NoDataSuggestionInterface> = [];
}

@Component({
  template: `
    <dd-no-data variant="first-use" title="Még nincs űrlapod" [headingLevel]="2">
      <div ddNoDataContent class="template-cards">Sablonok</div>
      <button ddNoDataActions type="button" class="btn primary-action">Új űrlap</button>
    </dd-no-data>
  `,
  imports: [DdataUiCommonModule]
})
class StaticHostComponent {}

@Component({
  template: `<dd-no-data [text]="text"></dd-no-data>`,
  imports: [DdataUiCommonModule]
})
class LegacyHostComponent {
  text = 'fotóalbum';
}
const iconName = (element: HTMLElement): string | null =>
  element.querySelector('.dd-no-data__icon svg')?.getAttribute('data-icon') ?? null;

describe('DdataUiNoDataComponent', () => {
  let component: DdataUiNoDataComponent;
  let fixture: ComponentFixture<DdataUiNoDataComponent>;

  describe('with default English config', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        declarations: [DdataUiNoDataComponent],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();

      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should be created', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with English i18n', () => {
      expect(component.i18n).toBeDefined();
      expect(component.i18n.article_vowel.label).toBe('The');
      expect(component.i18n.article_consonant.label).toBe('The');
    });

    it('should set article to vowel article by default', () => {
      expect(component.article).toBe('The');
    });

    it('should have empty sentence by default', () => {
      expect(component.sentence).toBe('');
    });

    it('should have the documented defaults of the new inputs', () => {
      expect(component.variant).toBe('no-results');
      expect(component.icon).toBeNull();
      expect(component.title).toBe('');
      expect(component.description).toBe('');
      expect(component.suggestions).toEqual([]);
      expect(component.headingLevel).toBe(3);
    });

    it('should set _text when text input is set', () => {
      component.text = 'test text';

      expect(component._text).toBe('test text');
    });

    it('should maintain vowel article for English language when text is set', () => {
      component.text = 'apple';

      expect(component.article).toBe('The');
    });

    it('should not keep a random icon list', () => {
      expect((component as unknown as Record<string, unknown>)['icons']).toBeUndefined();
      expect((component as unknown as Record<string, unknown>)['randomIcon']).toBeUndefined();
    });

    it('should not set a title attribute on the host', () => {
      expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
    });
  });

  describe('deterministic icon', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        declarations: [DdataUiNoDataComponent],
        imports: [FontAwesomeModule]
      }).compileComponents();
    });

    it('should not call Math.random', () => {
      const random = vi.spyOn(Math, 'random');

      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      fixture.detectChanges();

      expect(random).not.toHaveBeenCalled();
      random.mockRestore();
    });

    it('should draw the same icon on every creation with the same inputs', () => {
      const icons = [1, 2, 3, 4, 5].map(() => {
        const created = TestBed.createComponent(DdataUiNoDataComponent);

        created.componentRef.setInput('variant', 'first-use');
        created.detectChanges();

        return created.componentInstance.resolvedIcon;
      });

      expect(new Set(icons).size).toBe(1);
      expect(icons[0]).toBe(faInbox);
    });

    it.each([
      ['no-results', faMagnifyingGlass],
      ['first-use', faInbox],
      ['not-found', faMagnifyingGlass],
      ['inline', faCircleInfo]
    ] as Array<[NoDataVariant, IconDefinition]>)(
      'should use the default icon of the %s variant',
      (variant, icon) => {
        fixture = TestBed.createComponent(DdataUiNoDataComponent);
        fixture.componentRef.setInput('variant', variant);
        fixture.detectChanges();

        expect(fixture.componentInstance.resolvedIcon).toBe(icon);
        expect(noDataVariantIcons[variant]).toBe(icon);
        expect(iconName(fixture.nativeElement)).toBe(icon.iconName);
      }
    );

    it('should prefer the icon input over the variant default', () => {
      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      fixture.componentRef.setInput('variant', 'first-use');
      fixture.componentRef.setInput('icon', faStar);
      fixture.detectChanges();

      expect(fixture.componentInstance.resolvedIcon).toBe(faStar);
      expect(iconName(fixture.nativeElement)).toBe('star');
    });

    it('should hide the icon from assistive technology', () => {
      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      fixture.detectChanges();
      const icon = fixture.nativeElement.querySelector('.dd-no-data__icon');

      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });

  describe('variant and headingLevel normalisation', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        declarations: [DdataUiNoDataComponent],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();

      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      component = fixture.componentInstance;
    });

    it('should fall back to no-results for an unknown variant', () => {
      fixture.componentRef.setInput('variant', 'unknown');
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.dd-no-data');

      expect(component.variant).toBe('no-results');
      expect(component.resolvedIcon).toBe(faMagnifyingGlass);
      expect(container.classList).toContain('dd-no-data--no-results');
      expect(container.getAttribute('data-variant')).toBe('no-results');
    });

    it('should fall back to no-results for a null or undefined variant', () => {
      component.variant = null;

      expect(component.variant).toBe('no-results');

      component.variant = undefined;

      expect(component.variant).toBe('no-results');
    });

    it('should keep the base class next to the variant class', () => {
      fixture.componentRef.setInput('variant', 'not-found');
      fixture.detectChanges();
      const container = fixture.nativeElement.querySelector('.dd-no-data');

      expect(container.classList).toContain('dd-no-data');
      expect(container.classList).toContain('dd-no-data--not-found');
    });

    it.each([
      [2, 'H2'],
      [3, 'H3'],
      [4, 'H4']
    ] as Array<[NoDataHeadingLevel, string]>)(
      'should render the title as a level %s heading',
      (level, tag) => {
        fixture.componentRef.setInput('title', 'Cím');
        fixture.componentRef.setInput('headingLevel', level);
        fixture.detectChanges();
        const heading = fixture.nativeElement.querySelector('.dd-no-data__title');

        expect(heading.tagName).toBe(tag);
        expect(heading.textContent.trim()).toBe('Cím');
      }
    );

    it('should fall back to h3 for an unsupported heading level', () => {
      fixture.componentRef.setInput('headingLevel', 6);
      fixture.detectChanges();

      expect(component.headingLevel).toBe(3);
      expect(fixture.nativeElement.querySelector('.dd-no-data__title').tagName).toBe('H3');

      component.headingLevel = null;

      expect(component.headingLevel).toBe(3);
    });

    it('should accept the heading level given as a string attribute', () => {
      component.headingLevel = '4' as unknown as NoDataHeadingLevel;

      expect(component.headingLevel).toBe(4);
    });
  });

  describe('with a host component', () => {
    let hostFixture: ComponentFixture<HostComponent>;
    let host: HostComponent;
    let element: HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [HostComponent]
      }).compileComponents();

      hostFixture = TestBed.createComponent(HostComponent);
      host = hostFixture.componentInstance;
      element = hostFixture.nativeElement;
    });

    it('should render the first-use variant with title, icon and projected action', () => {
      host.variant.set('first-use');
      host.title.set('Még nincs űrlapod');
      hostFixture.detectChanges();
      const heading = element.querySelector('h3');

      expect(heading.textContent.trim()).toBe('Még nincs űrlapod');
      expect(iconName(element)).toBe(faInbox.iconName);
      expect(element.querySelector('.dd-no-data__actions .primary-action')).not.toBeNull();
      expect(element.querySelector('.dd-no-data__actions .secondary-action')).not.toBeNull();
    });

    it('should keep the order of the projected actions (primary last)', () => {
      hostFixture.detectChanges();
      const actions = element.querySelectorAll('.dd-no-data__actions button');

      expect(actions.length).toBe(2);
      expect(actions[1].classList).toContain('primary-action');
    });

    it('should not leave the title attribute on the host element', () => {
      host.title.set('Még nincs űrlapod');
      hostFixture.detectChanges();

      expect(element.querySelector('dd-no-data').hasAttribute('title')).toBe(false);
    });

    it('should give different texts to the no-results and first-use variants', () => {
      host.variant.set('no-results');
      host.title.set('Nincs „nyári tábor” nevű űrlap');
      host.description.set('Az összes nyelv 9 űrlapjának nevében és azonosítójában kerestünk.');
      hostFixture.detectChanges();

      expect(element.querySelector('h3').textContent).toContain('nyári tábor');
      expect(element.querySelector('.dd-no-data__description').textContent).toContain(
        '9 űrlapjának'
      );

      host.variant.set('first-use');
      host.title.set('Még nincs űrlapod');
      host.description.set('Hozd létre az elsőt.');
      hostFixture.detectChanges();

      expect(element.querySelector('h3').textContent.trim()).toBe('Még nincs űrlapod');
      expect(element.querySelector('.dd-no-data__description').textContent.trim()).toBe(
        'Hozd létre az elsőt.'
      );
    });

    it('should not render the description when it is empty', () => {
      hostFixture.detectChanges();

      expect(element.querySelector('.dd-no-data__description')).toBeNull();
    });

    it('should put the heading and the description into a polite status region', () => {
      host.title.set('Nincs találat');
      host.description.set('Leírás');
      hostFixture.detectChanges();
      const status = element.querySelector('[role="status"]');

      expect(status).not.toBeNull();
      expect(status.getAttribute('aria-live')).toBe('polite');
      expect(status.querySelector('h3').textContent.trim()).toBe('Nincs találat');
      expect(status.querySelector('.dd-no-data__description').textContent.trim()).toBe('Leírás');
      expect(status.querySelector('button')).toBeNull();
    });

    it('should render no chip list for empty suggestions', () => {
      host.suggestions.set([]);
      hostFixture.detectChanges();

      expect(element.querySelector('.dd-no-data__suggestions')).toBeNull();
    });

    it('should render no chip list when suggestions is null', () => {
      host.suggestions.set(null);
      hostFixture.detectChanges();

      expect(element.querySelector('.dd-no-data__suggestions')).toBeNull();
    });

    it('should render the suggestion chips as buttons with the optional count', () => {
      host.suggestions.set([
        { label: '#olvasótábor', count: 4 },
        { label: '#tábor' },
        { label: '#nulla', count: 0 }
      ]);
      hostFixture.detectChanges();
      const chips = element.querySelectorAll<HTMLButtonElement>('.dd-no-data__chip');

      expect(chips.length).toBe(3);
      chips.forEach((chip) => {
        expect(chip.tagName).toBe('BUTTON');
        expect(chip.type).toBe('button');
      });
      expect(chips[0].querySelector('.dd-no-data__chip-label').textContent.trim()).toBe(
        '#olvasótábor'
      );
      expect(chips[0].querySelector('.dd-no-data__chip-count').textContent.trim()).toBe('4');
      expect(chips[1].querySelector('.dd-no-data__chip-count')).toBeNull();
      expect(chips[2].querySelector('.dd-no-data__chip-count').textContent.trim()).toBe('0');
    });

    it('should render all of 6 chips', () => {
      host.suggestions.set(['a', 'b', 'c', 'd', 'e', 'f'].map((label) => ({ label })));
      hostFixture.detectChanges();

      expect(element.querySelectorAll('.dd-no-data__chip').length).toBe(6);
    });

    it('should emit suggestionSelected with the clicked item', () => {
      const suggestion = { label: '#olvasótábor', count: 4 };

      host.suggestions.set([{ label: '#tábor' }, suggestion]);
      hostFixture.detectChanges();

      element.querySelectorAll<HTMLButtonElement>('.dd-no-data__chip')[1].click();

      expect(host.selected).toEqual([suggestion]);
      expect(host.selected[0]).toBe(suggestion);
    });

    it('should keep the focus order chips first, then the action buttons', () => {
      host.suggestions.set([{ label: '#a' }, { label: '#b' }]);
      hostFixture.detectChanges();
      const buttons = Array.from(element.querySelectorAll('button'));

      expect(buttons.map((button) => button.textContent.trim())).toEqual([
        '#a',
        '#b',
        'Keresés törlése',
        'Új űrlap'
      ]);
      buttons.forEach((button) => expect(button.tabIndex).toBe(0));
    });

    it('should render the inline variant with its class', () => {
      host.variant.set('inline');
      host.title.set('Nincs megjegyzés');
      hostFixture.detectChanges();

      expect(element.querySelector('.dd-no-data').classList).toContain('dd-no-data--inline');
      expect(iconName(element)).toBe(faCircleInfo.iconName);
    });
  });

  describe('with static attributes and projected content', () => {
    let hostFixture: ComponentFixture<StaticHostComponent>;
    let element: HTMLElement;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [StaticHostComponent]
      }).compileComponents();

      hostFixture = TestBed.createComponent(StaticHostComponent);
      element = hostFixture.nativeElement;
      hostFixture.detectChanges();
    });

    it('should render the static title at the given heading level', () => {
      expect(element.querySelector('h2').textContent.trim()).toBe('Még nincs űrlapod');
      expect(element.querySelector('h3')).toBeNull();
      expect(iconName(element)).toBe(faInbox.iconName);
    });

    it('should not leave the static title attribute (a tooltip) on the host element', () => {
      expect(element.querySelector('dd-no-data').hasAttribute('title')).toBe(false);
    });

    it('should project the free content above the actions', () => {
      const content = element.querySelector('.dd-no-data__content .template-cards');
      const action = element.querySelector('.dd-no-data__actions .primary-action');

      expect(content).not.toBeNull();
      expect(action).not.toBeNull();
      expect(
        content.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });
  });

  describe('styles', () => {
    const styles = (): string =>
      ((DdataUiNoDataComponent as unknown as { ɵcmp: { styles: Array<string> } }).ɵcmp.styles ?? [])
        .join('\n')
        .replace(/\s+/g, '')
        .replace(/%NS%/g, '');

    it('should use the design tokens with Bootstrap fallbacks', () => {
      const css = styles();

      expect(css).toContain('padding:var(--dcms-space-3,3rem)var(--dcms-space-1-5,1.5rem)');
      expect(css).toContain('border:1pxsolidvar(--bs-border-color');
      expect(css).toContain('border-radius:0.625rem');
      expect(css).toContain('width:var(--dcms-space-3,3rem)');
      expect(css).toContain('font-size:var(--dcms-size-icon-xl,1.5rem)');
      expect(css).toContain('font-size:var(--dcms-font-size-xl,1rem)');
      expect(css).toContain('font-weight:600');
      expect(css).toContain('max-width:32.5rem');
      expect(css).toContain('border:1pxdashedvar(--dcms-control-border');
    });

    it('should not use fixed hex colours in the component rules', () => {
      // The shared focus-ring mixin carries the only (fallback) hex value.
      const css = styles().replace(/outline:[^;}]*/g, '');

      expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    });
  });

  describe('with Hungarian config', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        declarations: [DdataUiNoDataComponent],
        schemas: [NO_ERRORS_SCHEMA],
        providers: [{ provide: 'config', useValue: { lang: 'hu' } }]
      }).compileComponents();

      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should initialize with Hungarian i18n', () => {
      expect(component.i18n).toBeDefined();
      expect(component.i18n.article_vowel.label).toBe('A');
      expect(component.i18n.article_consonant.label).toBe('Az');
    });

    it('should set article to vowel article by default', () => {
      expect(component.article).toBe('A');
    });

    it('should keep vowel article for text starting with vowel', () => {
      component.text = 'alma';

      expect(component.article).toBe('Az');
    });

    it('should set consonant article for text starting with consonant', () => {
      component.text = 'kutya';

      expect(component.article).toBe('A');
    });

    it('should keep vowel article for text starting with accented vowel', () => {
      component.text = 'árvíz';

      expect(component.article).toBe('Az');
    });

    it('should keep vowel article for text starting with uppercase vowel', () => {
      component.text = 'Alma';

      expect(component.article).toBe('Az');
    });

    it('should keep vowel article for text starting with uppercase accented vowel', () => {
      component.text = 'Árva';

      expect(component.article).toBe('Az');
    });

    it('should set consonant article for text starting with consonant (uppercase)', () => {
      component.text = 'Kutya';

      expect(component.article).toBe('A');
    });

    it('should handle all Hungarian vowels correctly', () => {
      const vowels = ['a', 'á', 'e', 'é', 'i', 'í', 'o', 'ó', 'ö', 'ő', 'u', 'ú', 'ü', 'ű'];

      vowels.forEach((vowel) => {
        component.text = `${vowel}test`;

        expect(component.article).toBe('Az');
      });
    });

    it('should handle all Hungarian uppercase vowels correctly', () => {
      const vowels = ['A', 'Á', 'E', 'É', 'I', 'Í', 'O', 'Ó', 'Ö', 'Ő', 'U', 'Ú', 'Ü', 'Ű'];

      vowels.forEach((vowel) => {
        component.text = `${vowel}test`;

        expect(component.article).toBe('Az');
      });
    });

    it('should handle text not starting with vowel correctly', () => {
      component.text = 'berakás';

      expect(component.article).toBe('A');
    });

    it('should handle empty text correctly', () => {
      component.text = '';

      expect(component._text).toBe('');
      // Article should remain at default vowel article
      expect(component.article).toBe('A');
    });

    it('should handle text starting with numbers correctly', () => {
      component.text = '123 teszt';

      expect(component.article).toBe('A');
    });

    it('should handle text starting with special characters correctly', () => {
      component.text = '@mention';

      expect(component.article).toBe('A');
    });
  });

  describe('legacy text and sentence API', () => {
    it('should show the Hungarian legacy sentence in the place of the title', () => {
      TestBed.configureTestingModule({
        imports: [LegacyHostComponent],
        providers: [{ provide: 'config', useValue: { lang: 'hu' } }],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();
      const hostFixture = TestBed.createComponent(LegacyHostComponent);

      hostFixture.detectChanges();
      const heading = hostFixture.nativeElement.querySelector('h3');

      expect(heading.textContent.trim()).toBe('A fotóalbum listában jelenleg nincsenek adatok.');
    });

    it('should use the "az" article for a text starting with a vowel', () => {
      TestBed.configureTestingModule({
        imports: [LegacyHostComponent],
        providers: [{ provide: 'config', useValue: { lang: 'hu' } }],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();
      const hostFixture = TestBed.createComponent(LegacyHostComponent);

      hostFixture.componentInstance.text = 'ügy';
      hostFixture.detectChanges();

      expect(hostFixture.nativeElement.querySelector('h3').textContent.trim()).toBe(
        'Az ügy listában jelenleg nincsenek adatok.'
      );
    });

    it('should show the English legacy sentence with config.lang en', () => {
      TestBed.configureTestingModule({
        imports: [LegacyHostComponent],
        providers: [{ provide: 'config', useValue: { lang: 'en' } }],
        schemas: [NO_ERRORS_SCHEMA]
      }).compileComponents();
      const hostFixture = TestBed.createComponent(LegacyHostComponent);

      hostFixture.componentInstance.text = 'file';
      hostFixture.detectChanges();

      expect(hostFixture.nativeElement.querySelector('h3').textContent.trim()).toBe(
        'The file list does not contains element.'
      );
    });

    describe('on the bare component', () => {
      beforeEach(() => {
        TestBed.configureTestingModule({
          declarations: [DdataUiNoDataComponent],
          schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(DdataUiNoDataComponent);
        component = fixture.componentInstance;
      });

      it('should show the sentence input when the title is empty', () => {
        fixture.componentRef.setInput('sentence', 'Egyedi mondat.');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('h3').textContent.trim()).toBe('Egyedi mondat.');
      });

      it('should prefer the title over the sentence and the text', () => {
        fixture.componentRef.setInput('sentence', 'Egyedi mondat.');
        fixture.componentRef.setInput('text', 'file');
        fixture.componentRef.setInput('title', 'Új cím');
        fixture.detectChanges();

        expect(component.heading).toBe('Új cím');
        expect(fixture.nativeElement.textContent).not.toContain('Egyedi mondat.');
      });

      it('should render the legacy sentence without text like before', () => {
        fixture.detectChanges();

        expect(component.heading).toBe('The  list does not contains element.');
      });

      it('should set sentence property', () => {
        component.sentence = 'Custom sentence';

        expect(component.sentence).toBe('Custom sentence');
      });

      it('should allow empty sentence', () => {
        component.sentence = '';

        expect(component.sentence).toBe('');
      });
    });
  });

  describe('text setter edge cases', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        declarations: [DdataUiNoDataComponent],
        schemas: [NO_ERRORS_SCHEMA],
        providers: [{ provide: 'config', useValue: { lang: 'hu' } }]
      }).compileComponents();

      fixture = TestBed.createComponent(DdataUiNoDataComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should handle null/undefined text gracefully in Hungarian', () => {
      // Testing with undefined
      component.text = undefined;

      expect(component._text).toBeUndefined();

      // Testing with null
      component.text = null;

      expect(component._text).toBeNull();
    });

    it('should handle single character Hungarian vowels', () => {
      component.text = 'a';

      expect(component.article).toBe('Az');

      component.text = 'á';

      expect(component.article).toBe('Az');
    });

    it('should handle single character Hungarian consonants', () => {
      component.text = 'b';

      expect(component.article).toBe('A');

      component.text = 'c';

      expect(component.article).toBe('A');
    });
  });

  describe('constructor', () => {
    it('should not throw without the optional config token', () => {
      expect(() => new DdataUiNoDataComponent()).not.toThrow();
      expect(new DdataUiNoDataComponent().article).toBe('The');
    });

    it('should fall back to English for a null config', () => {
      expect(new DdataUiNoDataComponent(null).i18n.no_data.label).toBe(
        'list does not contains element'
      );
    });

    it('should fall back to English for an unknown config language', () => {
      const created = new DdataUiNoDataComponent({ lang: 'de' as 'en' });

      expect(created.i18n.article_vowel.label).toBe('The');
    });
  });
});
