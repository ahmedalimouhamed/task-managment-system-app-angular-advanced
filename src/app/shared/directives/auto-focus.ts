import { Directive, ElementRef, OnInit, Input } from '@angular/core';

@Directive({
  selector: '[appAutoFocus]'
})
export class AutoFocus implements OnInit {

  @Input() appAutoFocus: boolean = true;

  constructor(private elementRef: ElementRef) { }

  ngOnInit(): void {
      if(this.appAutoFocus){
        setTimeout(() => {
          this.elementRef.nativeElement.focus();
        }, 100);
      }
  }
}
