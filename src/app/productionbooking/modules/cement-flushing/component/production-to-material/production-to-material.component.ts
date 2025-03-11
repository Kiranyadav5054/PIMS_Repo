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

  qtytobebooked = 0;
  runHrstobebookedToMaterial = 0;

  sepecificPowerPostFlushing = 0;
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
        this.toProdQtyPostFlush = Number((this.calculatedProduction - this.flushingQty).toFixed(3));

        this.qtytobebooked = (this.calculatedProduction - this.advBooking ) - this.flushingQty;

        this.runHrsToPostFlushingActual = ((this.calculatedProduction - this.advBooking) * this.runHr) / this.calculatedProduction;

        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon / this.calculatedProduction).toFixed(3);

        this.sepecificPowerPostFlushing = Number((finalQty?.powerCommonTobeConsume / ((this.calculatedProduction - this.flushingQty) - this.advBooking)).toFixed(3));

        this.communicationService.requestRunHrsFromFlushing('send');


      });


    this.communicationService.workCenterSubjectToMaterial.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

    this.communicationService.RunHrsFromFlushingSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((runHrstobebookedFromMaterial: any) => {
        // this.runHrsDifferenceFrom = diff;
        console.log('Run Hrs Received-------------------------', runHrstobebookedFromMaterial);
        console.log('Run Hrs Received this.runHr + (diff)-------------------------', Number(this.runHrsToPostFlushingActual) + Number(runHrstobebookedFromMaterial));

        // this.runHrsToPostFlushing = Number(this.runHrsToPostFlushingActual) + Number(diff);
        this.runHrsToPostFlushing = Number(this.runHr - runHrstobebookedFromMaterial);
        // this.runHrstobebookedToMaterial = Number(this.runHr - runHrstobebookedFromMaterial);
        this.runHrstobebookedToMaterial = Number(((this.runHrsToPostFlushing/this.toProdQtyPostFlush) * this.qtytobebooked).toFixed(3));
        // this.tphpostflush = (this.toProdQtyPostFlush / this.runHrsToPostFlushing).toFixed(3);
        this.tphpostflush = ((this.calculatedProduction - this.flushingQty) / this.runHrsToPostFlushing).toFixed(3);
        
      });

    
      this.communicationService.receiveToPowerFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (powerQty: any) => {

      })

    //console.log('cementBlackflushing',this.cementBlackFlushing);
  }

  getFrom() {
    let productionDetailsData = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
    console.log("productionDetailsData", productionDetailsData);
  }

  returnDataToBooking() {
   
    return { 'calculatedProduction': this.calculatedProduction, 'runHr': this.runHrstobebookedToMaterial.toFixed(2), 'workCenter': this.workCenter, 'toProdQtyPostFlush': this.qtytobebooked };
  }

  calculateRunHrs() {
    this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;

    this.runHrsToPostFlushing = Number(this.runHr) + Number(this.runHrsDifferenceFrom);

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
