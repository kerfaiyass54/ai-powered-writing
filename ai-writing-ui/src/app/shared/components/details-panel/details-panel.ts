import { Component, input, output } from '@angular/core';
export interface DetailItem { label: string; value: string | number; hint?: string; }
@Component({ selector: 'app-details-panel', templateUrl: './details-panel.html', styleUrl: './details-panel.css' })
export class DetailsPanel {
  title=input('Details'); subtitle=input(''); items=input<DetailItem[]>([]); open=input(true);
  collapsible=input(false); maxHeight=input('22rem'); variant=input<'default'|'glass'|'outlined'>('default');
  emptyText=input('Nothing to display yet.'); closed=output<void>(); opened=output<void>(); action=output<string>();
  expanded=this.open(); toggle():void { if(!this.collapsible())return; this.expanded=!this.expanded; this.expanded?this.opened.emit():this.closed.emit(); }
}