import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appPriorityBorder]'
})
export class PriorityBorder implements OnInit{

  @Input() appPriorityBorder: string = 'medium';

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) { }

  ngOnInit(): void {
      const color = this.getPriorityColor(this.appPriorityBorder);
      this.renderer.setStyle(this.elementRef.nativeElement, 'border-left', `4px solid ${color}`)
  }

  private getPriorityColor(priority: string): string{
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }

}
