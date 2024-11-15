import { Component, ElementRef, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-power-consumption-details-to-material',
  templateUrl: './power-consumption-details-to-material.component.html',
  styleUrl: './power-consumption-details-to-material.component.scss'
})
export class PowerConsumptionDetailsToMaterialComponent {
  filterColumn: any;

  displayedColumns = [
    { label: 'Item No', def: 'itemNo' },
    { label: 'Power Category', def: 'powerCategory' },
    { label: 'UOM', def: 'uom' },
    { label: 'Qty', def: 'quantity' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  constructor(private communicationService:CommunicationService)
  {

  }
  ngOnInit(): void 
  {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
    .subscribe((toBookingDetails: any) => {
      const bookingDetails = toBookingDetails?.['cementFlushToMaterial']?.[0];
      this.dataSource = bookingDetails['powerComponent'];
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  returnDataToBooking() {
    return this.dataSource;
  }

  

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
}
