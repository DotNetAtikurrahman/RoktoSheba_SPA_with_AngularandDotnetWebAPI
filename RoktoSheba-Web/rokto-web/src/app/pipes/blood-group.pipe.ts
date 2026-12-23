import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'bloodGroup' })
export class BloodGroupPipe implements PipeTransform {
  transform(value: string): string {
    return value.replace('Positive', '+').replace('Negative', '−');
  }
}
