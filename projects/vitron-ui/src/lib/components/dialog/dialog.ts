import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'vui-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dialog.html',
  styleUrl: './dialog.scss',
})
export class VuiDialog {
  private readonly panel = viewChild.required<ElementRef<HTMLDialogElement>>('panel');

  readonly label = input.required<string>();
  readonly closeLabel = input('Close');
  readonly closed = output<string>();

  showModal(): void {
    const dialog = this.panel().nativeElement;
    if (!dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    }
  }

  close(value = ''): void {
    this.panel().nativeElement.close(value);
  }
}
