import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-production-details-coal-mill',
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

  tph: any = 0;
  specificPower: any = 0;



  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        let productionDetail = bookingDetails?.['productionDetails'];
        // this.calculatedProduction = productionDetail?.[0]?.['itemValue'];
        this.advanceBookedQty = bookingDetails?.['advancedBookQty'];
       

        let getIndex = productionDetail?.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHr = moment.duration(productionDetail?.[getIndex]?.['itemValue']).asHours().toFixed(2);

      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty?.dry?.toFixed(3);
        this.qtytobebooked = this.calculatedProduction - this.advanceBookedQty;
        this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;

        // -----------------------------------------------------
        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon/this.calculatedProduction).toFixed(3);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });
  }

  returnDataToBooking() {
    return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked, 'workCenter': this.workCenter };
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
