import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appNumbersOnly]'
})
export class NumbersOnlyDirective {
  constructor(private el: ElementRef, private control: NgControl) {}

  @HostListener('input', ['$event']) onChange(event: Event): void {
    const inputElement = this.el.nativeElement;
    const inputValue: string = inputElement.value;

    // Replace any characters that are not digits, minus sign, or dot
    const sanitizedValue: string = inputValue.replace(/[^0-9.-]/g, '');

    // Allow only one minus sign at the beginning
    const formattedValue: string = sanitizedValue
      .replace(/^-/, '$')
      .replace(/-/g, '')
      .replace('$', '-')
      .replace(/\.+/g, (match, offset, original) => (offset === original.indexOf('.') ? '.' : ''));

    // Update the value of the input element with the formatted value
    this.control.control.setValue(formattedValue, { emitEvent: false });
  }
}
