import 'zone.js';
import { version } from '../projects/vitron-ui/package.json';
import { Component, signal, viewChild } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import {
  VuiMode, type VuiRenderMode, VuiGlassFilter, VuiCard, VuiButton, VuiInput, VuiCheckbox, VuiRadio, VuiTextarea,
  VuiSelect, VuiSpinner, VuiAlert, VuiDialog, VuiTabs, VuiTab, VuiAccordion,
  VuiAccordionItem, VuiProgress, VuiBadge, VuiSwitch
} from 'vitron-ui';

@Component({
  selector: 'demo-root',
  imports: [
    ReactiveFormsModule, FormsModule, VuiMode, VuiGlassFilter, VuiCard, VuiButton, VuiInput, VuiCheckbox, VuiRadio,
    VuiTextarea, VuiSelect, VuiSpinner, VuiAlert, VuiDialog, VuiTabs, VuiTab, VuiAccordion,
    VuiAccordionItem, VuiProgress, VuiBadge, VuiSwitch
  ],
  templateUrl: './preview.html',
})
class Preview {
  readonly version = version;
  title = new FormControl('Customer dashboard');
  readonly email = new FormControl('');
  readonly password = new FormControl('');
  readonly defaultAccent = '#2453d4';
  readonly accent = signal(this.defaultAccent);
  dark = signal(true);
  readonly density = new FormControl('1', { nonNullable: true });
  readonly radius = signal(12);
  mode: VuiRenderMode = 'liquid';
  readonly syncing = signal(false);
  readonly uploaded = signal(65);
  saving = signal(false);
  saved = signal(true);
  notify = new FormControl(true);
  access = new FormControl('team');

  readonly seats = new FormControl<number | null>(3);
  readonly alias = new FormControl('Alex', { updateOn: 'blur' });
  seatEdits = 0;
  digest = 'daily';
  digestEdits = 0;

  readonly invitation = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    role: new FormControl('Editor', { nonNullable: true }),
  });
  private readonly inviteEmail = viewChild.required<VuiInput>('inviteEmail');
  invited = false;

  get emailError(): string {
    const email = this.invitation.controls.email;
    if (email.hasError('taken')) return 'This address already has an invitation.';
    return email.hasError('required') ? 'Enter a work email.' : 'Enter a valid email address.';
  }

  invite(): void {
    const email = this.invitation.controls.email;
    if (email.value.toLowerCase() === 'taken@example.com') email.setErrors({ taken: true });
    this.invited = this.invitation.valid;
    if (!this.invited) {
      this.invitation.markAllAsTouched();
      this.inviteEmail().focusControl();
    }
  }

  resetEvents() {
    this.seats.reset(3);
    this.alias.reset('Alex');
    this.digest = 'daily';
    this.seatEdits = this.digestEdits = 0;
  }

  syncFiles() {
    if (this.syncing()) return;
    this.syncing.set(true);
    setTimeout(() => {
      this.uploaded.set(100);
      this.syncing.set(false);
    }, 3000);
  }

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
