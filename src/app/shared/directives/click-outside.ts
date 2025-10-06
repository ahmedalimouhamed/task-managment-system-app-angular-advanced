import { Directive, ElementRef, EventEmitter, HostListener, Output } from '@angular/core';

@Directive({
  selector: '[appClickOutside]'
})
export class ClickOutside {

  @Output() appClickOutside = new EventEmitter<void>();

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event.target'])
  onClick(target: any): void{
    const clickdInside = this.elementRef.nativeElement.contains(target);

    if(!clickdInside){
      this.appClickOutside.emit();
    }
  }

}
