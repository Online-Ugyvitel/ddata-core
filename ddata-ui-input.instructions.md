# DData UI Input - AI Agent Instructions

## Overview

`@netdjw/ddata-ui-input` is an Angular library that provides a comprehensive suite of form input components designed to work seamlessly with the `@netdjw/ddata-core` ecosystem. It eliminates the need to build custom input components from scratch by providing battle-tested, feature-rich components with consistent APIs, built-in validation, and standardized UI patterns.

## Why Use DData UI Input Instead of Custom Implementation?

### 1. **Eliminates Repetitive Component Development**

Almost every Angular project needs to handle different types of input fields (text, date, time, select, textarea, checkboxes, color pickers). Without ddata-ui-input, you would need to:

**Without ddata-ui-input (Custom Implementation):**
```typescript
// You'd need to create this for EVERY input type
@Component({
  template: `
    <div class="form-group">
      <label [for]="fieldId">{{ fieldLabel }}</label>
      <input 
        [id]="fieldId"
        [type]="inputType"
        [value]="currentValue"
        [disabled]="isDisabled"
        (input)="onInputChange($event)"
        (blur)="onFieldBlur()"
        class="form-control">
      <div *ngIf="hasError" class="text-danger">{{ errorMessage }}</div>
      <div *ngIf="showCounter">{{ characterCount }}/{{ maxLength }}</div>
    </div>
  `
})
export class CustomTextInputComponent {
  @Input() model: any;
  @Input() field: string;
  @Input() inputType = 'text';
  @Input() isDisabled = false;
  @Input() maxLength = 255;
  @Input() showCounter = false;
  
  fieldId: string;
  fieldLabel: string;
  currentValue: any;
  hasError: boolean;
  errorMessage: string;
  characterCount: number;
  
  ngOnInit() {
    // Manual initialization logic
    this.fieldId = this.generateId();
    this.fieldLabel = this.extractLabel();
    this.currentValue = this.model[this.field];
    this.validateField();
  }
  
  onInputChange(event: any) {
    // Manual value handling
    this.currentValue = event.target.value;
    this.model[this.field] = this.currentValue;
    this.validateField();
    this.updateCharacterCount();
  }
  
  validateField() {
    // Manual validation logic - you'd need to implement this
    // for every field type and validation rule
  }
  
  extractLabel() {
    // Manual field metadata extraction
  }
  
  generateId() {
    // Manual ID generation
  }
  
  // Repeat this entire process for date inputs, select inputs, 
  // textareas, checkboxes, time inputs, color inputs...
}
```

**With ddata-ui-input (One Line Solution):**
```typescript
// Single line covers ALL the complexity above
<dd-input [model]="userModel" field="name"></dd-input>
<dd-input-date [model]="userModel" field="birthDate"></dd-input-date>
<dd-select [model]="userModel" field="countryId" [items]="countries"></dd-select>
<dd-textarea [model]="userModel" field="bio"></dd-textarea>
<dd-input-checkbox [model]="userModel" field="isActive"></dd-input-checkbox>
```

### 2. **Prevents Common UI/UX Inconsistencies**

**Problem:** Custom components often lead to inconsistent user experience across the application:
- Different styling patterns
- Inconsistent validation feedback
- Varying loading states
- Different error message formats
- Inconsistent accessibility features

**Solution:** ddata-ui-input provides unified UI patterns:
```typescript
// All components follow the same styling and behavior patterns
<dd-input [model]="model" field="name" [maxLength]="50" [enableCharacterCounter]="true"></dd-input>
<dd-textarea [model]="model" field="description" [maxLength]="500" [enableCharacterCounter]="true"></dd-textarea>
// Both automatically show "45/50" style counters, validation errors in same format, etc.
```

### 3. **Automatic Integration with ddata-core Validation**

**Without ddata-ui-input:** You'd need to manually integrate validation for every field:
```typescript
onInputChange() {
  // Manual validation for each component
  const validationService = new ValidatorService();
  const rules = this.model.validationRules[this.field];
  const isValid = validationService.validate(this.model[this.field], rules);
  
  if (!isValid) {
    this.hasError = true;
    this.errorMessage = this.generateErrorMessage(rules);
  } else {
    this.hasError = false;
    this.model.validationErrors = this.model.validationErrors.filter(e => e.field !== this.field);
  }
}
```

**With ddata-ui-input:** Validation is automatic and consistent:
```typescript
// Validation happens automatically based on model.validationRules
export class User extends BaseModel {
  validationRules = {
    name: ['required', 'min:2', 'max:50'],
    email: ['required', 'email'],
    age: ['required', 'integer', 'between:18,100']
  };
}

// All components automatically validate and show errors
<dd-input [model]="user" field="name"></dd-input>  <!-- Auto validates: required, min:2, max:50 -->
<dd-input [model]="user" field="email" type="email"></dd-input>  <!-- Auto validates: required, email -->
<dd-input [model]="user" field="age" type="number"></dd-input>  <!-- Auto validates: required, integer, between:18,100 -->
```

## How It Helps Avoid Common Errors

### 1. **Prevents Undefined/Null Reference Errors**

**Common Problem in Custom Components:**
```typescript
// This often crashes with "Cannot read property 'label' of undefined"
displayLabel = this.model.fields[this.field].label;

// This crashes with "Cannot read property 'length' of undefined"  
characterCount = this.model[this.field].length;
```

**How ddata-ui-input Solves This:**
```typescript
// InputHelperService safely extracts field metadata with fallbacks
export class InputHelperService {
  getLabel(model: BaseModelInterface & FieldsInterface, field: string): string {
    return model?.fields?.[field]?.label || field || '';  // Safe fallback chain
  }
  
  getPlaceholder(model: BaseModelInterface & FieldsInterface, field: string): string {
    return model?.fields?.[field]?.placeholder || '';  // Never undefined
  }
}

// Components use safe value access
get fieldValue(): string {
  return this.model?.[this.field] || '';  // Always returns string, never undefined
}
```

### 2. **Eliminates Type Conversion Errors**

**Common Problem:**
```typescript
// User enters "abc" in a number field
this.model.age = event.target.value;  // age becomes string "abc"
const doubled = this.model.age * 2;   // NaN result breaks calculations
```

**ddata-ui-input Solution:**
```typescript
// Components automatically handle type conversion based on field type
<dd-input [model]="user" field="age" type="number"></dd-input>

// Internal handling ensures proper types
validateField(): void {
  const value = this.inputElement.nativeElement.value;
  
  // Automatic type conversion based on validation rules
  if (this.hasNumericValidation()) {
    this.model[this.field] = this.isValid(value) ? Number(value) : 0;
  } else {
    this.model[this.field] = String(value);
  }
}
```

### 3. **Prevents Validation Inconsistencies**

**Common Problem:**
```typescript
// Different validation logic in different components
// Email validation in one component:
isEmailValid(email: string): boolean {
  return email.includes('@');  // Too simple
}

// Email validation in another component:
isEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);  // Different pattern
}
```

**ddata-ui-input Solution:**
```typescript
// Centralized validation through ddata-core ValidatorService
// All components use the same validation rules consistently
export class User extends BaseModel {
  validationRules = {
    email: ['required', 'email']  // Uses ddata-core's standardized email validation
  };
}

// Result: All email fields validate exactly the same way across the entire application
```

## How It Helps Avoid Reinventing the Same Thing Again

### 1. **Common UI Patterns Are Pre-Built**

Instead of implementing these patterns repeatedly:

**Character/Word Counters:**
```typescript
// You don't need to implement this in every text component
<dd-input 
  [model]="model" 
  field="title" 
  [enableCharacterCounter]="true" 
  [maxLength]="50">
</dd-input>
<!-- Automatically shows: "23/50 characters" -->

<dd-textarea 
  [model]="model" 
  field="content" 
  [enableWordCounter]="true" 
  [maxWords]="100">
</dd-textarea>
<!-- Automatically shows: "87/100 words" -->
```

**Prepend/Append Text:**
```typescript
// Built-in support for input decorations
<dd-input [model]="model" field="price" prepend="$" append="USD"></dd-input>
<!-- Renders: [$_____USD] -->

<dd-input [model]="model" field="website" prepend="https://"></dd-input>
<!-- Renders: [https://_________] -->
```

**View-Only Mode:**
```typescript
// Automatic read-only rendering
<dd-input [model]="model" field="username" [isViewOnly]="true"></dd-input>
<!-- Renders as styled div instead of input when viewing data -->
```

### 2. **Complex Component Interactions Are Solved**

**Date Picker Integration:**
```typescript
// Instead of building a calendar overlay manually
<dd-input-date [model]="event" field="startDate" format="DD/MM/YYYY"></dd-input-date>
<!-- Automatically includes:
- Calendar popup
- Date format validation  
- Locale support
- Keyboard navigation
- Accessibility features -->
```

**Multi-Mode Select Component:**
```typescript
// One component handles all selection scenarios
<dd-select mode="simple" [model]="user" field="countryId" [items]="countries"></dd-select>
<dd-select mode="multiple" [model]="user" field="skillIds" [items]="skills"></dd-select>
<dd-select mode="autocomplete" [model]="user" field="cityId" [items]="cities"></dd-select>
<!-- Each mode has different UI but consistent API -->
```

### 3. **Advanced Features Are Included**

**Search with Pagination:**
```typescript
// Real-time search with built-in debouncing and pagination
<dd-search 
  [model]="searchModel" 
  [service]="searchService"
  [pageNumber]="currentPage">
</dd-search>
<!-- Includes:
- Debounced search (prevents API spam)
- Pagination controls
- Loading states
- Error handling
- Result highlighting -->
```

## How It Relates to ddata-core Package

### **Architectural Integration**

ddata-ui-input is the **presentation layer** that sits on top of ddata-core's **data management layer**:

```
┌─────────────────────────────────────────┐
│           ddata-ui-input                │  ← Presentation Layer
│  ┌─────────────┐ ┌─────────────┐       │
│  │ dd-input    │ │ dd-select   │ ...   │
│  │ dd-textarea │ │ dd-checkbox │       │
│  └─────────────┘ └─────────────┘       │
└─────────────────┬───────────────────────┘
                  │ uses
┌─────────────────┴───────────────────────┐
│              ddata-core                 │  ← Data Management Layer
│  ┌─────────────┐ ┌─────────────┐       │
│  │ BaseModel   │ │ Validation  │       │
│  │ ProxyService│ │ LocalStorage│       │
│  └─────────────┘ └─────────────┘       │
└─────────────────────────────────────────┘
```

### **Model-Driven Architecture**

**ddata-core provides the model foundation:**
```typescript
// BaseModel from ddata-core
export class User extends BaseModel {
  readonly api_endpoint = '/api/users';
  readonly model_name = 'User';
  
  name: string;
  email: string;
  
  // Field definitions for UI components
  fields = {
    name: {
      label: 'Full Name',
      placeholder: 'Enter your full name',
      title: 'User Full Name'
    },
    email: {
      label: 'Email Address', 
      placeholder: 'your.email@example.com',
      title: 'User Email Address'
    }
  };
  
  // Validation rules for UI validation
  validationRules = {
    name: ['required', 'min:2', 'max:50'],
    email: ['required', 'email']
  };
}
```

**ddata-ui-input consumes this model structure:**
```typescript
// Components automatically use field definitions and validation rules
<dd-input [model]="user" field="name"></dd-input>
<!-- Automatically gets:
- Label: "Full Name" (from fields.name.label)
- Placeholder: "Enter your full name" (from fields.name.placeholder)  
- Validation: required, min:2, max:50 (from validationRules.name)
- Title attribute: "User Full Name" (from fields.name.title) -->
```

### **Service Integration**

**ddata-core's ValidatorService powers validation:**
```typescript
// ddata-ui-input components use ddata-core's validation engine
export class DdataInputComponent {
  validateField(): void {
    // Uses ValidatorService from ddata-core
    const isValid = this.helperService.validateField(this.model, this.field);
    
    if (isValid) {
      this.changed.emit(this.model);  // Only emit when valid
    }
  }
}
```

**ddata-core's ProxyService enables data operations:**
```typescript
// Form components can directly save using ddata-core services
export class UserFormComponent {
  user = new User();
  userProxy = new ProxyService<User>(new User());
  
  onUserNameChanged(model: User) {
    // Auto-save when field changes (if desired)
    this.userProxy.save(model).subscribe();
  }
}
```

### **Consistent Error Handling**

```typescript
// ddata-core's error handling integrates with UI components
export class User extends BaseModel {
  validationRules = {
    email: ['required', 'email']
  };
}

// When validation fails:
<dd-input [model]="user" field="email"></dd-input>
<!-- Component automatically shows validation errors from model.validationErrors -->
<!-- Error format standardized by ddata-core's ValidatorService -->
```

