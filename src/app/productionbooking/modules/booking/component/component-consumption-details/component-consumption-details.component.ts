import { Component, ElementRef, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-component-consumption-details',
  templateUrl: './component-consumption-details.component.html',
  styleUrl: './component-consumption-details.component.scss'
})
export class ComponentConsumptionDetailsComponent {

  filterColumn: any;

  displayedColumns = [
    { label: 'Item No', def: 'no' },
    { label: 'Material', def: 'plant_code' },
    { label: 'Storage Location', def: 'plant_name' },
    { label: 'Batch', def: 'email_id' },
    { label: 'Base UOM', def: 'role_name' },
    { label: 'Oty', def: 'oty' },
    { label: 'Moisture %', def: 'moisture' },
    { label: 'Final Oty', def: 'moisture' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

}
