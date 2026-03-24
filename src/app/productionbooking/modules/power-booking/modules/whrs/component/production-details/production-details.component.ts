import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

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
  advanceBookedQty = 0;
  qtytobebooked = 0;
  runHrtobebooked = 0;
  dataSource: any;

  runHrManual = 0;

  constructor(private communicationService: CommunicationService,
    public dialogService: DialogService
  ) {

  }
  // ngOnInit(): void {

  //   this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
  //     .subscribe((bookingDetails: any) => {
  //       if(bookingDetails['productionDetails'].length>0){
  //         this.calculatedProduction = bookingDetails['productionDetails'][0]['productionQuantity'];
  //         this.runHr = moment.duration(bookingDetails['productionDetails'][0]['itemValue']).hours();
  //       }
  //       // this.calculatedProduction = bookingDetails['productionDetails'][0]['itemValue'];
  //       // this.runHr = moment.duration(bookingDetails['productionDetails'][1]['itemValue']).hours();
        
  //     });

  //   this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
  //     .subscribe((finalQty: any) => {
  //       this.calculatedProduction = finalQty;
  //     });

  //   this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
  //   .subscribe((workCenter: any) => {
  //     this.workCenter = workCenter;
  //   });

  // }

 

  // returnDataToBooking() {
  //   return { 'calculatedProduction': this.calculatedProduction, 'runHr': this.runHr, 'workCenter': this.workCenter };
  // }
  // ngOnDestroy() {
  //   this.destroy$.next();
  //   this.destroy$.complete();
  // }


  ngOnInit(): void {
      this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
        .subscribe((bookingDetails: any) => {
          this.advanceBookedQty = bookingDetails?.['advancedBookQty'];
          if (bookingDetails['productionDetails'].length > 0) {
            this.calculatedProduction = bookingDetails['productionDetails'][0]['productionQuantity'];
            this.runHr = moment.duration(bookingDetails['productionDetails'][0]['itemValue']).asHours().toFixed(2);
  
            this.runHrManual = bookingDetails['productionDetails'][0]['is_manual'];
            this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;
  
            this.qtytobebooked = this.calculatedProduction - this.advanceBookedQty;
            this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;
          }
          // this.calculatedProduction = bookingDetails['productionDetails'][0]['itemValue'];
          // this.runHr = moment.duration(bookingDetails['productionDetails'][1]['itemValue']).hours();
        });
  
  
      this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
        .subscribe((workCenter: any) => {
          this.workCenter = workCenter;
        });
    }
  
   
    returnDataToBooking() {
      return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked, 
        'workCenter': this.workCenter,'runHrValidate': this.runHr ? true : false };
    }
  
    calculateRunHrs(event:any) {
      this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;
      this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;
  
      if (this.runHr > 23.97) {
        this.dialogService.infoDialog(GlobalConstants.greaterRUNHrs)
      }
    }
  
    validateValue(event:any) {
      const value = event.target.value;
      event.target.value = value.replace(/[^0-9.]/g,'');
  
      if((value.match(/\./g) || []).length > 1){
        event.target.value = value.substring(0,value.length -1);
      }
    }
  
    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();
    }
  


}
