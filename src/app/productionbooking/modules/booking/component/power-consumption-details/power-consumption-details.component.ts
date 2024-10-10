import { Component, ElementRef, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-power-consumption-details',
  templateUrl: './power-consumption-details.component.html',
  styleUrl: './power-consumption-details.component.scss'
})
export class PowerConsumptionDetailsComponent {

  filterColumn: any;

  displayedColumns = [
    { label: 'Item No', def: 'no' },
    { label: 'Power Category', def: 'plant_code' },
    { label: 'Oty', def: 'oty' },
    { label: 'Base UOM', def: 'moisture' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

}
