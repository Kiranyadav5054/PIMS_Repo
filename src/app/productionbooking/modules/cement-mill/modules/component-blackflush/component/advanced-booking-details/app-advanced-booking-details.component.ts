import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from '../../../../service/label.constant';
import { CementApiService } from '../../service/cement.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import * as moment from 'moment';

@Component({
  selector: 'app-advanced-booking-details',
  templateUrl: './app-advanced-booking-details.component.html',
  styleUrl: './app-advanced-booking-details.component.scss'
})
export class AdvancedBookingDetails implements OnInit, OnDestroy {

  filterColumn: any;
  
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant', def: 'plant_code' },
    { label: 'Posting Date', def: 'posting_date' },
    { label: 'Material', def: 'material' },
    { label: 'Production Quantity', def: 'production_qty' },
    { label: 'Work Center', def: 'work_center' },
    { label: 'Name', def: 'first_name' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  @Input() dataFromBooking : any

  advanceBookedQty: any;

  private destroy$ = new Subject<void>();



  constructor(private communicationService: CommunicationService,
    private cementService:CementApiService
  ) {
  }


  ngOnInit() {
    this.cementService.getAdvancedBooking().subscribe({
          next: (res) => {
            let resultData = res['result'];
            this.dataSource = resultData;
            this.dataSource.map(item=>{
              item.posting_date = moment(new Date(item.posting_date)).format('DD-MM-YYYY')
            })
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
          }
        })
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
