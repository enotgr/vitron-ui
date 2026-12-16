import 'zone.js';
import { version } from '../projects/vitron-ui/package.json';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import {
  VuiGlassFilter, VuiCard, VuiButton, VuiInput, VuiCheckbox, VuiRadio, VuiTextarea,
  VuiSelect, VuiSpinner, VuiAlert, VuiDialog, VuiTabs, VuiTab, VuiAccordion,
  VuiAccordionItem, VuiProgress, VuiBadge, VuiSwitch
} from 'vitron-ui';

@Component({
  selector: 'demo-root',
  imports: [
    ReactiveFormsModule, VuiGlassFilter, VuiCard, VuiButton, VuiInput, VuiCheckbox, VuiRadio,
    VuiTextarea, VuiSelect, VuiSpinner, VuiAlert, VuiDialog, VuiTabs, VuiTab, VuiAccordion,
    VuiAccordionItem, VuiProgress, VuiBadge, VuiSwitch
  ],
  templateUrl: './preview.html',
})
class Preview {
  readonly version = version;
  title = new FormControl('Customer dashboard');
  readonly email = new FormControl('alex@example.com');
  readonly password = new FormControl('demo-placeholder');
  dark = signal(true);
  distortion = signal(true);
  saving = signal(false);
  saved = signal(true);
  notify = new FormControl(true);
  access = new FormControl('team');

  save() {
    if (this.saving()) return;
    this.saving.set(true);
    this.saved.set(false);
    setTimeout(() => {
      this.saving.set(false);
      this.saved.set(true);
    }, 1800);
  }
}
bootstrapApplication(Preview);
