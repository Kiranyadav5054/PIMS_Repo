// import { Component } from '@angular/core';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-power-consumption-details',
  templateUrl: './power-consumption-details.component.html',
  styleUrl: './power-consumption-details.component.scss'
})
export class PowerConsumptionDetailsComponent {
  filterColumn: any;
  
    displayedColumns = [
      { label: 'Item No', def: 'itemNo' },
      { label: 'Power Category', def: 'powerCategory' },
      { label: 'UOM', def: 'uom' },
      { label: 'Units', def: 'quantity' },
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
      .subscribe((bookingDetails: any) => {
        this.dataSource = bookingDetails['powerComponent'];
      });
    }
  
    returnDataToBooking(){
      return this.dataSource;
    }
    
    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();
    }
    
  
    onGlobalFilter(table: Table, event: Event) {
      table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
