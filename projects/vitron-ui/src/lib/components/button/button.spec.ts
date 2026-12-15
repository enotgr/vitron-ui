import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VuiButton } from './button';

describe('Button', () => {
  let component: VuiButton;
  let fixture: ComponentFixture<VuiButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VuiButton]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VuiButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('supports a solid action and disabling glass distortion', () => {
    fixture.componentRef.setInput('variant', 'solid');
    fixture.componentRef.setInput('liquid', false);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('button.solid')).toBeTruthy();
    expect(root.querySelector('.vitron-glass-filter.non-liquid')).toBeTruthy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('VuiButton loading state', () => {
  it('blocks activation while busy and respects an independent disabled state', () => {
    const fixture = TestBed.createComponent(VuiButton);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const click = jasmine.createSpy();
    button.addEventListener('click', click);
    expect(button.disabled).toBeFalse();
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.querySelector('vui-spinner')).toBeTruthy();
    button.click();
    expect(click).not.toHaveBeenCalled();
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('loading', false);
    fixture.detectChanges();
    expect(button.disabled).toBeTrue();
    expect(button.hasAttribute('aria-busy')).toBeFalse();
    expect(button.querySelector('vui-spinner')).toBeNull();
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    button.click();
    expect(click).toHaveBeenCalledTimes(1);
  });
});