## Dependencies

**Core Dependencies:**
- **@netdjw/ddata-core** (^0.3.17) - **REQUIRED** - Provides BaseModel, validation, field definitions, and data management
- **@angular/common** (>=22.1.1 <23) - Angular common module for directives and pipes
- **@angular/core** (>=22.1.1 <23) - Angular core framework

**UI Enhancement Dependencies:**
- **@fortawesome/angular-fontawesome** (>=0.7.0) - Icon components (used in checkbox, buttons)
- **@fortawesome/fontawesome-svg-core** (>=1.2.30) - FontAwesome core library
- **@fortawesome/free-solid-svg-icons** (>=5.14.0) - Solid icon set (check, square, calendar, clock icons)
- **@angular/cdk** (>=22.1.1 <23) - Overlay and a11y primitives of the calendar and time panels (`PickerOverlayService`)
- **ngx-color-picker** (^20.0.0) - Advanced color picker with palettes and formats

**Utility Dependencies:**
- **@netdjw/ddata-ui-common** (^0.1.20) - Shared UI utilities and base components
- **moment** (^2.27.0) - Date/time manipulation and formatting
- **@angular/localize** (>=12.2.11) - Internationalization support
- **pluralize** (^8.0.0) - English pluralization rules (for word counters)

**Why Each Dependency Matters:**

- **@netdjw/ddata-core**: Without this, components won't have validation, field metadata, or model structure
- **FontAwesome**: Provides consistent iconography across all input components
- **@angular/cdk**: Positions the picker panels (calendar, time) in an overlay that dialogs never clip
- **ngx-color-picker**: Enables advanced color selection with RGB, HSL, HEX support  
- **moment**: Handles complex date operations and formatting consistently
- **pluralize**: Enables intelligent word counting (e.g., "1 word" vs "2 words")

## Module Import

```typescript
import { DdataUiInputModule } from '@netdjw/ddata-ui-input';

@NgModule({
  imports: [DdataUiInputModule] // NgModule-based; there is NO forRoot() and no standalone components
})
export class AppModule { }
```

**Important Configuration Notes:**
- Import `DdataCoreModule.forRoot(environment)` **before** `DdataUiInputModule` 
- Ensure FontAwesome icons are properly configured in your app module
- Bootstrap CSS must be included in your styles for proper appearance

## Common Patterns and Default Behaviors

All ddata-ui-input components follow these consistent patterns to avoid reinventing common functionality:

### **Automatic Field Metadata Extraction**

Components automatically extract field information from your model's `fields` property:

```typescript
export class User extends BaseModel {
  name: string;
  
  fields = {
    name: {
      label: 'Full Name',           // Used as field label
      title: 'User Full Name',      // Used as title attribute
      placeholder: 'Enter name',    // Used as input placeholder
      prepend: '',                  // Text before input
      append: ''                    // Text after input
    }
  };
}

// Component automatically uses this metadata
<dd-input [model]="user" field="name"></dd-input>
<!-- Renders with label "Full Name", placeholder "Enter name", etc. -->
```

**Fallback Behavior When Metadata Missing:**
- **Label**: Uses field name capitalized (e.g., "firstName" → "First Name")
- **Placeholder**: Uses empty string (no placeholder shown)
- **Title**: Uses field name
- **Prepend/Append**: Uses empty string

### **Automatic Validation Integration**

All components integrate with ddata-core's validation system:

```typescript
export class User extends BaseModel {
  validationRules = {
    email: ['required', 'email', 'max:255'],
    age: ['required', 'integer', 'between:18,100']
  };
}
```

**Validation Behavior:**
1. **Input Change**: Validation runs automatically on every input change
2. **Valid State**: `changed` event is emitted with the model
3. **Invalid State**: Error is added to `model.validationErrors`, no `changed` event
4. **Error Display**: Validation errors are automatically shown below the input
5. **Error Clearing**: Errors automatically clear when field becomes valid

### **Standard Input Properties (All Components)**

These properties work consistently across all input components:

| Property | Type | Default | Purpose |
|----------|------|---------|---------|
| `model` | `BaseModelInterface & FieldsInterface` | **Required** | The data model containing the field |
| `field` | `string` | `'isValid'` | Field name in the model to bind to |
| `disabled` | `boolean` | `false` | Disables the input component |
| `showLabel` | `boolean` | `true` | Shows/hides the field label |
| `labelClass` | `string` | `'form-label'` | CSS classes for label element |
| `inputClass` | `string` | `'form-control'` | CSS classes for input element |
| `wrapperClass` | `string` | `'dd-field'` | CSS classes for wrapper container |
| `inputBlockClass` | `string` | `'dd-field-control'` | CSS classes for the block around the `.dd-control` box |
| `inputBlockExtraClass` | `string` | `''` | Deprecated, does nothing |
| `labelText` | `string` | `''` | Override label text (ignores model.fields) |
| `helpText` | `string` | `''` | Help text under the control; falls back to `model.fields[field].help` |
| `errorText` | `string` | `''` | Error message of an invalid field; overrides `model.getFieldErrorMessage(field)` |
| `errorSuggestion` | `string` | `''` | Second sentence of the error message, after a space |
| `counterPlacement` | `'label' \| 'control'` | `'label'` | Counter in the label row (textarea: below the field) or inside the control box |
| `size` | `'md' \| 'sm'` | `'md'` | Control height 32 px / 28 px (`.dd-control-sm`) |
| `layout` | `'stacked' \| 'inline'` | `'stacked'` | `inline` (`.dd-field-inline`): label column (label, help, error) left, control right |

### **Standard Output Events (All Components)**

| Event | Type | When Emitted | Purpose |
|-------|------|--------------|---------|
| `changed` | `EventEmitter<ModelType>` | When field value changes AND passes validation | Notify parent of valid changes |

**Important:** The `changed` event only fires when validation passes. For invalid input, the event is not emitted, but the model field is still updated (allowing real-time validation feedback).

### **Form Field Skeleton Defaults**

The fields render the design's form field skeleton by default (no Bootstrap grid columns):

- **Wrapper**: `dd-field` - flex column: label row, control, help text, error message (4 px gap)
- **Label**: `form-label` - above the control, 12 px / 600, no trailing colon; a required field gets an
  `aria-hidden` asterisk (`.dd-required`) and `aria-required="true"` on the control
- **Input block**: `dd-field-control` - holds the bordered `.dd-control` box (prepend, borderless input, append)
- **Help / error**: `.form-text` and `.invalid-feedback.d-flex` with an icon; their ids are in `aria-describedby`
  only while they are shown
- **Inline layout**: `layout="inline"` adds `.dd-field-inline` (`flex-direction: row; justify-content:
  space-between; align-items: flex-start`); the label row, the help and the error stand in a `.dd-field-label-col`
  column on the left, the control on the right

The styles use the `--dcms-*` design tokens with Bootstrap 5.3 fallbacks and no fixed colours. The old
`wrapperClass` / `labelClass` / `inputBlockClass` values can still be passed to override the defaults.

## Components

### 1. DdataInputComponent - Text Input with Advanced Features

**Selector:** `dd-input`  
**Purpose:** Professional text input component with validation, character/word counting, and advanced formatting options

#### Why Use dd-input Instead of HTML Input?

**HTML Input Problems:**
```html
<!-- Basic HTML input requires manual everything -->
<div class="form-group">
  <label for="userName">User Name</label>
  <input 
    id="userName" 
    type="text"
    [(ngModel)]="user.name"
    [disabled]="isReadOnly"
    class="form-control"
    placeholder="Enter name"
    maxlength="50"
    (input)="validateName($event)"
    (blur)="saveField()">
  <div *ngIf="nameError" class="text-danger">{{ nameError }}</div>
  <div class="text-muted">{{ nameLength }}/50 characters</div>
</div>

<!-- You need to implement ALL of this manually: -->
<!-- - Label extraction from model -->
<!-- - Validation error handling -->
<!-- - Character counting -->
<!-- - Responsive design -->
<!-- - Consistent styling -->
<!-- - Auto-focus handling -->
<!-- - View-only mode -->
```

**dd-input Solution:**
```html
<!-- One line replaces all the above complexity -->
<dd-input 
  [model]="user" 
  field="name" 
  [enableCharacterCounter]="true" 
  [maxLength]="50">
</dd-input>

<!-- Automatically provides: -->
<!-- ✓ Label from user.fields.name.label -->
<!-- ✓ Placeholder from user.fields.name.placeholder -->
<!-- ✓ Validation from user.validationRules.name -->
<!-- ✓ Character counter (47/50) -->
<!-- ✓ Error display when validation fails -->
<!-- ✓ Form field skeleton: label above, help and error below -->
<!-- ✓ Consistent styling across app -->
<!-- ✓ Two-way binding with validation -->
```

#### Complete Input Properties

| Property | Type | Default | Description | Example |
|----------|------|---------|-------------|---------|
| `model` | `BaseModelInterface & FieldsInterface` | **Required** | Model containing the field and metadata | `userModel` |
| `field` | `string` | `'isValid'` | Field name in model to bind to | `'firstName'` |
| `type` | `string` | `'text'` | HTML input type | `'email'`, `'password'`, `'number'` |
| `disabled` | `boolean` | `false` | Disables input interaction | `true` when form is submitting |
| `isViewOnly` | `boolean` | `false` | Renders as styled div instead of input | `true` for read-only displays |
| `autoFocus` | `boolean` | `false` | Focuses input when component loads | `true` for primary form field |
| `enableCharacterCounter` | `boolean` | `false` | Shows character count below input | `true` for limited length fields |
| `enableWordCounter` | `boolean` | `false` | Shows word count below input | `true` for content fields |
| `maxLength` | `number` | `255` | Maximum character limit | `50` for names, `1000` for descriptions |
| `maxWords` | `number` | `7` | Maximum word limit | `100` for summaries |
| `wordCounterWarningMessage` | `string` | `''` | Custom warning when approaching word limit | `'Consider shortening your text'` |
| `append` | `string` | `''` | Text displayed after input | `'@domain.com'`, `'%'`, `'units'` |
| `prepend` | `string` | `''` | Text displayed before input | `'$'`, `'https://'`, `'+'` |
| `labelText` | `string` | `''` | Override label (ignores model.fields.label) | `'Custom Label'` |

#### Styling Properties

| Property | Type | Default | Purpose |
|----------|------|---------|---------|
| `inputClass` | `string` | `'form-control'` | CSS classes for the input element |
| `labelClass` | `string` | `'form-label'` | CSS classes for label element |
| `inputBlockClass` | `string` | `'dd-field-control'` | CSS classes for input container |
| `inputBlockExtraClass` | `string` | `''` | Deprecated, does nothing |
| `viewOnlyClass` | `string` | `'form-control border-0 bg-body-tertiary'` | CSS classes for view-only mode |
| `wrapperClass` | `string` | `'dd-field'` | CSS classes for outer wrapper |
| `helpText` | `string` | `''` | Help text under the control (falls back to `model.fields[field].help`) |
| `errorText` | `string` | `''` | Error message, overrides `model.getFieldErrorMessage(field)` |
| `errorSuggestion` | `string` | `''` | Second sentence of the error message |
| `counterPlacement` | `'label' \| 'control'` | `'label'` | Counter (`N / M`) in the label row or inside the control box |
| `size` | `'md' \| 'sm'` | `'md'` | Control height 32 px / 28 px |
| `layout` | `'stacked' \| 'inline'` | `'stacked'` | `inline`: label column left, control right |

#### Output Events

| Event | Type | Payload | When Emitted |
|-------|------|---------|--------------|
| `changed` | `EventEmitter<ModelType>` | Updated model instance | When input changes AND validation passes |
| `maxLengthReached` | `EventEmitter<boolean>` | `true` when at limit | When character count reaches maxLength |

#### Public Methods

| Method | Parameters | Returns | Purpose |
|--------|------------|---------|---------|
| `validateField()` | none | `void` | Manually trigger field validation |
| `setWordCounterWarning(value: boolean)` | `value: boolean` | `void` | Manually set word counter warning state |

#### Advanced Usage Examples

**1. Basic Text Input with Validation**
```typescript
// Model setup
export class User extends BaseModel {
  name: string;
  
  fields = {
    name: {
      label: 'Full Name',
      placeholder: 'Enter your full name',
      title: 'User full name'
    }
  };
  
  validationRules = {
    name: ['required', 'min:2', 'max:50']
  };
}

// Component
export class UserFormComponent {
  user = new User();
  
  onNameChanged(model: User) {
    console.log('Name is valid:', model.name);
    // Auto-save or other logic here
  }
}
```

