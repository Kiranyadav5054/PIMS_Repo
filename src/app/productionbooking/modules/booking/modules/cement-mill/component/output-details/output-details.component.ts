import { Component, OnDestroy, OnInit } from '@angular/core';
import * as moment from 'moment';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-output-details-cement-mill',
  templateUrl: './output-details.component.html',
  styleUrl: './output-details.component.scss'
})
export class OutputDetailsComponent implements OnInit, OnDestroy {


  private destroy$ = new Subject<void>();

  reconcilation = 0;
  runHr: any;

  devation = 0
  prodcutionQty = 0;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    
    this.communicationService.sendToReconcilitionQtyFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingData: any) => {

        const mb51Data = bookingData?.['mb51'];
        const silo = bookingData?.silo;
        const valuesOf261 = mb51Data.findIndex(item=>{
          item.bwart == '261';
        })

        const valuesOf262 = mb51Data.findIndex(item=>{
          item.bwart = '262';
        })

        const mb_261 = mb51Data?.[valuesOf261]?.['menge'] ? mb51Data?.[valuesOf261]?.['menge'] : 0 ;
        const mb_262 = mb51Data?.[valuesOf262]?.['menge'] ? mb51Data?.[valuesOf262]?.['menge'] : 0 ;



        this.reconcilation = (silo + mb_261) -  mb_262;
        this.devation = Math.round((this.prodcutionQty - this.reconcilation) / this.prodcutionQty * 100) ;
      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.prodcutionQty = finalQty;
        this.devation = Math.round((finalQty - this.reconcilation) / finalQty * 100) ;
      });


  }

  returnDataToBooking() {
    return { 'reconciliation': this.reconcilation, 'silo_level_diff': '', 'deviation': this.devation };
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
