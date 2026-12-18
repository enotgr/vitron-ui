import { APP_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { generateElementId } from './generate-element-id.util';

describe('Generated element IDs', () => {
  function render(app: string) {
    TestBed.configureTestingModule({ providers: [{ provide: APP_ID, useValue: app }] });
    return TestBed.runInInjectionContext(() => [
      generateElementId('vui-input'), generateElementId('vui-accordion'), generateElementId('vui-input'),
    ]);
  }

  it('restarts the sequence for a new app rendering the same view', () => {
    const server = render('workspace');
    expect(new Set(server).size).toBe(server.length);
    TestBed.resetTestingModule();
    expect(render('workspace')).toEqual(server);
  });

  it('does not collide across applications with distinct APP_ID values', () => {
    const first = render('one');
    TestBed.resetTestingModule();
    const second = render('two');
    expect(first.some(id => second.includes(id))).toBeFalse();
  });
});