```html
<!-- Template -->
<dd-input 
  [model]="user" 
  field="name"
  [enableCharacterCounter]="true"
  [maxLength]="50"
  (changed)="onNameChanged($event)">
</dd-input>
```

**2. Email Input with Prepend Icon**
```typescript
// Model with email validation
export class User extends BaseModel {
  email: string;
  
  fields = {
    email: {
      label: 'Email Address',
      placeholder: 'your.email@example.com'
    }
  };
  
  validationRules = {
    email: ['required', 'email']
  };
}
```

```html
<dd-input 
  [model]="user" 
  field="email"
  type="email"
  prepend="📧"
  [autoFocus]="true">
</dd-input>
```

**3. Price Input with Currency Formatting**
```typescript
export class Product extends BaseModel {
  price: number;
  
  fields = {
    price: {
      label: 'Price',
      placeholder: '0.00'
    }
  };
  
  validationRules = {
    price: ['required', 'number', 'min:0']
  };
}
```

```html
<dd-input 
  [model]="product" 
  field="price"
  type="number"
  prepend="$"
  append="USD"
  inputClass="form-control text-right">
</dd-input>
```

**4. Search Input with Word Limit**
```typescript
export class SearchQuery extends BaseModel {
  query: string;
  
  fields = {
    query: {
      label: 'Search Terms',
      placeholder: 'Enter search keywords...'
    }
  };
}
```

```html
<dd-input 
  [model]="searchQuery" 
  field="query"
  [enableWordCounter]="true"
  [maxWords]="10"
  wordCounterWarningMessage="Too many search terms may slow results">
</dd-input>
```

**5. Read-Only Display Mode**
```html
<!-- Same model, different presentation -->
<dd-input 
  [model]="user" 
  field="name"
  [isViewOnly]="!editMode"
  viewOnlyClass="bg-light border-0 font-weight-bold">
</dd-input>
```

#### Character and Word Counter Behavior

**Character Counter:**
- Updates in real-time as user types
- Shows format: "current/max characters"
- Changes color when approaching limit (last 10 characters)
- Emits `maxLengthReached` event when limit is reached
- Prevents further typing when limit exceeded

**Word Counter:**
- Counts words separated by spaces
- Handles multiple spaces correctly
- Shows format: "current/max words" 
- Uses pluralization: "1 word" vs "2 words"
- Shows warning message when specified

#### Accessibility Features

- **ARIA Labels**: Automatically set from field metadata
- **Error Announcements**: Screen readers announce validation errors
- **Focus Management**: Proper tab order and focus states
- **High Contrast**: Works with high contrast mode
- **Keyboard Navigation**: Full keyboard support

#### Common Error Solutions

**Problem**: "Cannot read property 'label' of undefined"
**Solution**: Ensure your model has fields defined:
```typescript
fields = {
  yourField: {
    label: 'Your Label'
  }
}
```

**Problem**: Validation not working
**Solution**: Ensure validationRules are defined in your model:
```typescript
validationRules = {
  yourField: ['required']
}
```

### 2. DdataInputCheckboxComponent

**Selector:** `dd-input-checkbox`
**Purpose:** Native `input[type=checkbox]` for a boolean field: a check box, or a switch (`role="switch"`) with `appearance="switch"`

#### Inputs
- `model: BaseModelInterface & FieldsInterface` - Data model (required)
- `field: string` - Field name (default: 'isValid')
- `disabled: boolean` - Disable checkbox (default: false)
- `showLabel: boolean` - Show label; when `false` the label is the `aria-label` of the input (default: true)
- `showLabelAfter: boolean` - `true`: label after the box; `false`: label above the box (default: true)
- `appearance: 'check' | 'switch'` - Check box or switch (default: 'check')
- `indeterminate: boolean` - Mixed state, bound to the DOM property (default: false)
- `layout: 'stacked' | 'inline'` - `inline`: settings row, label left, switch at the right end (default: 'stacked')
- `stateText: boolean` - Show "Igen" / "Nem" before the box (default: false); texts: `stateTextOn`, `stateTextOff`
- `helpText`, `errorText`, `errorSuggestion: string` - Help and error text like the other fields
- `inputClass: string` - Extra input CSS class (default: '')
- `labelClass: string` - Label CSS class (default: 'form-check-label'; `form-label` above the box)
- `wrapperClass: string` - Wrapper CSS class (default: 'form-check')
- `iconOn` / `iconOff: IconDefinition` - Deprecated, do nothing

#### Outputs
- `changed: EventEmitter<boolean>` - Emitted when checkbox state changes

#### Methods
- `clicked(): void` - Toggles the value (not when disabled) and emits it

#### Usage Example
```typescript
// Template
<dd-input-checkbox
  [model]="settingsModel"
  field="isEnabled"
  appearance="switch"
  layout="inline"
  [stateText]="true"
  (changed)="onToggleChanged($event)">
</dd-input-checkbox>
```

### 3. DdataInputColorComponent

**Selector:** `dd-input-color`
**Purpose:** Color picker input using ngx-color-picker

#### Inputs
- `model: BaseModelInterface & FieldsInterface` - Data model (required)
- `field: string` - Field name (default: 'isValid')
- `disabled: boolean` - Disable input (default: false)
- `type: string` - Input type (default: 'text')
- `inputClass: string` - Input CSS class (default: 'form-control')
- `labelClass: string` - Label CSS class (default: 'form-label')
- `inputBlockClass: string` - Input block CSS class (default: 'dd-field-control')
- `inputBlockExtraClass: string` - Deprecated, does nothing (default: '')
- `showLabel: boolean` - Show label (default: true)
- `autoFocus: boolean` - Auto focus on load (default: false)
- `wrapperClass: string` - Wrapper CSS class (default: 'dd-field')
- `append: string` - Text to append after input
- `prepend: string` - Text to prepend before input
- `labelText: string` - Override label text
- `helpText`, `errorText`, `errorSuggestion: string` - Help and error text (default: '')
- `counterPlacement: 'label' | 'control'` - Accepted for the common API, no counter here (default: 'label')
- `size: 'md' | 'sm'` - Control height (default: 'md')
- `layout: 'stacked' | 'inline'` - `inline`: label column left, control right (default: 'stacked')

#### Outputs
- `changed: EventEmitter<BaseModelInterface & FieldsInterface>` - Emitted when color changes

#### Methods
- `validateField(): void` - Validates the field and emits changed event if valid

#### Usage Example
```typescript
// Template
<dd-input-color 
  [model]="themeModel" 
  field="primaryColor"
  (changed)="onColorChanged($event)">
</dd-input-color>
```

### 4. DdataInputDateComponent

**Selector:** `dd-input-date`
**Purpose:** Date field with a calendar panel opened in a CDK overlay (`dd-calendar-panel` via `PickerOverlayService`); no `@ng-bootstrap/ng-bootstrap`. Typing stays possible, the panel is a convenience.

#### Inputs
- `model: BaseModelInterface & FieldsInterface` - Data model (required; `null` → empty `BaseModel`)
- `field: string` - Field name (default: `''`; the string `'undefined'` → `'isValid'`)
- `disabled: boolean` - Disable input, the panel does not open (default: false)
- `isViewOnly: boolean` - Read-only `div`, the panel does not open (default: false)
- `showLabel: boolean` - Show label (default: true)
- `autoFocus: boolean` - Auto focus on load (default: false)
- `showIcon: boolean` - Show the calendar icon button (default: true)
- `format: string` - moment.js format of typed dates and string `min`/`max` (default: 'YYYY-MM-DD'); picked days are always `YYYY-MM-DD`
- `separator: string` - Date separator (default: '-')
- `min` / `max: Date | string | null` - Inclusive limits (default: null); days outside are `aria-disabled` in the calendar, a typed date outside is not written and the field gets into `validationErrors`
- `weekStart: 0 | 1` - First day of the week (default: 1 = Monday)
- `withTime: boolean` - Date and time mode (default: false): quick pick chips, "Dátum" + "Idő" fields, `[ddPickerInfo]` slot, footer ("Mégse" + `applyLabel`)
- `timeField: string` - Model time field, `HH:mm` (default: '')
- `quickPicks: Array<DdQuickPick> | null` - Chips of `withTime` mode (default: null = "Most", "Holnap 9:00", "Hétfő 9:00", "Egyéni"; `[]` = none). `DdQuickPick = { label: string; date: string | (() => string); time?: string | (() => string) }`; an empty `date` keeps the panel values ("Egyéni")
- `applyLabel: string` (default: 'Alkalmaz'), `cancelLabel: string` (default: 'Mégse') - `withTime` footer buttons
- `openLabel: string` - Accessible name of the icon button (default: 'Naptár megnyitása')
- `pickerLabel: string` - Panel name prefix, the panel is "`pickerLabel`: <label>" (default: 'Dátum választása')
- `moment: typeof moment` - Moment.js instance (default: moment)
- `append` / `prepend: string` - Suffix / prefix text inside the control
- `labelText: string` - Override label text
- `helpText`, `errorText`, `errorSuggestion: string`, `size: 'md' | 'sm'`, `layout: 'stacked' | 'inline'` - Form field skeleton
- `inputClass` (default: 'form-control'), `labelClass` (default: 'form-label'), `inputBlockClass` (default: 'dd-field-control'), `wrapperClass` (default: 'dd-field'), `viewOnlyClass` (default: 'form-control border-0 bg-body-tertiary')
- `buttonClass: string` - Class of the calendar icon button inside the control that opens the panel (default: 'dd-control-button')
- Deprecated, accepted but without effect: `inputBlockExtraClass`, `labelApply` ('OK'), `labelCancel` ('Cancel'), `position` ('center'), `direction` ('down'), `autoApply` (true), `singleDatePicker` (true)

#### Outputs
- `changed: EventEmitter<BaseModelInterface & FieldsInterface>` - Emitted when a picked (or, with `withTime`, applied) date is valid

#### Methods
- `open()`, `close()`, `toggle()` - Panel control (click on the field, the icon button and Alt+ArrowDown open it)
- `selectDate(value: string | null): void` - Writes `YYYY-MM-DD` (`null` = empty) to `model[field]`, validates, emits `changed`
- `change(value: DateStructInterface): void` - **Deprecated**, `{ year, month, day }` → `selectDate`
- `typeChange(event: Event): void` - Handles manual date input (with `withTime`: "<date> <time>")

