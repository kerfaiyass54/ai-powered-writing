import { Component, HostListener, input, output } from '@angular/core';
@Component({selector:'aw-modal',standalone:true,template:`@if(open()){<div class="backdrop" (click)="backdropClose($event)"><section class="dialog" role="dialog" aria-modal="true" [attr.aria-label]="ariaLabel()" [attr.aria-labelledby]="titleId()"><header class="dialog-header"><div><h2 [id]="titleId()">{{ title() }}</h2><p>{{ description() }}</p></div><button type="button" class="close" aria-label="Close dialog" (click)="close.emit()">×</button></header><div class="dialog-content"><ng-content /></div><footer class="dialog-footer"><ng-content select="[awModalActions]" /></footer></section></div>}`,styleUrl:'./aw-modal.css'})
export class AwModal {
 readonly open=input(false); readonly title=input(''); readonly description=input(''); readonly ariaLabel=input('Dialog'); readonly titleId=input('aw-modal-title');
 readonly close=output<void>();
 @HostListener('document:keydown.escape') onEscape(){if(this.open()) this.close.emit();}
 backdropClose(event:MouseEvent){if(event.target===event.currentTarget)this.close.emit();}
}
