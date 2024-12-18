import { Component } from '@angular/core';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-ems-details',
  templateUrl: './ems-details.component.html',
  styleUrl: './ems-details.component.scss'
})
export class EmsDetailsComponent {
clear(_t13: Table) {
throw new Error('Method not implemented.');
}
isLoading: any;
editData(arg0: any) {
throw new Error('Method not implemented.');
}
onGlobalFilter(_t13: Table,$event: any) {
throw new Error('Method not implemented.');
}

  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'migo_posting_date' },
    { label: 'EMS Tag Name', def: 'plant_code' },
    { label: 'EMS Tag Description', def: 'powerCategory' },
    { label: 'Initial Counter Value', def: 'quantity' },
    { label: 'Final Counter Value', def: 'uom' },
    { label: 'Final Counter Value', def: 'uom' },
    { label: 'Editable counter', def: 'uom' },
    { label: 'Final Counter Value', def: 'uom' },
    { label: 'Final Counter Value', def: 'uom' },
    
    
  ];
dataSource: any;
loading: any;
filterColumn: any;
}