#### Behaviour
- The field is `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`; the overlay pane is `role="dialog"`, `aria-modal="false"`, class `dd-picker-panel`, copies the closest `[data-bs-theme]`.
- Calendar keys (APG Date Picker Dialog): arrows ±1 day / week, Home/End week start/end, PageUp/PageDown ±1 month, Shift+PageUp/PageDown ±1 year, Enter/Space pick, Escape close. The focus goes to the selected (or today's) day on open and back to the field on close.
- Escape closes only the panel (the event is stopped, a surrounding modal stays open); an outside click closes it; `ngOnDestroy` removes the overlay.
- Hungarian names via `Intl` `hu-HU` ("2026. november", H K Sze Cs P Szo V, full date `aria-label`s); the month title is `aria-live="polite"`.
- The package sets no global z-index; set it on `.cdk-overlay-container` in the application if needed.

#### Usage Example
```html
<dd-input-date [model]="post" field="publish_date" [min]="today" (changed)="onDateChanged($event)"></dd-input-date>

<dd-input-date [model]="post" field="publish_date" [withTime]="true" timeField="publish_time" [min]="today">
  <p ddPickerInfo>A bejegyzés az Időzített csoportba kerül, és nov. 10-én 9:00-kor jelenik meg.</p>
</dd-input-date>

<!-- date range for filters: two clicks in one calendar, reversed ranges are swapped -->
<dd-input-date-range [model]="filter" field="date_from" endField="date_to"></dd-input-date-range>
```

`dd-input-date-range` (`DdataInputDateRangeComponent`): inputs `model`, `field` (start), `endField` (end), `min`, `max`, `weekStart`, `showLabel`, `labelText`, `disabled`, `isViewOnly`, `withTime` + `timeField` + `endTimeField`, `quickPicks: Array<DdRangeQuickPick> | null` (default "Ma", "Elmúlt 7 nap", "Elmúlt 30 nap", "Ez a hónap"; `DdRangeQuickPick = { label; start; end }`, strings or functions), `separator` (' – '), `applyLabel` ('Alkalmaz'), `clearLabel` ('Törlés'), `startLabel` ('Kezdete'), `endLabel` ('Vége'), `openLabel`, `pickerLabel` ('Időszak választása') and the common field inputs of `dd-input`; output `changed` (when every field with validation rules is valid). "Törlés" empties both fields.

### 5. DdataInputTimeComponent

**Selector:** `dd-input-time`
**Purpose:** Time field (`HH:mm`, 24 hour in the model) with a CDK overlay time panel (`dd-time-panel`): quick pick chips,
hour and minute fields, AM / PM in 12 hour format; no long time list and no third-party timepicker.

#### Inputs
- `model: BaseModelInterface & FieldsInterface` - Data model (required; `null` is logged and ignored)
- `field: string` - Field name (`'undefined'` → 'isValid')
- `format: 12 | 24` - Display format of the panel (default: 24); the model is always 24 hour `HH:mm`
- `step: number` - Minutes of one ↑ / ↓ step in the minute field of the panel (default: 15)
- `quickPicks: Array<string>` - Chips of the panel (default: `['08:00', '09:00', '12:00', '15:00', '18:00']`)
- `min`, `max: string | null` - Earliest / latest allowed time, `HH:mm` inclusive (default: null); chips outside are `aria-disabled`
- `pickerLabel` ('Idő választása'), `applyLabel` ('Alkalmaz'), `cancelLabel` ('Mégse'), `openLabel` ('Időválasztó megnyitása')
- `showIcon: boolean` (default: true), `buttonClass: string` (default: 'dd-control-button') - The clock icon button
- `disabled`, `isViewOnly`, `type` ('text'), `showLabel`, `autoFocus`, `append`, `prepend`, `labelText`
- `inputClass` ('form-control'), `labelClass` ('form-label'), `inputBlockClass` ('dd-field-control'), `wrapperClass` ('dd-field'), `viewOnlyClass` ('form-control border-0 bg-body-tertiary'), `inputBlockExtraClass` (deprecated, does nothing)
- `helpText`, `errorText`, `errorSuggestion: string`, `size: 'md' | 'sm'`, `layout: 'stacked' | 'inline'` - Form field skeleton (`inline`: label, help and error in the `.dd-field-label-col` on the left)

#### Outputs
- `changed: EventEmitter<unknown>` - Emitted with the model when a picked, applied or typed time is valid

#### Methods
- `open()`, `close()`, `toggle()` - The panel
- `setTime(time: Date | string | null): void` - Writes `HH:mm` (a Date by its local time; '' / null empties), validates, emits; an invalid (`25:61`) or out of range time is not written and the field gets into `validationErrors`
- `validateField(): void` - Validates the field and emits changed event if valid

#### Behaviour
- The field is `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`; a click, the clock icon button or Alt+↓ opens the panel (`role="dialog"`, `aria-modal="false"`, named "Idő választása: <label>"), not when `disabled` / `isViewOnly`.
- Panel: chips (`aria-pressed` on the current value) → "Óra" → "Perc" (`inputmode="numeric"`, ↑/↓: one hour / `step` minutes, rolling over) → AM/PM `role="radiogroup"` (12 hour format) → "Mégse" / "Alkalmaz". A chip, Alkalmaz or Enter writes the model, emits `changed`, closes and focuses the field; Escape / Mégse closes without a change.
- Typing (`keyup`) is always possible: a valid time is written at once (`8:07` → `08:07`), an invalid or out of range text is not written and marks the field invalid (`.is-invalid`).
- The panel is as wide as the field, at least 14rem; tokens (`--dcms-*`) with Bootstrap fallbacks, `[data-bs-theme]` copied to the pane, no animation under `prefers-reduced-motion: reduce`.

`dd-time-panel` (`DdataTimePanelComponent`) can be used alone: inputs `value` (`HH:mm`), `step`, `format`, `min`, `max`, `quickPicks`, `autoFocus`, `title`, `quickPicksLabel`, `hourLabel`, `minuteLabel`, `periodLabel`, `rangeLabel`, `applyLabel`, `cancelLabel`; outputs `valueChange: string` (24 hour `HH:mm`) and `cancelled`.

#### Usage Example
```html
<dd-input-time
  [model]="appointmentModel"
  field="startTime"
  [format]="12"
  [step]="5"
  min="08:00"
  max="18:00"
  (changed)="onTimeChanged($event)">
</dd-input-time>
```

### 6. DdataTextareaComponent

**Selector:** `dd-textarea`
**Purpose:** Textarea input with character/word counting and validation

#### Inputs
- `model: BaseModelInterface & FieldsInterface` - Data model (required)
- `field: string` - Field name (default: 'isValid')
- `inputClass: string` - Input CSS class (default: 'form-control')
- `disabled: boolean` - Disable textarea (default: false)
- `isViewOnly: boolean` - Read-only mode (default: false)
- `labelClass: string` - Label CSS class (default: 'form-label')
- `inputBlockClass: string` - Input block CSS class (default: 'dd-field-control')
- `inputBlockExtraClass: string` - Deprecated, does nothing (default: '')
- `viewOnlyClass: string` - View-only CSS class (default: 'form-control border-0 bg-body-tertiary')
- `showLabel: boolean` - Show label (default: true)
- `autoFocus: boolean` - Auto focus on load (default: false)
- `wrapperClass: string` - Wrapper CSS class (default: 'dd-field')
- `helpText`, `errorText`, `errorSuggestion: string` - Help and error text (default: '')
- `counterPlacement: 'label' | 'control'` - `label`: the counter stays below the field on the right; `control`: inside the control box (default: 'label')
- `size: 'md' | 'sm'` - Control height (default: 'md')
- `layout: 'stacked' | 'inline'` - `inline`: label column left, control right (default: 'stacked')
- `rows: string` - Number of rows (default: '5')
- `enableCharacterCounter: boolean` - Enable character counting (default: false)
- `enableWordCounter: boolean` - Enable word counting (default: false)
- `maxLength: number` - Maximum character length (default: 255)
- `maxWords: number` - Maximum word count (default: 7)
- `wordCounterWarningMessage: string` - Warning message for word limit
- `append: string` - Text to append after input
- `prepend: string` - Text to prepend before input
- `labelText: string` - Override label text

#### Outputs
- `changed: EventEmitter<unknown>` - Emitted when value changes and validation passes

#### Methods
- `validateField(): void` - Validates the field and emits changed event if valid
- `setWordCounterWarning(value: boolean): void` - Sets word counter warning state

#### Usage Example
```typescript
// Template
<dd-textarea 
  [model]="articleModel" 
  field="content"
  [rows]="10"
  [enableCharacterCounter]="true"
  [maxLength]="1000"
  (changed)="onContentChanged($event)">
</dd-textarea>
```

### 7. DdataSelectComponent - Multi-Mode Selection Component

**Selector:** `dd-select`  
**Purpose:** Comprehensive selection component supporting 4 different modes: simple dropdown, single selection, multiple selection, and autocomplete search

#### Why Use dd-select Instead of HTML Select?

**HTML Select Limitations:**
```html
<!-- Basic HTML select is very limited -->
<select [(ngModel)]="user.countryId">
  <option value="">Choose country...</option>
  <option *ngFor="let country of countries" [value]="country.id">
    {{ country.name }}
  </option>
</select>

<!-- Problems with HTML select: -->
<!-- ❌ No search/filter capabilities -->
<!-- ❌ No multiple selection support -->
<!-- ❌ No custom item rendering -->
<!-- ❌ No validation integration -->
<!-- ❌ No complex object binding -->
<!-- ❌ Limited styling options -->
<!-- ❌ No dialog integration for complex selections -->
```

**dd-select Advantages:**
```html
<!-- One component, multiple powerful modes -->
<dd-select 
  mode="simple"           <!-- or "single", "multiple", "autocomplete" -->
  [model]="user" 
  field="countryId"
  [items]="countries"
  text="name"
  valueField="id">
</dd-select>

<!-- Benefits: -->
<!-- ✓ 4 different selection modes -->
<!-- ✓ Search and filter built-in -->
<!-- ✓ Multiple selection with chips -->
<!-- ✓ Complex object handling -->
<!-- ✓ Validation integration -->
<!-- ✓ Custom dialog support -->
<!-- ✓ Consistent styling -->
<!-- ✓ Accessibility support -->
```

#### Selection Modes Explained

**1. Simple Mode (`mode="simple"`)** - Standard HTML select dropdown
**2. Single Mode (`mode="single"`)** - Single selection with search and custom rendering  
**3. Multiple Mode (`mode="multiple"`)** - Multiple selection with chips display
**4. Autocomplete Mode (`mode="autocomplete"`)** - Search-as-you-type with suggestions

#### Complete Input Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `model` | `BaseModelInterface & FieldsInterface` | **Required** | Model containing the field |
| `field` | `string` | `'id'` | Field name in model to bind selected value(s) |
| `items` | `Array<unknown>` | `[]` | Array of selectable items |
| `mode` | `SelectType` | `'simple'` | Selection mode: 'simple', 'single', 'multiple', 'autocomplete' |
| `text` | `string` | `'name'` | Property name to display as item text |
| `valueField` | `string` | `'id'` | Property name to use as item value |
| `disabled` | `boolean` | `false` | Disables the entire component |
| `addEmptyOption` | `boolean` | `true` | Adds "Choose..." empty option in simple mode |
| `unselectedText` | `string` | `'Válassz'` | Placeholder text when nothing selected |
| `showIcon` | `boolean` | `false` | Shows icons next to items (if items have icon property) |
| `dialogSettings` | `DialogContentWithOptionsInterface` | `undefined` | Configuration for dialog-based selection |

#### Advanced Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `disabledAppearance` | `boolean` | `false` | Shows disabled styling without actually disabling |
| `disableShowSelectedItems` | `boolean` | `false` | Hides selected items display in multiple mode |
| `selectedElementsBlockClass` | `string` | `'col-12 d-flex flex-wrap px-0'` | CSS for selected items container |
| `selectedElementsBlockExtraClass` | `string` | `'d-flex flex-wrap'` | Additional CSS for selected items (when the label is shown) |

#### Deprecated Properties (Use `mode` instead)

| Property | Replacement | Note |
|----------|-------------|------|
| `fakeSingleSelect` | `mode="single"` | Will be removed in future versions |
| `multipleSelect` | `mode="multiple"` | Will be removed in future versions |

#### Output Events

| Event | Type | Payload | When Emitted |
|-------|------|---------|--------------|
| `selected` | `EventEmitter<unknown>` | Selected item or item ID | When user selects an item |
| `selectModel` | `EventEmitter<unknown>` | Updated model | When selection changes the model |

#### Selection Mode Examples

### **Mode 1: Simple Select (Standard Dropdown)**

**When to use:** Basic selection from a small list (< 20 items), like country, status, category

```typescript
// Model setup
export class User extends BaseModel {
  countryId: number;
  
  fields = {
    countryId: {
      label: 'Country',
      placeholder: 'Select your country'
    }
  };
}

// Component setup
export class UserFormComponent {
  user = new User();
  countries = [
    { id: 1, name: 'Hungary', code: 'HU' },
    { id: 2, name: 'Germany', code: 'DE' },
    { id: 3, name: 'France', code: 'FR' }
  ];
  
  onCountrySelected(countryId: number) {
    console.log('Selected country ID:', countryId);
    // Auto-load states/provinces for selected country
    this.loadStatesForCountry(countryId);
  }
}
```

```html
<dd-select 
  mode="simple"
  [model]="user" 
  field="countryId"
  [items]="countries"
  text="name"
  valueField="id"
  unselectedText="Choose your country..."
  (selected)="onCountrySelected($event)">
</dd-select>
```

### **Mode 2: Single Select (Enhanced Selection)**

**When to use:** Single selection with search capabilities, custom item display, or large lists

```typescript
export class Project extends BaseModel {
  managerId: number;
  manager: User;
  
  fields = {
    managerId: {
      label: 'Project Manager',
      placeholder: 'Search and select manager...'
    }
  };
}

export class ProjectFormComponent {
  project = new Project();
  allManagers: User[] = []; // Large list of users
  
  onManagerSelected(manager: User) {
    this.project.managerId = manager.id;
    this.project.manager = manager;
    console.log('Selected manager:', manager.name);
  }
}
```

```html
<dd-select 
  mode="single"
  [model]="project" 
  field="managerId"
  [items]="allManagers"
  text="name"              <!-- Show user name -->
  valueField="id"          <!-- Store user ID -->
  unselectedText="Search managers..."
  (selected)="onManagerSelected($event)">
</dd-select>

<!-- Enhanced display shows: -->
<!-- John Smith (john@company.com) -->
<!-- Search filters as you type -->
```

### **Mode 3: Multiple Select (Multi-Selection)**

**When to use:** Selecting multiple items, like skills, tags, categories, team members

```typescript
export class JobPosting extends BaseModel {
  skillIds: number[] = [];
  skills: Skill[] = [];
  
  fields = {
    skillIds: {
      label: 'Required Skills',
      placeholder: 'No skills selected'
    }
  };
}

export class JobFormComponent {
  job = new JobPosting();
  availableSkills: Skill[] = [
    { id: 1, name: 'TypeScript', category: 'Programming' },
    { id: 2, name: 'Angular', category: 'Framework' },
    { id: 3, name: 'Node.js', category: 'Backend' }
  ];
  
  onSkillsChanged(selectedSkills: Skill[]) {
    this.job.skillIds = selectedSkills.map(s => s.id);
    this.job.skills = selectedSkills;
    console.log('Selected skills:', selectedSkills.map(s => s.name));
  }
}
```

```html
<dd-select 
  mode="multiple"
  [model]="job" 
  field="skillIds"
  [items]="availableSkills"
  text="name"
  valueField="id"
  unselectedText="Select required skills..."
  (selectModel)="onSkillsChanged($event)">
</dd-select>

<!-- Displays selected items as chips: -->
<!-- [TypeScript ×] [Angular ×] [Node.js ×] -->
<!-- Click × to remove, click dropdown to add more -->
```

### **Mode 4: Autocomplete (Search-as-you-type)**

**When to use:** Large datasets, API-driven search, dynamic filtering

```typescript
export class Address extends BaseModel {
  cityId: number;
  city: City;
  
  fields = {
    cityId: {
      label: 'City',
      placeholder: 'Start typing city name...'
    }
  };
}

export class AddressFormComponent {
  address = new Address();
  cities: City[] = [];
  
  // Load cities based on search term
  searchCities(searchTerm: string) {
    if (searchTerm.length >= 2) {
      this.cityService.search(searchTerm).subscribe(results => {
        this.cities = results;
      });
    }
  }
  
  onCitySelected(city: City) {
    this.address.cityId = city.id;
    this.address.city = city;
    // Auto-load postal codes for selected city
    this.loadPostalCodes(city.id);
  }
}
```

```html
<dd-select 
  mode="autocomplete"
  [model]="address" 
  field="cityId"
  [items]="cities"
  text="name"
  valueField="id"
  unselectedText="Type to search cities..."
  (selected)="onCitySelected($event)"
  (search)="searchCities($event)">
</dd-select>

<!-- Behavior: -->
<!-- User types "New" → Shows "New York", "New Delhi", etc. -->
<!-- Real-time filtering as user types -->
<!-- Minimum 2 characters before search -->
```

### **Advanced: Dialog-Based Multiple Selection**

**When to use:** Complex selection scenarios, need for create/edit capabilities, large datasets with filtering

```typescript
export class Team extends BaseModel {
  memberIds: number[] = [];
  members: User[] = [];
}

export class TeamFormComponent {
  team = new Team();
  allUsers: User[] = [];
  
  // Dialog configuration for advanced selection
  dialogSettings: DialogContentWithOptionsInterface = {
    // Component for creating new users
    createEditComponent: UserCreateEditComponent,
    createEditOptions: {
      isModal: true,
      title: 'Add New Team Member'
    },
    
    // Component for listing/selecting users
    listComponent: UserListComponent,
    listOptions: {
      isModal: true,
      multipleSelectEnabled: true,
      isSelectionList: true,
      models: this.allUsers,
      selectedElements: this.team.members,
      loadData: false,
      // Additional filtering options
      filter: { isActive: true, department: 'Engineering' }
    }
  };
  
  onTeamMembersChanged(selectedMembers: User[]) {
    this.team.memberIds = selectedMembers.map(m => m.id);
    this.team.members = selectedMembers;
  }
}
```

```html
<dd-select 
  mode="multiple"
  [model]="team" 
  field="memberIds"
  [items]="allUsers"
  [dialogSettings]="dialogSettings"
  text="name"
  valueField="id"
  unselectedText="Select team members...">
</dd-select>

<!-- Clicking opens dialog with: -->
<!-- - Searchable user list -->
<!-- - Multiple selection checkboxes -->
<!-- - "Create New User" button -->
<!-- - Filter options (department, role, etc.) -->
<!-- - Pagination for large lists -->
```

### **Real-World Scenario Examples**

**1. E-commerce Product Categories**
```typescript
// Hierarchical category selection
export class Product extends BaseModel {
  categoryId: number;
  subcategoryIds: number[] = [];
}
```

```html
<!-- Primary category (single) -->
<dd-select 
  mode="simple"
  [model]="product" 
  field="categoryId"
  [items]="mainCategories"
  text="name"
  (selected)="loadSubcategories($event)">
</dd-select>

<!-- Subcategories (multiple) -->
<dd-select 
  mode="multiple"
  [model]="product" 
  field="subcategoryIds"
  [items]="subcategories"
  text="name">
</dd-select>
```

**2. Event Planning with Complex Dependencies**
```typescript
export class Event extends BaseModel {
  venueId: number;
  catererId: number;
  speakerIds: number[] = [];
}
```

```html
<!-- Venue selection affects catering options -->
<dd-select 
  mode="single"
  [model]="event" 
  field="venueId"
  [items]="venues"
  text="name"
  (selected)="loadVenueCaterers($event)">
</dd-select>

<!-- Caterers filtered by venue capabilities -->
<dd-select 
  mode="simple"
  [model]="event" 
  field="catererId"
  [items]="availableCaterers"
  text="companyName">
</dd-select>

<!-- Speakers with dialog for detailed selection -->
<dd-select 
  mode="multiple"
  [model]="event" 
  field="speakerIds"
  [items]="speakers"
  [dialogSettings]="speakerDialogSettings"
  text="fullName">
</dd-select>
```

**3. HR Employee Assignment**
```typescript
export class Project extends BaseModel {
  leaderId: number;
  teamMemberIds: number[] = [];
  skillRequirements: number[] = [];
}
```

```html
<!-- Project leader (must be senior level) -->
<dd-select 
  mode="autocomplete"
  [model]="project" 
  field="leaderId"
  [items]="seniorEmployees"
  text="fullName"
  unselectedText="Search project leaders...">
</dd-select>

<!-- Team members (exclude selected leader) -->
<dd-select 
  mode="multiple"
  [model]="project" 
  field="teamMemberIds"
  [items]="availableEmployees"
  [dialogSettings]="teamSelectionDialog"
  text="fullName">
</dd-select>

<!-- Required skills for filtering candidates -->
<dd-select 
  mode="multiple"
  [model]="project" 
  field="skillRequirements"
  [items]="allSkills"
  text="name"
  (selectModel)="filterEmployeesBySkills($event)">
</dd-select>
```

#### Component Behavior Details

**Simple Mode Behavior:**
- Renders as standard HTML `<select>` element
- Automatically adds empty option if `addEmptyOption` is true
- Single selection only
- No search capabilities
- Best performance for small lists

**Single Mode Behavior:**
- Custom dropdown with search input
- Filters items as user types
- Single selection with enhanced UI
- Can display complex item templates
- Supports keyboard navigation

**Multiple Mode Behavior:**
- Shows selected items as removable chips
- Dropdown allows adding more selections
- Can limit maximum selections
- Supports dialog-based selection for complex scenarios
- Integrates with create/edit components

**Autocomplete Mode Behavior:**
- Search input with dropdown suggestions
- Debounced search (reduces API calls)
- Minimum character threshold before search
- Highlights matching text in results
- Supports remote data loading

#### Integration with ddata-core

**Automatic Validation:**
```typescript
export class User extends BaseModel {
  countryId: number;
  
  validationRules = {
    countryId: ['required']  // Select validates as required
  };
}

// Validation error automatically shown if no selection made
```

**Field Metadata Integration:**
```typescript
fields = {
  countryId: {
    label: 'Country',           // Used as select label
    placeholder: 'Choose...',   // Used as unselected text
    title: 'User Country'       // Used as title attribute
  }
}
```

#### Common Integration Patterns

**1. Dependent Dropdowns:**
```typescript
onCountrySelected(countryId: number) {
  // Clear dependent fields
  this.user.stateId = null;
  this.user.cityId = null;
  
  // Load new options
  this.loadStatesForCountry(countryId);
}

onStateSelected(stateId: number) {
  this.user.cityId = null;
  this.loadCitiesForState(stateId);
}
```

**2. Dynamic Item Loading:**
```typescript
searchProducts(term: string) {
  if (term.length >= 2) {
    this.productService.search(term).subscribe(products => {
      this.products = products;
    });
  }
}
```

**3. Complex Object Binding:**
```typescript
onManagerSelected(manager: User) {
  // Store both ID and full object
  this.project.managerId = manager.id;
  this.project.manager = manager;
  
  // Update related fields
  this.project.departmentId = manager.departmentId;
}
```

### 8. DdataInputSearchComponent

**Selector:** `dd-search`
**Purpose:** Search input with real-time results and pagination

#### Inputs
- `model: SearchInterface` - Search model (default: new BaseSearch().init())
- `pageNumber: number` - Current page number (default: 0)
- `service: ProxyServiceInterface<SearchInterface>` - Search service

#### Properties
- `icon: IconSetInterface` - Search icon set
- `isActive: BehaviorSubject<boolean>` - Search active state
- `models: Array<SearchResultInterface>` - Search results
- `paginate: PaginateInterface` - Pagination data

#### Methods
- `close(): void` - Closes search results and resets state
- `search(): Observable<Array<SearchResultInterface>>` - Performs search with debouncing
- `changePage(turnToPage: number): void` - Changes to specified page
- `go(model: SearchInterface): void` - Navigates to selected result

#### Usage Example
```typescript
// Component
export class MyComponent {
  searchModel = new BaseSearch().init();
  searchService = new ProxyFactoryService<SearchInterface>().get(BaseSearch);
}

// Template
<dd-search 
  [model]="searchModel"
  [service]="searchService"
  [pageNumber]="0">
</dd-search>
```

### 9. DdataAutocompleteComponent - Server-Side Search Field

**Selector:** `dd-autocomplete`
**Purpose:** Combobox (APG "Combobox with list autocomplete") whose options come from the caller's `search` function while
typing; the picked item's ID is written to `model[field]`. An empty field lists the recent items, an optional footer
creates a new item. New component: `dd-autocomplete-box`, `dd-autocomplete-select` and `dd-select [mode]="'autocomplete'"`
are unchanged. Not a `ControlValueAccessor` (`[model]` + `field`). Doc: `src/doc/autocomplete-component.md`.

#### Inputs
- `model`, `field` - The model and the field of the ID (`model[field] = item[valueField]`, `null` on clear)
- `search: (query: string) => Observable<Array<AutocompleteItem>>` - Required; the component does no HTTP of its own
- `recent: (() => Observable<Array<AutocompleteItem>>) | null` (null) - Items of an empty field, under "Legutóbbiak"
- `resolve: ((id: unknown) => Observable<AutocompleteItem | null>) | null` (null) - The item of an ID in the model that has no text yet
- `createNew: AutocompleteCreateAction | null` (null) - `{ label, run(query): Observable<AutocompleteItem> | void }`, the "+ Új …" footer
- `text` ('name'), `valueField` ('id'), `descriptionField` (null), `disabledField` ('disabled'), `disabledReasonField` ('disabledReason')
- `itemTemplate: TemplateRef<AutocompleteItemContext> | null` - Own option layout (`$implicit`/`item`, `label`, `query`, `active`, `selected`, `disabled`)
- `placeholder` (''), `disabled`, `isViewOnly`, `size: 'md' | 'sm'`, `layout: 'stacked' | 'inline'`
- `minLength` (0), `debounce` (300), `maxResults` (8)
- `emptyText` ('Nincs találat'), `loadingText` ('Betöltés…'), `searchErrorText` ('A keresés nem sikerült'), `recentHeading` ('Legutóbbiak'), `retryLabel` ('Újra'), `clearLabel` ('Kijelölés törlése'), `narrowSearchText` ('Szűkítsd a keresést'), `listLabel` ('Találatok')
- Form field skeleton: `showLabel`, `labelText`, `prepend`, `append`, `autoFocus`, `helpText`, `errorText`, `errorSuggestion`, `wrapperClass` ('dd-field'), `labelClass` ('form-label'), `inputBlockClass` ('dd-field-control'), `inputClass` ('form-control'), `viewOnlyClass`, `inputBlockExtraClass` (deprecated)

#### Outputs
- `selected: EventEmitter<AutocompleteItem | null>` - The selected item, `null` on clear
- `changed: EventEmitter<BaseModelInterface<unknown>>` - The model after a selection / clear, when the field is valid (or has no rules)
- `created: EventEmitter<AutocompleteItem>` - The item of `createNew.run()` (it is selected too)
- `queryChange: EventEmitter<string>` - The text at every change

#### Methods
- `open()`, `close()`, `selectItem(item)`, `clear()`, `retry()`

#### Behaviour
- `debounceTime(debounce)` + `distinctUntilChanged` (trimmed) + `switchMap`: only the last request's result is shown; under `minLength` nothing is requested.
- A failing `search` is not swallowed: an error row with "Újra" (repeats the request); it is not a validation error (no `.is-invalid`).
- States: loading (`aria-busy="true"`, spinner instead of the chevron, "Betöltés…"), empty („Nincs találat a(z) „…” kifejezésre.”), more than `maxResults` ("Szűkítsd a keresést" row), selected (× "Kijelölés törlése" button, the selected option gets a check mark and `aria-selected="true"` on reopening), disabled, invalid (`.is-invalid`, `aria-invalid`).
- Keyboard: ↓ opens / next option, ↑ previous (above the first back to the input), Alt+↓ opens, Enter selects the active option (or creates when none is active), Escape closes (a second one clears the text and the selection; stopped, so a modal stays open), Tab closes without selecting. The DOM focus stays in the input (`aria-activedescendant`); `mousedown` in the panel is prevented.
- Blur: closes without a selection, a changed text gets the selected text back, a field with validation rules is validated.
- The panel: `PickerOverlayService` with `role: 'none'` (the pane has no role; the inner `role="listbox"` named "Találatok: <label>" holds the options, the status rows and the footer stand beside it); as wide as the field, at least 21.25rem; 12 px radius, `--bs-border-color` border, `--dcms-elevation`; `[data-bs-theme]` copied to the pane; no animation under `prefers-reduced-motion`.
- A `role="status"` live region: "3 találat", "Nincs találat", "Betöltés…", the error, "Legutóbbiak: 2 elem".

#### Usage Example
```html
<dd-autocomplete
  [model]="partnerFilter"
  field="partner_id"
  labelText="Partner"
  [search]="partnerSource.search"
  [recent]="partnerSource.recent"
  [resolve]="partnerSource.resolve"
  [createNew]="{ label: 'Új partner', run: createPartner }"
  descriptionField="email"
  (selected)="partnerSource.remember($event)"
></dd-autocomplete>
```

## Services

### InputHelperService - Field Validation and Metadata Extraction

**Purpose:** Provides utility methods for extracting field metadata from models and performing validation

#### Why InputHelperService Matters

Without InputHelperService, every component would need to manually extract field information:

**Without InputHelperService:**
```typescript
// Manual field extraction in every component
getFieldLabel(): string {
  if (this.model && this.model.fields && this.model.fields[this.field]) {
    return this.model.fields[this.field].label || this.field;
  }
  return this.field || '';
}

getFieldPlaceholder(): string {
  if (this.model && this.model.fields && this.model.fields[this.field]) {
    return this.model.fields[this.field].placeholder || '';
  }
  return '';
}

// Repeat for every field property...
```

**With InputHelperService:**
```typescript
// Centralized, safe field extraction
this.label = this.helperService.getLabel(this.model, this.field);
this.placeholder = this.helperService.getPlaceholder(this.model, this.field);
```

#### Complete Method Reference

| Method | Parameters | Returns | Purpose | Safe Fallback |
|--------|------------|---------|---------|---------------|
| `validateField(model, field)` | `model: BaseModel`, `field: string` | `boolean` | Validates field against model rules | `false` if validation fails |
| `getTitle(model, field)` | `model: BaseModel`, `field: string` | `string` | Gets field title for tooltips | Field name if not defined |
| `getLabel(model, field)` | `model: BaseModel`, `field: string` | `string` | Gets field label for display | Formatted field name |
| `getPlaceholder(model, field)` | `model: BaseModel`, `field: string` | `string` | Gets field placeholder text | Empty string |
| `getPrepend(model, field)` | `model: BaseModel`, `field: string` | `string` | Gets text to show before input | Empty string |
| `getAppend(model, field)` | `model: BaseModel`, `field: string` | `string` | Gets text to show after input | Empty string |
| `isRequired(model, field)` | `model: BaseModel`, `field: string` | `boolean` | Checks if field is required | `false` if not required |
| `randChars()` | none | `string` | Generates unique 50-char string | Always returns valid string |

### DescriptionPipe - Smart Text Formatting

**Purpose:** Transforms description strings with special formatting for tel, email, url, and description patterns

#### Pattern Recognition and Transformation

The DescriptionPipe automatically recognizes patterns and converts them to clickable links:

| Pattern | Input | Output |
|---------|-------|--------|
| Phone | `tel:+36301234567` | `<a href="tel:+36301234567" class="mr-3">+36301234567</a>` |
| Email | `email:contact@example.com` | `<a href="mailto:contact@example.com" class="mr-3">contact@example.com</a>` |
| URL | `url:https://example.com` | `<a href="https://example.com" class="mr-3" target="_blank">https://example.com</a>` |
| Description | `description:Some text` | `<span class="description">Some text</span>` |

#### Real-World Usage Examples

**1. Contact Information Display**
```typescript
export class ContactComponent {
  contact = {
    info: "tel:+36301234567|email:john@company.com|url:https://company.com|description:Senior Developer"
  };
}
```

```html
<div [innerHTML]="contact.info | description"></div>
<!-- Renders as: -->
<!-- [📞 +36301234567] [✉ john@company.com] [🌐 company.com] Senior Developer -->
```

**2. Business Listing**
```typescript
export class Business extends BaseModel {
  contactDetails: string;
  
  fields = {
    contactDetails: {
      label: 'Contact Information'
    }
  };
}
```

```html
<dd-input 
  [model]="business" 
  field="contactDetails"
  placeholder="tel:phone|email:email|url:website">
</dd-input>

<div class="contact-display" [innerHTML]="business.contactDetails | description"></div>
```

## Real-World Complete Examples

### Example 1: E-commerce Product Management

**Complete product management form with all component types:**

```typescript
export class Product extends BaseModel {
  readonly api_endpoint = '/api/products';
  readonly model_name = 'Product';
  readonly use_localstorage = true;

  // Basic product info
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  salePrice: number;
  
  // Product attributes
  categoryId: number;
  category: Category;
  tagIds: number[] = [];
  tags: Tag[] = [];
  brandId: number;
  
  // Physical attributes
  weight: number;
  dimensions: string;
  color: string;
  
  // Availability
  inStock: boolean;
  stockCount: number;
  availableFrom: ISODate;
  saleEndTime: string;
  
  // SEO and marketing
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  
  fields: FieldContainerInterface<ProductUIFieldsInterface> = {
    name: {
      label: 'Product Name',
      placeholder: 'Enter product name',
      title: 'The main product name displayed to customers'
    },
    description: {
      label: 'Full Description',
      placeholder: 'Detailed product description...',
      title: 'Complete product description with features and benefits'
    },
    shortDescription: {
      label: 'Short Description',
      placeholder: 'Brief product summary...',
      title: 'Brief description for product listings'
    },
    price: {
      label: 'Regular Price',
      placeholder: '0.00',
      title: 'Product price in USD',
      prepend: '$',
      append: 'USD'
    },
    salePrice: {
      label: 'Sale Price',
      placeholder: '0.00',
      title: 'Discounted price (optional)',
      prepend: '$',
      append: 'USD'
    },
    categoryId: {
      label: 'Category',
      placeholder: 'Select product category',
      title: 'Primary product category'
    },
    tagIds: {
      label: 'Tags',
      placeholder: 'Select product tags',
      title: 'Product tags for filtering and search'
    },
    brandId: {
      label: 'Brand',
      placeholder: 'Select brand',
      title: 'Product brand or manufacturer'
    },
    color: {
      label: 'Primary Color',
      placeholder: '#FF0000',
      title: 'Main product color'
    },
    inStock: {
      label: 'In Stock',
      title: 'Whether product is currently available'
    },
    availableFrom: {
      label: 'Available From',
      placeholder: 'Select availability date',
      title: 'Date when product becomes available'
    },
    saleEndTime: {
      label: 'Sale End Time',
      placeholder: 'Select time',
      title: 'Time when sale pricing ends'
    }
  };

  validationRules: ValidationRuleInterface = {
    name: ['required', 'string', 'min:3', 'max:100'],
    description: ['required', 'string', 'min:10'],
    shortDescription: ['required', 'string', 'max:200'],
    price: ['required', 'number', 'min:0'],
    salePrice: ['nullable', 'number', 'min:0'],
    categoryId: ['required', 'integer'],
    brandId: ['required', 'integer'],
    color: ['required', 'color_code'],
    stockCount: ['required', 'integer', 'min:0'],
    availableFrom: ['required', 'iso_date'],
    metaTitle: ['nullable', 'string', 'max:60'],
    metaDescription: ['nullable', 'string', 'max:160']
  };

  init(data: any = null): Product {
    data = !!data ? data : {};
    
    this.name = !!data.name ? String(data.name) : '';
    this.description = !!data.description ? String(data.description) : '';
    this.shortDescription = !!data.shortDescription ? String(data.shortDescription) : '';
    this.price = !!data.price ? Number(data.price) : 0;
    this.salePrice = !!data.salePrice ? Number(data.salePrice) : 0;
    this.categoryId = !!data.categoryId ? Number(data.categoryId) : 0;
    this.tagIds = !!data.tagIds ? data.tagIds : [];
    this.brandId = !!data.brandId ? Number(data.brandId) : 0;
    this.color = !!data.color ? String(data.color) : '#000000';
    this.inStock = !!data.inStock ? Boolean(data.inStock) : true;
    this.stockCount = !!data.stockCount ? Number(data.stockCount) : 0;
    this.availableFrom = !!data.availableFrom ? data.availableFrom : this.getCurrentISODate();
    this.saleEndTime = !!data.saleEndTime ? data.saleEndTime : '';
    
    return this;
  }
}

@Component({
  selector: 'app-product-form',
  template: `
    <form class="product-form">
      <div class="row">
        <!-- Basic Information -->
        <div class="col-12">
          <h3>Basic Information</h3>
        </div>
        
        <div class="col-12">
          <dd-input 
            [model]="product" 
            field="name"
            [enableCharacterCounter]="true"
            [maxLength]="100"
            [autoFocus]="true"
            (changed)="onProductChanged($event)">
          </dd-input>
        </div>
        
        <div class="col-12">
          <dd-textarea 
            [model]="product" 
            field="description"
            [rows]="6"
            [enableWordCounter]="true"
            [maxWords]="500"
            (changed)="onProductChanged($event)">
          </dd-textarea>
        </div>
        
        <div class="col-12">
          <dd-textarea 
            [model]="product" 
            field="shortDescription"
            [rows]="3"
            [enableCharacterCounter]="true"
            [maxLength]="200"
            (changed)="onProductChanged($event)">
          </dd-textarea>
        </div>
        
        <!-- Pricing -->
        <div class="col-12">
          <h3>Pricing</h3>
        </div>
        
        <div class="col-md-6">
          <dd-input 
            [model]="product" 
            field="price"
            type="number"
            inputClass="form-control text-right"
            (changed)="onPriceChanged($event)">
          </dd-input>
        </div>
        
        <div class="col-md-6">
          <dd-input 
            [model]="product" 
            field="salePrice"
            type="number"
            inputClass="form-control text-right"
            (changed)="onPriceChanged($event)">
          </dd-input>
        </div>
        
        <!-- Categorization -->
        <div class="col-12">
          <h3>Categorization</h3>
        </div>
        
        <div class="col-md-6">
          <dd-select 
            mode="simple"
            [model]="product" 
            field="categoryId"
            [items]="categories"
            text="name"
            valueField="id"
            (selected)="onCategoryChanged($event)">
          </dd-select>
        </div>
        
        <div class="col-md-6">
          <dd-select 
            mode="simple"
            [model]="product" 
            field="brandId"
            [items]="brands"
            text="name"
            valueField="id">
          </dd-select>
        </div>
        
        <div class="col-12">
          <dd-select 
            mode="multiple"
            [model]="product" 
            field="tagIds"
            [items]="tags"
            text="name"
            valueField="id"
            unselectedText="Select product tags...">
          </dd-select>
        </div>
        
        <!-- Physical Attributes -->
        <div class="col-12">
          <h3>Physical Attributes</h3>
        </div>
        
        <div class="col-md-6">
          <dd-input-color 
            [model]="product" 
            field="color">
          </dd-input-color>
        </div>
        
        <div class="col-md-6">
          <dd-input 
            [model]="product" 
            field="weight"
            type="number"
            append="kg">
          </dd-input>
        </div>
        
        <!-- Availability -->
        <div class="col-12">
          <h3>Availability</h3>
        </div>
        
        <div class="col-md-4">
          <dd-input-checkbox 
            [model]="product" 
            field="inStock">
          </dd-input-checkbox>
        </div>
        
        <div class="col-md-4">
          <dd-input-date 
            [model]="product" 
            field="availableFrom"
            format="DD/MM/YYYY">
          </dd-input-date>
        </div>
        
        <div class="col-md-4">
          <dd-input-time 
            [model]="product" 
            field="saleEndTime"
            [format]="24">
          </dd-input-time>
        </div>
        
        <!-- Actions -->
        <div class="col-12 mt-4">
          <button type="button" 
                  class="btn btn-primary me-2"
                  [disabled]="!isFormValid"
                  (click)="saveProduct()">
            Save Product
          </button>
          <button type="button" 
                  class="btn btn-secondary"
                  (click)="previewProduct()">
            Preview
          </button>
        </div>
      </div>
    </form>
  `
})
export class ProductFormComponent {
  product = new Product();
  
  // Data for selects
  categories: Category[] = [];
  brands: Brand[] = [];
  tags: Tag[] = [];
  
  // Service integration
  productService = new ProxyService<Product>(new Product());
  
  get isFormValid(): boolean {
    return this.product.validationErrors.length === 0;
  }
  
  ngOnInit() {
    this.loadFormData();
  }
  
  async loadFormData() {
    // Load all required data for form
    this.categories = await this.categoryService.getAll().toPromise();
    this.brands = await this.brandService.getAll().toPromise();
    this.tags = await this.tagService.getAll().toPromise();
  }
  
  onProductChanged(model: Product) {
    console.log('Product updated:', model);
    // Auto-save draft every few seconds
    this.autoSaveDraft();
  }
  
  onCategoryChanged(categoryId: number) {
    // Update subcategory options based on selected category
    this.loadSubcategoriesFor(categoryId);
  }
  
  onPriceChanged(model: Product) {
    // Validate sale price is less than regular price
    if (model.salePrice > model.price) {
      // Add custom validation error
      this.product.validationErrors.push({
        field: 'salePrice',
        message: 'Sale price cannot be higher than regular price'
      });
    }
  }
  
  saveProduct() {
    if (this.isFormValid) {
      this.productService.save(this.product).subscribe({
        next: (result) => {
          console.log('Product saved successfully');
          this.router.navigate(['/products']);
        },
        error: (error) => {
          console.error('Failed to save product:', error);
        }
      });
    }
  }
}
```

### Example 2: Advanced User Registration Form

**Multi-step registration with complex validation and dependent fields:**

```typescript
export class UserRegistration extends BaseModel {
  // Personal information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: ISODate;
  
  // Address information
  countryId: number;
  stateId: number;
  cityId: number;
  address: string;
  postalCode: string;
  
  // Account preferences
  preferredLanguage: string;
  timezone: string;
  notifications: boolean;
  marketingEmails: boolean;
  
  // Professional information
  jobTitle: string;
  company: string;
  industry: string;
  skillIds: number[] = [];
  
  fields = {
    firstName: {
      label: 'First Name',
      placeholder: 'Enter your first name'
    },
    email: {
      label: 'Email Address',
      placeholder: 'your.email@example.com'
    },
    countryId: {
      label: 'Country',
      placeholder: 'Select your country'
    },
    skillIds: {
      label: 'Skills',
      placeholder: 'Select your skills'
    }
    // ... other field definitions
  };

  validationRules = {
    firstName: ['required', 'string', 'min:2', 'max:50'],
    lastName: ['required', 'string', 'min:2', 'max:50'],
    email: ['required', 'email', 'unique:users,email'],
    phone: ['required', 'phonenumber'],
    birthDate: ['required', 'iso_date', 'before:18_years_ago'],
    countryId: ['required', 'integer'],
    address: ['required', 'string', 'min:10'],
    postalCode: ['required', 'string'],
    preferredLanguage: ['required', 'string'],
    jobTitle: ['nullable', 'string', 'max:100'],
    company: ['nullable', 'string', 'max:100']
  };
}

@Component({
  template: `
    <div class="registration-wizard">
      <!-- Step indicators -->
      <div class="steps-indicator mb-4">
        <div class="step" [class.active]="currentStep === 1" [class.completed]="currentStep > 1">
          1. Personal Info
        </div>
        <div class="step" [class.active]="currentStep === 2" [class.completed]="currentStep > 2">
          2. Address
        </div>
        <div class="step" [class.active]="currentStep === 3" [class.completed]="currentStep > 3">
          3. Professional
        </div>
        <div class="step" [class.active]="currentStep === 4">
          4. Preferences
        </div>
      </div>
      
      <!-- Step 1: Personal Information -->
      <div *ngIf="currentStep === 1" class="step-content">
        <h3>Personal Information</h3>
        
        <div class="row">
          <div class="col-md-6">
            <dd-input [model]="registration" field="firstName" [autoFocus]="true"></dd-input>
          </div>
          <div class="col-md-6">
            <dd-input [model]="registration" field="lastName"></dd-input>
          </div>
          <div class="col-12">
            <dd-input [model]="registration" field="email" type="email"></dd-input>
          </div>
          <div class="col-12">
            <dd-input [model]="registration" field="phone"></dd-input>
          </div>
          <div class="col-12">
            <dd-input-date [model]="registration" field="birthDate"></dd-input-date>
          </div>
        </div>
      </div>
      
      <!-- Step 2: Address Information -->
      <div *ngIf="currentStep === 2" class="step-content">
        <h3>Address Information</h3>
        
        <div class="row">
          <div class="col-12">
            <dd-select 
              mode="simple"
              [model]="registration" 
              field="countryId"
              [items]="countries"
              text="name"
              (selected)="onCountryChanged($event)">
            </dd-select>
          </div>
          <div class="col-md-6">
            <dd-select 
              mode="simple"
              [model]="registration" 
              field="stateId"
              [items]="states"
              text="name"
              [disabled]="!registration.countryId"
              (selected)="onStateChanged($event)">
            </dd-select>
          </div>
          <div class="col-md-6">
            <dd-select 
              mode="autocomplete"
              [model]="registration" 
              field="cityId"
              [items]="cities"
              text="name"
              [disabled]="!registration.stateId">
            </dd-select>
          </div>
          <div class="col-12">
            <dd-textarea [model]="registration" field="address" [rows]="3"></dd-textarea>
          </div>
          <div class="col-md-6">
            <dd-input [model]="registration" field="postalCode"></dd-input>
          </div>
        </div>
      </div>
      
      <!-- Step 3: Professional Information -->
      <div *ngIf="currentStep === 3" class="step-content">
        <h3>Professional Information</h3>
        
        <div class="row">
          <div class="col-md-6">
            <dd-input [model]="registration" field="jobTitle"></dd-input>
          </div>
          <div class="col-md-6">
            <dd-input [model]="registration" field="company"></dd-input>
          </div>
          <div class="col-12">
            <dd-select 
              mode="simple"
              [model]="registration" 
              field="industry"
              [items]="industries"
              text="name">
            </dd-select>
          </div>
          <div class="col-12">
            <dd-select 
              mode="multiple"
              [model]="registration" 
              field="skillIds"
              [items]="skills"
              text="name"
              valueField="id"
              [dialogSettings]="skillsDialogSettings">
            </dd-select>
          </div>
        </div>
      </div>
      
      <!-- Step 4: Preferences -->
      <div *ngIf="currentStep === 4" class="step-content">
        <h3>Account Preferences</h3>
        
        <div class="row">
          <div class="col-md-6">
            <dd-select 
              mode="simple"
              [model]="registration" 
              field="preferredLanguage"
              [items]="languages"
              text="name">
            </dd-select>
          </div>
          <div class="col-md-6">
            <dd-select 
              mode="simple"
              [model]="registration" 
              field="timezone"
              [items]="timezones"
              text="displayName">
            </dd-select>
          </div>
          <div class="col-12">
            <dd-input-checkbox [model]="registration" field="notifications"></dd-input-checkbox>
          </div>
          <div class="col-12">
            <dd-input-checkbox [model]="registration" field="marketingEmails"></dd-input-checkbox>
          </div>
        </div>
      </div>
      
      <!-- Navigation buttons -->
      <div class="step-navigation mt-4">
        <button type="button" 
                class="btn btn-secondary me-2"
                [disabled]="currentStep === 1"
                (click)="previousStep()">
          Previous
        </button>
        <button type="button" 
                class="btn btn-primary"
                [disabled]="!canProceed()"
                (click)="nextStep()"
                *ngIf="currentStep < 4">
          Next
        </button>
        <button type="button" 
                class="btn btn-success"
                [disabled]="!canComplete()"
                (click)="completeRegistration()"
                *ngIf="currentStep === 4">
          Complete Registration
        </button>
      </div>
    </div>
  `
})
export class UserRegistrationComponent {
  registration = new UserRegistration();
  currentStep = 1;
  
  // Data for dependent dropdowns
  countries: Country[] = [];
  states: State[] = [];
  cities: City[] = [];
  
  // Professional data
  industries: Industry[] = [];
  skills: Skill[] = [];
  
  // System data
  languages: Language[] = [];
  timezones: Timezone[] = [];
  
  canProceed(): boolean {
    // Validate current step fields
    switch (this.currentStep) {
      case 1:
        return this.validateFields(['firstName', 'lastName', 'email', 'phone', 'birthDate']);
      case 2:
        return this.validateFields(['countryId', 'stateId', 'cityId', 'address', 'postalCode']);
      case 3:
        return true; // Professional info is optional
      case 4:
        return this.validateFields(['preferredLanguage', 'timezone']);
      default:
        return false;
    }
  }
  
  onCountryChanged(countryId: number) {
    this.registration.stateId = 0;
    this.registration.cityId = 0;
    this.states = [];
    this.cities = [];
    
    if (countryId) {
      this.locationService.getStatesForCountry(countryId).subscribe(states => {
        this.states = states;
      });
    }
  }
  
  onStateChanged(stateId: number) {
    this.registration.cityId = 0;
    this.cities = [];
    
    if (stateId) {
      this.locationService.getCitiesForState(stateId).subscribe(cities => {
        this.cities = cities;
      });
    }
  }
}
```

## Troubleshooting Guide

### Common Issues and Solutions

**1. "Cannot read property 'fields' of undefined"**
```typescript
// Problem: Model not initialized
<dd-input [model]="user" field="name"></dd-input>  // user is undefined

// Solution: Always initialize models
export class MyComponent {
  user = new User();  // ✓ Initialized
  // OR
  user: User;
  ngOnInit() {
    this.user = new User();
  }
}
```

**2. "Validation not working"**
```typescript
// Problem: Missing validation rules
export class User extends BaseModel {
  name: string;
  // Missing validationRules!
}

// Solution: Define validation rules
export class User extends BaseModel {
  name: string;
  
  validationRules = {
    name: ['required', 'min:2']  // ✓ Validation rules defined
  };
}
```

**3. "Select dropdown shows [object Object]"**
```typescript
// Problem: Wrong text property
<dd-select [items]="users" text="fullName"></dd-select>  // users don't have fullName

// Solution: Use correct property names
<dd-select [items]="users" text="name" valueField="id"></dd-select>
```

**4. "Character counter not showing"**
```typescript
// Problem: Counter not enabled
<dd-input [model]="user" field="name"></dd-input>

// Solution: Enable counter explicitly
<dd-input 
  [model]="user" 
  field="name"
  [enableCharacterCounter]="true"
  [maxLength]="50">
</dd-input>
```

**5. "FontAwesome icons not displaying"**
```typescript
// Problem: Icons not imported
// Solution: Import icons in app.module.ts
import { faCheckSquare, faSquare } from '@fortawesome/free-solid-svg-icons';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';

export class AppModule {
  constructor(library: FaIconLibrary) {
    library.addIcons(faCheckSquare, faSquare);
  }
}
```

## Best Practices and Performance

### 1. **Model Initialization Patterns**

**✓ Good:**
```typescript
export class UserFormComponent {
  user = new User();  // Initialize immediately
  
  loadUser(id: number) {
    this.userService.getOne(id).subscribe(userData => {
      this.user = new User().init(userData);  // Re-initialize with data
    });
  }
}
```

**❌ Avoid:**
```typescript
export class UserFormComponent {
  user: User;  // Uninitialized - will cause errors
  
  ngOnInit() {
    // Components already trying to access user.fields before this runs
    this.user = new User();
  }
}
```

### 2. **Efficient Select Data Loading**

**✓ Good:**
```typescript
export class FormComponent {
  // Load static data once
  countries$ = this.countryService.getAll().pipe(shareReplay(1));
  
  // Load dependent data as needed
  states$ = this.form.get('countryId')?.valueChanges.pipe(
    distinctUntilChanged(),
    switchMap(countryId => this.stateService.getByCountry(countryId)),
    shareReplay(1)
  );
}
```

**❌ Avoid:**
```typescript
export class FormComponent {
  // Loading data on every change
  onCountryChanged(countryId: number) {
    this.stateService.getByCountry(countryId).subscribe(states => {
      this.states = states;  // No caching, multiple API calls
    });
  }
}
```

### 3. **Validation Performance**

**✓ Good:**
```typescript
export class User extends BaseModel {
  validationRules = {
    email: ['required', 'email'],  // Simple, fast rules
    name: ['required', 'min:2', 'max:50']
  };
  
  // Custom validation for complex scenarios
  customValidatePassword(): boolean {
    return this.password.length >= 8 && /[A-Z]/.test(this.password);
  }
}
```

**❌ Avoid:**
```typescript
export class User extends BaseModel {
  validationRules = {
    // Expensive regex on every keystroke
    email: ['required', 'regex:/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/']
  };
}
```

---

## Public API Index (machine-readable summary)

Unless noted otherwise, the symbols below are exported from `@netdjw/ddata-ui-input` (`projects/ddata-ui-input/src/public-api.ts`). The library is **NgModule-based**: all components are declared in `DdataUiInputModule` (`standalone: false`); there is no `forRoot()`.

| Symbol | Kind | Selector / Notes | Exported by NgModule |
|--------|------|------------------|----------------------|
| `DdataUiInputModule` | NgModule | import once where inputs are used; no providers (the picker panels need only `@angular/cdk`) | - |
| `DdataInputComponent` | component | `dd-input` | yes |
| `DdataInputCheckboxComponent` | component | `dd-input-checkbox` | yes |
| `DdataInputColorComponent` | component | `dd-input-color` | yes |
| `DdataInputDateComponent` | component | `dd-input-date` | yes |
| `DdataInputDateRangeComponent` | component | `dd-input-date-range` | yes |
| `DdataCalendarPanelComponent` | component | `dd-calendar-panel` (calendar grid: `value`, `min`, `max`, `weekStart`, `rangeStart`, `rangeEnd`, `autoFocus`; outputs `valueChange`, `monthChange`, `hoverChange`) | yes |
| `PickerOverlayService` / `PickerOverlayRef` / `PickerOverlayConfigInterface` | service / class / interface | `open({ origin, template, viewContainerRef?, ariaLabel, role: 'dialog' \| 'listbox' \| 'none', panelClass?, id?, returnFocusTo?, width?, minWidth? })` → `PickerOverlayRef` (`closed`, `close(restoreFocus = true)`, `isOpen`, `id`, `updatePosition()`); CDK overlay below the field, closes on Escape / outside click; `role: 'none'` leaves the pane without a role and a name | - |
| `DateStructInterface`, `DdQuickPick`, `DdRangeQuickPick`, `DdDateTimeValueInterface`, `DdDateRangeValueInterface`, `CalendarDayInterface` | models | date picker types | - |
| `DdataInputTimeComponent` | component | `dd-input-time` | yes |
| `DdataAutocompleteComponent` | component | `dd-autocomplete` (server-side search combobox; `search`, `recent`, `resolve`, `createNew`; outputs `selected`, `changed`, `created`, `queryChange`); its panel `dd-autocomplete-panel` is internal (declared, not exported) | yes |
| `AutocompleteItem`, `AutocompleteCreateAction` / `AutocompleteCreateActionInterface`, `AutocompleteItemContext` / `AutocompleteItemContextInterface` | types | `dd-autocomplete` item, create action and `itemTemplate` context | - |
| `DdataTimePanelComponent` | component | `dd-time-panel` (time panel: `value`, `step`, `format`, `min`, `max`, `quickPicks`, `autoFocus`, labels; outputs `valueChange`, `cancelled`) | yes |
| `DdataTextareaComponent` | component | `dd-textarea` | yes |
| `DdataSelectComponent` | component | `dd-select` (wrapper, delegates by `mode`) | yes |
| `DdataSimpleSelectComponent` | component | `dd-simple-select` | yes |
| `DdataAutocompleteSelectComponent` | component | `dd-autocomplete-select` | yes |
| `DdataMultipleSelectComponent` | component | `dd-multiple-select` | yes |
| `DdataMultipleSelectDialogComponent` | component | `dd-multiple-select-dialog` | yes |
| `DdataInputSearchComponent` | component | `dd-search` | yes |
| `CharacterCounterComponent` | component | `character-counter` (element selector) | yes |
| `WordCounterComponent` | component | `dd-word-counter`; declared in the module but **neither exported by the module nor by `public-api.ts`** (internal; used by `dd-input`/`dd-textarea`) | no |
| `DescriptionPipe` | pipe | see DescriptionPipe section | yes |
| `InputHelperService` / `InputHelperServiceInterface` | service / interface | see InputHelperService section | - |
| `SelectType` | type | `'simple' \| 'single' \| 'multiple' \| 'autocomplete'` | - |
| `DialogContentItem`, `DialogContentWithOptions`, `DialogContentInterface`, `OptionsInterface`, `DialogContentWithOptionsInterface` | models | dialog configuration | - |
| `IconSetInterface` | interface | `{ [key: string]: IconDefinition }` | - |
| `SearchInterface`, `SearchUIFieldsInterface`, `SearchModel`, `SearchResultInterface`, `SearchResultModel` | models | used by `dd-search` | - |

Note: `ComponentRendererService` (`lib/services/select/component-renderer.service.ts`) is **not** in `public-api.ts`; it is internal to the multiple-select dialog.

## Select Sub-Components

`dd-select` renders one of the sub-components according to `mode: SelectType`. They can also be used directly. Shared inputs (all four select components): `wrapperClass='dd-field'`, `inputBlockClass='dd-field-control'`, `inputBlockExtraClass=''` (deprecated, does nothing), `labelClass='form-label'`, `helpText=''`, `errorText=''`, `errorSuggestion=''`, `counterPlacement='label'` (no counter in a select), `size='md'`, `layout='stacked'`, `chevronIcon=faChevronDown`, `showLabel=true`, `labelText=''`, `prepend=''`, `append=''`, `isRequired=false`, `disabled=false`, `disabledAppearance=false`, `addEmptyOption=true`, `model`, `field='id'`, `items: Array<unknown>=[]`, `text='name'`, `valueField='id'`. Shared outputs: `selected: EventEmitter<unknown>`, `selectModel: EventEmitter<unknown>`.

| Component | Extra inputs | Extra outputs/methods | `unselectedText` default |
|-----------|--------------|-----------------------|--------------------------|
| `DdataSimpleSelectComponent` | - | `selectItem(): void` | `'Válassz'` |
| `DdataAutocompleteSelectComponent` | - | `onInputFocus()`, `onInput(event)`, `onKeydown(event: KeyboardEvent)` (arrow/enter navigation), `selectItem(item, index?)`, `getOptionId(index)`, `getActiveDescendant()`; closes on outside click (`onClickOutside`) | `'Válassz vagy írj...'` |
| `DdataMultipleSelectComponent` | `mode: SelectType='multiple'`, `disableShowSelectedItems=false`, `showIcon=false`, `selectedElementsBlockClass`, `selectedElementsBlockExtraClass`, `dialogSettings: DialogContentWithOptionsInterface` | `showModal()`, `hideModal()`, `onTriggerKeydown(event)` (Enter/Space open the dialog), `deleteFromMultipleSelectedList(item)`, `getObjectFieldName()`; the `div[role=combobox]` trigger is focusable and named by the label through `aria-labelledby` (`aria-label` when `showLabel=false`) | `'Válassz'` |
| `DdataMultipleSelectDialogComponent` | `settings`, `method: 'create-edit' \| 'list'='list'`, `mode`, `model`, `field`, `text`, `valueField`, `items`, `modalTitle='Dialog'` | output `selectionFinished`; `hideModal()` | - |

```html
<dd-autocomplete-select [model]="user" field="countryId" [items]="countries" text="name" valueField="id"
  (selected)="onCountry($event)"></dd-autocomplete-select>

<dd-multiple-select [model]="user" field="roles" [items]="roles" mode="multiple"
  [dialogSettings]="dialogSettings"></dd-multiple-select>
```

```typescript
import { DialogContentWithOptionsInterface } from '@netdjw/ddata-ui-input';

dialogSettings: DialogContentWithOptionsInterface = {
  listComponent: RoleListComponent,          // component rendered in the dialog
  listOptions: {
    multipleSelectEnabled: true,
    isSelectionList: true,
    loadData: true,                           // false => use `models` below
    filter: { active: true },
    models: []                                // only used when loadData === false
  },
  createEditComponent: RoleEditComponent,     // optional, for method='create-edit'
  createEditOptions: { isModal: true }
};
```

### Dialog models

```typescript
interface OptionsInterface {
  saveModel?: Observable<unknown>; select?: Observable<unknown>; isModal?: boolean;
  multipleSelectEnabled?: boolean; isSelectionList?: boolean; selectedElements?: Array<unknown>;
  models?: Array<unknown>; loadData?: boolean; filter?: unknown; datasArrived?: BehaviorSubject<number>;
}
interface DialogContentInterface extends OptionsInterface { component: unknown; data: unknown; }
interface DialogContentWithOptionsInterface {
  createEditComponent?: Type<unknown>; createEditOptions?: OptionsInterface;
  listComponent?: Type<unknown>; listOptions?: OptionsInterface;
}
class DialogContentItem { constructor(public component: Type<unknown>, public data: unknown) {} }
class DialogContentWithOptions { constructor(public component: Type<unknown>, public options: unknown) {} }
```

A component used as `listComponent`/`createEditComponent` should implement the `OptionsInterface` fields it relies on (`selectedElements`, `models`, `datasArrived`, ...), because the renderer sets them on the created instance.

### ComponentRendererService (internal)

Fluent API (every setter returns the service): `setMethod('create-edit' | 'list' = 'list')`, `setSettings(settings)`, `setDialogHost(viewContainerRef)` (logs error on falsy), `setComponentRef(ref)`, `render(): DialogContentInterface | undefined` (clears host, creates component, sets `model` if present, for `list` applies `multipleSelectEnabled`, `isSelectionList`, `loadData`, `filter ?? {}`, preset `models` + `datasArrived.next(Math.random())` when `loadData` is falsy; always sets `isModal = true`), `getSelectedModels()` (`[]` if no instance), `setSelectedModels(models)` (`null` -> `[]`), `resetSelectedModels()`. Constructed with `new ComponentRendererService(changeDetectorRef)`.

## Counter Components

`CharacterCounterComponent` (`<character-counter>`): inputs `maxLength: number = 0`, `currentLength: string | null | undefined` (setter; falsy -> `''`; despite its name it receives the **text**, not a number).

`WordCounterComponent` (`<dd-word-counter>`, OnPush): inputs `maxLength = 0`, `currentLength: string | null | undefined` (setter; falsy values are ignored, so the previous text stays); output `maxLengthReached: EventEmitter<boolean>`; `static countWords(value: unknown): number` (returns `0` for non-strings/empty, otherwise `value.split(',').length` — words are **comma separated**, i.e. it counts tags/keywords); `wordsNumber(): number` (emits `maxLengthReached` with `maxLength > 0 && count > maxLength`). Normally enabled via `[enableCharacterCounter]` / `[enableWordCounter]` on `dd-input` and `dd-textarea` rather than used directly.

## Search and Icon Models

```typescript
interface SearchUIFieldsInterface { searchText: string; name: string; description: string; type: string; found_model_name: string; url: string; }
interface SearchInterface extends SearchUIFieldsInterface, BaseModelInterface<SearchInterface>, BaseModelWithoutTypeDefinitionInterface { id: ID; icon: IconDefinition; }
interface SearchResultInterface {
  id: ID; name: string; description: string;
  type: string;              // table the result comes from
  found_model_name: string;
  icon: IconDefinition;      // FontAwesome icon shown before the result
  url: string;               // result is rendered as a link to this URL
  init(data?: unknown): SearchResultInterface;
}
interface IconSetInterface { [key: string]: IconDefinition; }
```

## Development Notes for Agents

- Source: `projects/ddata-ui-input/src`; per-component docs: `projects/ddata-ui-input/src/doc/*.md`; testing rules: `.github/instructions/ddata-ui-input-testing.instructions.md`.
- Every new public symbol must be exported from `public-api.ts`, declared (and, if usable by consumers, exported) in `ddata-ui-input.module.ts`, and have a `*.spec.ts`.
- Components are `standalone: false`; do not add `imports` to `@Component`.
- Peer dependencies are in `projects/ddata-ui-input/package.json` (Angular `>=22.1.1 <23`); bump the package version when publishing changes.
- Build/test: `ng build ddata-ui-input`, `ng test ddata-ui-input --watch=false --browsers=ChromeHeadless`.
