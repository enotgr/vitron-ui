import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VuiAccordion, VuiAccordionItem } from './accordion';

@Component({
  imports: [VuiAccordion, VuiAccordionItem],
  template: `
    <vui-accordion [multiple]="multiple">
      <ng-template vuiAccordionItem="Account" [(expanded)]="account"><input /></ng-template>
      <ng-template vuiAccordionItem="Billing" [(expanded)]="billing">Billing details</ng-template>
    </vui-accordion>
    <vui-accordion>
      <ng-template vuiAccordionItem="Other" [expanded]="true">Other details</ng-template>
    </vui-accordion>
  `,
})
class Settings {
  multiple = false;
  account = true;
  billing = false;
}

describe('VuiAccordion', () => {
  function setup(multiple = false) {
    const fixture = TestBed.createComponent(Settings);
    fixture.componentInstance.multiple = multiple;
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [account, billing, other] = Array.from(root.querySelectorAll('details'));
    return { fixture, account, billing, other };
  }

  it('opens one section at a time and keeps separate groups independent', async () => {
    const { fixture, account, billing, other } = setup();
    expect(account.open).toBeTrue();
    const changed = [account, billing].map(section => new Promise<void>(resolve => {
      section.addEventListener('toggle', () => resolve(), { once: true });
    }));
    billing.querySelector('summary')!.click();
    await Promise.all(changed);
    expect(account.open).toBeFalse();
    expect(fixture.componentInstance.account).toBeFalse();
    expect(fixture.componentInstance.billing).toBeTrue();
    expect(other.open).toBeTrue();
  });

  it('supports simultaneous sections, external updates and preserved content', () => {
    const { fixture, account, billing } = setup(true);
    const field = account.querySelector('input')!;
    field.value = 'Unsaved';
    billing.querySelector('summary')!.click();
    expect(account.open).toBeTrue();
    expect(billing.open).toBeTrue();
    fixture.componentInstance.account = false;
    fixture.detectChanges();
    expect(account.open).toBeFalse();
    account.querySelector('summary')!.click();
    expect(account.querySelector('input')!.value).toBe('Unsaved');
  });
});
