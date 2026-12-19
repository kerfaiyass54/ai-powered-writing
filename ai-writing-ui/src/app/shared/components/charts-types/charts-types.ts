import { Component, input, output } from '@angular/core';
export interface ChartTypeOption { id: string; label: string; description?: string; icon?: string; disabled?: boolean; }
@Component({ selector: 'app-charts-types', templateUrl: './charts-types.html', styleUrl: './charts-types.css' })
export class ChartsTypes {
  title = input('Choose a chart'); description = input('Select the best way to present your data.');
  options = input<ChartTypeOption[]>([{id:'line',label:'Line chart',description:'Trends over time',icon:'↗'},{id:'bar',label:'Bar chart',description:'Compare categories',icon:'▥'},{id:'area',label:'Area chart',description:'Show volume and trends',icon:'◒'},{id:'pie',label:'Pie chart',description:'Show proportions',icon:'◔'}]);
  selected = input<string | null>(null); disabled = input(false); multiple = input(false);
  searchable = input(false); maxHeight = input('18rem'); emptyText = input('No chart types available.');
  selectionChange = output<string[]>(); typeSelected = output<string>();
  private selectedValues: string[] = [];
  isChosen(id:string):boolean { return this.multiple()?this.selectedValues.includes(id):this.selected()===id; }
  choose(id:string): void {
    const option=this.options().find(x=>x.id===id); if(this.disabled()||option?.disabled)return;
    const next=this.multiple()?(this.selectedValues.includes(id)?this.selectedValues.filter(x=>x!==id):[...this.selectedValues,id]):[id];
    this.selectedValues=next; this.selectionChange.emit(next); this.typeSelected.emit(id);
  }
}
