import { Component, EventEmitter, Input, Output, QueryList, ViewChildren } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, take, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { ProductionDetailsComponent } from '../production-details/production-details.component';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';


@Component({
  selector: 'app-production-to-material',
  templateUrl: './production-to-material.component.html',
  styleUrl: './production-to-material.component.scss'
})
export class ProductionToMaterialComponent {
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
  advBooking: number;
  toProdQtyPostFlush: number;
  tph: string;
  specificPower: string;
  calculatedWetProduction: any;
  @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;
  runHrsToPostFlushing: number;
  runHrsPostFlushing: number;

  tphpostflush: any;

  runHrManual = 0;

  runHrsDifferenceFrom = 0;
  runHrsToPostFlushingActual: any;
  constructor(private communicationService: CommunicationService, public dialogService: DialogService) {

  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  ngOnInit(): void {

    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetail: any) => {

        let productionDetail = bookingDetail['productionDetails'];

        this.calculatedProduction = productionDetail[0]['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHrManual = productionDetail?.[getIndex]?.['is_manual'];
        this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;
      });


    this.communicationService.bookToSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((res: any) => {
        console.log('response from post api to material', res);
        this.runHr = moment.duration(res.productionDetails[0].itemValue).asHours().toFixed(2);
        this.advBooking = res.advancedBookQty;
        this.runHrsPostFlushing = parseFloat(res.dataFromMaterial[0]?.runHr)
      })

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (finalQty: any) => {
        this.calculatedProduction = finalQty?.dry;
        this.calculatedWetProduction = finalQty?.wet;
        this.toProdQtyPostFlush = (this.calculatedProduction - this.flushingQty) - this.advBooking;

        this.runHrsToPostFlushingActual = ((this.calculatedProduction - this.advBooking) * this.runHr) / this.calculatedProduction;

        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon / this.calculatedProduction).toFixed(3);

        // let productionDetailsData = await this.dataFromProductionDetails.map(data => data.returnDataToBooking());

        this.communicationService.requestRunHrsFromFlushing('send');

        //let dataFromMaterial = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
        //console.log("data From material runHrs",dataFromMaterial[0].runHr,"result from api",result);
        //let runHrsPostFlushing = parseFloat(dataFromMaterial[0]?.runHr);
        //let runHrsToPostFlushing = parseFloat(moment.duration(result?.productionDetails[0]?.itemValue).asHours().toFixed(2));
        // this.runHrsToPostFlushing = (this.toProdQtyPostFlush / this.calculatedProduction) * this.runHr;
        // let totalRunHrs = this.runHrsPostFlushing + this.runHrsToPostFlushing;
        // if (totalRunHrs > 24) {
        //   let toTotalRunHrs = 24 - this.runHrsPostFlushing;
        //   this.runHrsToPostFlushing = toTotalRunHrs;
        // }

      });


    this.communicationService.workCenterSubjectToMaterial.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

    this.communicationService.RunHrsFromFlushingSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((diff: any) => {
        this.runHrsDifferenceFrom = diff;
        console.log('Run Hrs Received-------------------------', diff);
        console.log('Run Hrs Received this.runHr + (diff)-------------------------', Number(this.runHrsToPostFlushingActual) + Number(diff));

        this.runHrsToPostFlushing = Number(this.runHrsToPostFlushingActual) + Number(diff);
        this.tphpostflush = (this.toProdQtyPostFlush / this.runHrsToPostFlushing).toFixed(3);
        
      });

    //console.log('cementBlackflushing',this.cementBlackFlushing);
  }

  getFrom() {
    let productionDetailsData = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
    console.log("productionDetailsData", productionDetailsData);
  }

  returnDataToBooking() {
    console.log("flushingQty", this.flushingQty);
    // const runhrsToPostFlushing = (this.toProdQtyPostFlush / this.calculatedProduction) * this.runHr;
    const runhrsToPostFlushing = Number(this.runHrsToPostFlushingActual) + Number(this.runHrsDifferenceFrom);
    return { 'calculatedProduction': this.calculatedProduction, 'runHr': runhrsToPostFlushing.toFixed(2), 'workCenter': this.workCenter, 'toProdQtyPostFlush': this.toProdQtyPostFlush };
  }

  calculateRunHrs() {
    this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;

    this.runHrsToPostFlushing = Number(this.runHr) + Number(this.runHrsDifferenceFrom);
    // this.runHrtobebooked = (this.qtytobebooked / this.calculatedProduction) * this.runHr;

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


}
