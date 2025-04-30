import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

@Component({
  selector: 'app-production-details-clinker',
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

  totalCoalHeat = 0;
  totalAFRHeat = 0;
  totalSpecificHeat = 0;
  thermalSubsitutionRate = 0;

  runHrManual = 0;

  constructor(private communicationService: CommunicationService , public dialogService: DialogService) {

  }

  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetail: any) => {
        let productionDetail = bookingDetail['productionDetails'];

        // this.calculatedProduction = productionDetail[0]['itemValue'];
        this.advanceBookedQty = bookingDetail?.['advancedBookQty'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).asHours().toFixed(2);

        this.runHrManual = productionDetail?.[getIndex]?.['is_manual'];
        this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;

      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty?.dry?.toFixed(3);
        this.qtytobebooked = this.calculatedProduction - this.advanceBookedQty;

        this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;

        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon / this.calculatedProduction).toFixed(3);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

    this.communicationService.afrTotalSpecificHeatFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((qty: any) => {
        this.totalAFRHeat = qty;

        this.totalSpecificHeat = this.totalAFRHeat + this.totalCoalHeat;

        this.thermalSubsitutionRate = (this.totalAFRHeat / this.totalSpecificHeat) * 100;
      });

    this.communicationService.coalTotalSpecificHeatFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((qty: any) => {
        this.totalCoalHeat = qty;

        this.totalSpecificHeat = this.totalAFRHeat + this.totalCoalHeat;
        this.thermalSubsitutionRate = (this.totalAFRHeat / this.totalSpecificHeat) * 100;
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  returnDataToBooking() {
    // return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked, 'workCenter': this.workCenter };
    return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked, 
      'workCenter': this.workCenter , 'runHrValidate': this.runHr ? true : false};
  }

  calculateRunHrs() {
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


}
