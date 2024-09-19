import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'showNegative',
  // standalone: true
})
export class ShowNegativePipe implements PipeTransform {

  // transform(value: unknown, ...args: unknown[]): unknown {
  //   return null;
  // }

  transform(value: number, minFractionDigits: number, maxFractionDigits: number): string {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: minFractionDigits,
      maximumFractionDigits: maxFractionDigits
    }).format(value);
  }

}
