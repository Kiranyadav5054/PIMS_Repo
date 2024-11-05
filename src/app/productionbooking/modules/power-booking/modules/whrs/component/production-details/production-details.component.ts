import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-production-details-whrs',
  templateUrl: './production-details.component.html',
  styleUrl: './production-details.component.scss'
})
export class ProductionDetailsComponent implements OnInit, OnDestroy {


  private destroy$ = new Subject<void>();

  calculatedProduction = 0;
  runHr: any;
  workCenter: any;
  dataSource:any;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        if(bookingDetails['productionDetails'].length>0){
          this.calculatedProduction = bookingDetails['productionDetails'][0]['productionQuantity'];
          this.runHr = moment.duration(bookingDetails['productionDetails'][0]['itemValue']).hours();
        }
        // this.calculatedProduction = bookingDetails['productionDetails'][0]['itemValue'];
        // this.runHr = moment.duration(bookingDetails['productionDetails'][1]['itemValue']).hours();
        
      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty;
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
    .subscribe((workCenter: any) => {
      this.workCenter = workCenter;
    });
  }

  // returnDataToBooking(){
  //   return this.dataSource;
  // }

  returnDataToBooking() {
    return { 'calculatedProduction': this.calculatedProduction, 'runHr': this.runHr, 'workCenter': this.workCenter };
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
