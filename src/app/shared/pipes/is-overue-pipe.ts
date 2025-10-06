import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'isOverue'
})
export class IsOveruePipe implements PipeTransform {

  transform(date: Date | string |null): boolean {
    if(!date) return false;

    return new Date(date) < new Date();
  }

}
