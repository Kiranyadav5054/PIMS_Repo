import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

@Component({
  selector: 'app-production-details-cement-mill',
  templateUrl: './production-details.component.html',
  styleUrl: './production-details.component.scss'
})
export class ProductionDetailsComponent implements OnInit, OnDestroy {
  // @Input() cementBlackFlushing:any;
  // @Input() productionDataActivityFlushing:any;
  @Input() flushingQty: any;

  @Output() childButtonEvent = new EventEmitter();

  private destroy$ = new Subject<void>();

  calculatedProduction = 0;
  runHr: any;
  workCenter: any;
  productionQuantity: any;
  totalQuantity;
  runHrsOfDay: any;
  advBooking: any;
  runHrsPostFlushing: number;
  fromProdQtyPostFlush: number;
  tph: string;
  specificPower: string;
  calculatedWetProduction: any;

  fromRunhrsDiff : any;

  tphpostflush:any;

  runHrManual = 0;
  runHrsPostFlushingActual:any;
  qtytobebooked = 0;
  runHrsBooked = 0;

  sepecificPowerPostFlushing = 0;
  constructor(private communicationService: CommunicationService , public dialogService: DialogService) {

  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  ngOnInit(): void {

  

    this.communicationService.bookingFromSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((res: any) => {
        console.log('repsonse from material', res);
        this.runHr = moment.duration(res.productionDetails[0].itemValue).asHours().toFixed(2);
        this.advBooking = res.advancedBookQty;

        this.runHrManual = res.productionDetails?.[0]?.['is_manual'];
        this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;
      })


    this.communicationService.sendFromProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty?.dry;
        this.calculatedWetProduction = finalQty?.wet;
        this.fromProdQtyPostFlush = (this.calculatedProduction + this.advBooking) + this.flushingQty ; //!Change
        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon / this.calculatedProduction).toFixed(3);

        this.runHrsPostFlushing = this.runHr * ((this.calculatedProduction+this.flushingQty)/this.calculatedProduction); //!change
        this.runHrsPostFlushingActual = ((this.fromProdQtyPostFlush+this.advBooking) / this.calculatedProduction) * this.runHr;
        
        this.runHrsBooked = this.runHrsPostFlushing -  this.runHr; //!new

        console.log("runHrsPostFlushing",this.runHrsPostFlushing);
        console.log("runHrsPostFlushingActual",this.runHrsPostFlushingActual);
        

        this.tphpostflush = ((this.calculatedProduction + this.flushingQty) / this.runHrsPostFlushing).toFixed(3); //!Change

        this.fromRunhrsDiff = (this.runHr - this.runHrsPostFlushingActual).toFixed(2);

        this.communicationService.sendRunHrsFromFlushing(this.fromRunhrsDiff);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

    this.communicationService.requestRunHrsFromFlushingSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((runHrsBooked: any) => {
        console.log("Request Run Hrs-----------------------");
        
        this.communicationService.sendRunHrsFromFlushing(this.runHrsBooked);
      });

    this.communicationService.receiveToPowerFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (powerQty: any) => {

        this.sepecificPowerPostFlushing = Number((powerQty / this.flushingQty).toFixed(3));
      })



    //console.log('cementBlackflushing',this.cementBlackFlushing);
    //this.runHrsPostFlushing = ((this.calculatedProduction - this.flushingQty - this.advBooking)/this.calculatedProduction)*this.runHr
  }

  

  returnDataToBooking() {
    console.log("flushingQty", this.flushingQty);
    const runhrsPostFlushing = (this.fromProdQtyPostFlush / this.calculatedProduction) * this.runHr
    const runhrsPostFlushingActual = ((this.fromProdQtyPostFlush+this.advBooking) / this.calculatedProduction) * this.runHr;
    const fromRunhrsDiff = (this.runHr - runhrsPostFlushingActual);
    return {
      'calculatedProduction': this.calculatedProduction,
      'runHr': this.runHrsBooked.toFixed(2), 
      'workCenter': this.workCenter,
      'fromProdQtyPostFlush': this.qtytobebooked, 
      fromrunHrsDiff: fromRunhrsDiff,
      'runHrValidate': this.runHr ? true : false
    };
  }

  calculateRunHrs() {
    this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;
    this.runHrsPostFlushing = ((this.fromProdQtyPostFlush) / this.calculatedProduction) * this.runHr;
    this.runHrsPostFlushingActual = ((this.fromProdQtyPostFlush+this.advBooking) / this.calculatedProduction) * this.runHr;
    // this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;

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
