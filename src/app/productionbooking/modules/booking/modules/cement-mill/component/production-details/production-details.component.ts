import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-production-details-cement-mill',
  templateUrl: './production-details.component.html',
  styleUrl: './production-details.component.scss'
})
export class ProductionDetailsComponent implements OnInit, OnDestroy {


  private destroy$ = new Subject<void>();

  calculatedProduction:any = 0;
  runHr: any;
  workCenter: any;
  advanceBookedQty = 0;
  qtytobebooked = 0;
  runHrtobebooked = 0;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetail: any) => {

        let productionDetail = bookingDetail['productionDetails'];
        this.advanceBookedQty = bookingDetail['advancedBookQty'];

        // this.calculatedProduction = productionDetail[0]['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).asHours().toFixed(2);

        console.log(" this.runHr", this.runHr, ",[getIndex]['itemValue']", productionDetail[getIndex]['itemValue']);


      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty;

        this.qtytobebooked = this.calculatedProduction.toFixed(3) - this.advanceBookedQty;

        this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });
  }

  returnDataToBooking() {
    return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked.toFixed(3), 'workCenter': this.workCenter };
  }



}
