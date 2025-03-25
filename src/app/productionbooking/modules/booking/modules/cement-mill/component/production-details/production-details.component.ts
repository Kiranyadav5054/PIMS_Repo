import { Component, OnDestroy, OnInit } from '@angular/core';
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


  private destroy$ = new Subject<void>();

  calculatedProduction: any = 0;
  calculatedProductionWet = 0;
  runHr: any;
  workCenter: any;
  advanceBookedQty = 0;
  qtytobebooked = 0;
  runHrtobebooked :any;

  backFlush: any;
  materialId: any;

  tph: any = 0;
  specificPower: any = 0;

  runHrManual = 0;

  constructor(private communicationService: CommunicationService,public dialogService: DialogService) {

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
        this.backFlush = bookingDetail?.['advancedBookFlush'];
        this.materialId = bookingDetail?.['materialId'];

        // this.calculatedProduction = productionDetail[0]['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).asHours().toFixed(2);

        this.runHrManual = productionDetail?.[getIndex]?.['is_manual'];
        this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr;

        console.log(" this.runHr", this.runHr, ",[getIndex]['itemValue']", productionDetail[getIndex]['itemValue']);


      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (finalQty: any) => {
        this.calculatedProduction = finalQty?.dry;
        this.calculatedProductionWet = finalQty?.wet?.toFixed(3);

        const tobebooked = this.calculatedProduction.toFixed(3) - this.advanceBookedQty;

        this.qtytobebooked = await this.calculateBackFlush(tobebooked);

        console.log("this.qtytobebooked", this.qtytobebooked);
        

        this.runHrtobebooked = ((this.qtytobebooked / this.calculatedProduction) * this.runHr).toFixed(2);

        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon/this.calculatedProduction).toFixed(3);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });
  }

  // async calculateBackFlush(qtyTobebooked) {
  //   console.log("this.backFlush?.length" , this.backFlush?.length);
    
  //   if (this.backFlush) {
  //     if (this.backFlush?.from_material_id == this.materialId) {
  //       // return qtyTobebooked - (this.backFlush?.flushing_qty ?? 0);
  //       return qtyTobebooked + (this.backFlush?.flushing_qty ?? 0);
  //     }

  //     if (this.backFlush?.to_material_id == this.materialId) {
  //       // return qtyTobebooked + (this.backFlush?.flushing_qty ?? 0)
  //       return qtyTobebooked - (this.backFlush?.flushing_qty ?? 0)
  //     }
  //   }
  //   else {
  //     return qtyTobebooked;
  //   }
  // }

  async calculateBackFlush(qtyTobebooked) {
    console.log("this.backFlush?.length" , this.backFlush?.length);
    
    // let finalqty = 0;
    // let qtybooked = this.qtytobebooked;
    for(let i=0 ; i < this.backFlush?.length;i++){
      let backFlush = this.backFlush?.[i];
      if (backFlush) {
        if (backFlush?.from_material_id == this.materialId) {
          // return qtyTobebooked - (this.backFlush?.flushing_qty ?? 0);
           qtyTobebooked += (backFlush?.flushing_qty ?? 0);
        }
  
        if (backFlush?.to_material_id == this.materialId) {
          // return qtyTobebooked + (this.backFlush?.flushing_qty ?? 0)
          qtyTobebooked -= (backFlush?.flushing_qty ?? 0)
        }
      }
      // else {
      //   return qtyTobebooked;
      // }
    }

    return qtyTobebooked;
    
  }


  returnDataToBooking() {
    // return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked.toFixed(2), 'workCenter': this.workCenter };

    return { 'calculatedProduction': this.qtytobebooked, 'runHr': this.runHrtobebooked, 
      'workCenter': this.workCenter , 'runHrValidate': this.runHr ? true : false};
  }

  calculateRunHrs() {
    this.runHr = this.runHr > 23.97 && this.runHr <= 24 ? 24 : this.runHr > 24 ? 24 : this.runHr;
    this.runHrtobebooked = ((this.qtytobebooked / this.calculatedProduction) * this.runHr).toFixed(2);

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
