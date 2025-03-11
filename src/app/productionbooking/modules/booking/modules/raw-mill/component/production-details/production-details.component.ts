import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';

@Component({
  selector: 'app-production-details-raw-mill',
  templateUrl: './production-details.component.html',
  styleUrl: './production-details.component.scss'
})
export class ProductionDetailsComponent implements OnInit, OnDestroy {


  private destroy$ = new Subject<void>();

  calculatedProduction: any = 0;
  calculatedProductionWet = 0;

  runHr: any;
  workCenter: any;
  advanceBookedQty = 0;
  qtytobebooked = 0;
  runHrtobebooked = 0;

  tph: any = 0;
  specificPower: any = 0;

  runHrManual = 0;

  constructor(private communicationService: CommunicationService, public dialogService: DialogService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetail: any) => {

        let productionDetail = bookingDetail['productionDetails'];
        this.advanceBookedQty = bookingDetail?.['advancedBookQty'];

        // this.calculatedProduction = productionDetail[0]['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).asHours().toFixed(2);

        this.runHrManual = productionDetail?.[getIndex]?.['is_manual'];
        this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;
      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        // this.calculatedProduction = finalQty.toFixed(3);
        this.calculatedProduction = finalQty?.dry?.toFixed(3);
        this.calculatedProductionWet = finalQty?.wet?.toFixed(3);

        this.qtytobebooked = this.calculatedProduction - this.advanceBookedQty;
        this.runHrtobebooked = Number(((this.qtytobebooked / this.calculatedProduction) * this.runHr).toFixed(2));

        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon / this.calculatedProduction).toFixed(3);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });
  }

  returnDataToBooking() {
    return {
      'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked,
      'workCenter': this.workCenter, 'runHrValidate': this.runHr ? true : false
    };
  }

  calculateRunHrs() {
    this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;
    this.runHrtobebooked =  Number(((this.qtytobebooked / this.calculatedProduction) * this.runHr).toFixed(2));

    if (this.runHr > 23.97) {
      this.dialogService.infoDialog(GlobalConstants.greaterRUNHrs)
    }
  }

  validateValue(event: any) {
    const value = event.target.value;
    event.target.value = value.replace(/[^0-9.]/g, '');

    if ((value.match(/\./g) || []).length > 1) {
      event.target.value = value.substring(0, value.length - 1);
    }
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
