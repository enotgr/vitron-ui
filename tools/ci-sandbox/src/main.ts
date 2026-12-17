import 'zone.js';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VuiButton, VuiGlassFilter } from 'vitron-ui';

@Component({
  selector: 'sandbox-root',
  imports: [VuiButton, VuiGlassFilter],
  template: '<vui-glass-filter /><vui-button variant="solid">Save</vui-button>',
})
class Sandbox {}

bootstrapApplication(Sandbox);
