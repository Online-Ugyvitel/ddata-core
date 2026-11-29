import { A11yModule } from '@angular/cdk/a11y';
import { OverlayModule } from '@angular/cdk/overlay';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { DdataUiCommonModule } from '@netdjw/ddata-ui-common';
import { ColorPickerComponent, ColorPickerDirective } from 'ngx-color-picker';

import { DdataAutocompleteComponent } from './components/autocomplete/autocomplete.component';
import { DdataAutocompletePanelComponent } from './components/autocomplete/autocomplete-panel/autocomplete-panel.component';
import { DdataCalendarPanelComponent } from './components/calendar-panel/calendar-panel.component';
import { DdataInputCheckboxComponent } from './components/checkbox/checkbox.component';
import { DdataInputColorComponent } from './components/color/color-input.component';
import { DdataInputDateComponent } from './components/date/date-input.component';
import { DdataDatePickerPanelComponent } from './components/date/date-picker-panel/date-picker-panel.component';
import { DdataInputDateRangeComponent } from './components/date-range/date-range-input.component';
import { DdataDateRangePanelComponent } from './components/date-range/date-range-panel/date-range-panel.component';
import { DdataInputComponent } from './components/input/input.component';
import { DdataInputSearchComponent } from './components/search/search.component';
import { DdataAutocompleteSelectComponent } from './components/select/autocomplete-select/autocomplete-select.component';
import { DdataMultipleSelectDialogComponent } from './components/select/multiple-select/dialog/multiple-select-dialog.component';
import { DdataMultipleSelectComponent } from './components/select/multiple-select/multiple-select.component';
import { DdataSelectComponent } from './components/select/select.component';
import { DdataSimpleSelectComponent } from './components/select/simple-select/simple-select.component';
import { DdataTextareaComponent } from './components/textarea/textarea.component';
import { DdataInputTimeComponent } from './components/time/time-input.component';
import { DdataTimePanelComponent } from './components/time-panel/time-panel.component';
import { CharacterCounterComponent } from './components/character-counter/character-counter.component';
import { WordCounterComponent } from './components/word-counter/word-counter.component';
import { AutocompleteBoxComponent } from './components/autocomplete-box/autocomplete-box.component';
import { MultilanguageNameComponent } from './components/multilanguage-name/multilanguage-name.component';
import { PasswordStrengthOMeterComponent } from './components/password-strength-o-meter/password-strength-o-meter.component';
import { DescriptionPipe } from './pipes/description/description.pipe';

@NgModule({
  declarations: [
    DdataAutocompleteComponent,
    DdataAutocompletePanelComponent,
    DdataCalendarPanelComponent,
    DdataDatePickerPanelComponent,
    DdataDateRangePanelComponent,
    DdataInputCheckboxComponent,
    DdataInputColorComponent,
    DdataInputComponent,
    DdataInputDateComponent,
    DdataInputDateRangeComponent,
    DdataInputSearchComponent,
    DdataInputTimeComponent,
    DdataTimePanelComponent,
    DdataSelectComponent,
    DdataTextareaComponent,
    DdataSimpleSelectComponent,
    DdataAutocompleteSelectComponent,
    DdataMultipleSelectComponent,
    DdataMultipleSelectDialogComponent,
    CharacterCounterComponent,
    WordCounterComponent,
    AutocompleteBoxComponent,
    MultilanguageNameComponent,
    PasswordStrengthOMeterComponent,
    DescriptionPipe
  ],
  imports: [
    // Angular modules
    CommonModule,
    FormsModule,

    // Third-party modules
    FontAwesomeModule,
    OverlayModule,
    A11yModule,

    // Third-party standalone components (v20.0.0+)
    ColorPickerComponent,
    ColorPickerDirective,

    // Internal modules
    DdataUiCommonModule
  ],
  exports: [
    DdataAutocompleteComponent,
    DdataCalendarPanelComponent,
    DdataInputCheckboxComponent,
    DdataInputColorComponent,
    DdataInputComponent,
    DdataInputDateComponent,
    DdataInputDateRangeComponent,
    DdataInputSearchComponent,
    DdataInputTimeComponent,
    DdataTimePanelComponent,
    DdataSelectComponent,
    DdataTextareaComponent,
    DdataSimpleSelectComponent,
    DdataAutocompleteSelectComponent,
    DdataMultipleSelectComponent,
    DdataMultipleSelectDialogComponent,
    CharacterCounterComponent,
    AutocompleteBoxComponent,
    MultilanguageNameComponent,
    PasswordStrengthOMeterComponent,
    DescriptionPipe
  ]
})
export class DdataUiInputModule {}
