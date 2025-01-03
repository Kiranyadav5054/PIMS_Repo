import { Component, EventEmitter, Input, Output, QueryList, ViewChildren } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, take, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { ProductionDetailsComponent } from '../production-details/production-details.component';

@Component({
  selector: 'app-production-to-material',
  templateUrl: './production-to-material.component.html',
  styleUrl: './production-to-material.component.scss'
})
export class ProductionToMaterialComponent {
  // @Input() cementBlackFlushing:any;
  // @Input() productionDataActivityFlushing:any;
     @Input() flushingQty:any;

  @Output() childButtonEvent = new EventEmitter();

  private destroy$ = new Subject<void>();

  calculatedProduction = 0;
  runHr: any;
  workCenter: any;
  productionQuantity: any;
  totalQuantity;
  runHrsOfDay:any;
  advBooking: number;
  toProdQtyPostFlush: number;
  tph: string;
  specificPower: string;
  calculatedWetProduction: any;
  @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;
  runHrsToPostFlushing: number;
  runHrsPostFlushing: number;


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

        this.calculatedProduction = productionDetail[0]['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        // if(this.cementBlackFlushing === 'ACTIVITY_BLACKFUSH'){
        //   this.runHr = 0;
        //   // this.productionDataActivityFlushing.activityRunHrs;
        //   // this.productionDataActivityFlushing.prodQty;
        //   // this.productionDataActivityFlushing.componentBackFlushQty;
        //   // this.runHrsOfDay = ( this.productionDataActivityFlushing?.activityRunHrs / this.productionDataActivityFlushing?.componentBackFlushQty ) * this.productionDataActivityFlushing?.prodQty;


        // }else{
        //   this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).hours();
        // }
        

      });


    this.communicationService.bookToSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((res:any) =>{
        console.log('response from post api to material',res);
        this.runHr = moment.duration(res.productionDetails[0].itemValue).asHours().toFixed(2);
        this.advBooking = res.advancedBookQty;
        this.runHrsPostFlushing = parseFloat(res.dataFromMaterial[0]?.runHr)
      }) 

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty?.dry;
        this.calculatedWetProduction = finalQty?.wet;
        this.toProdQtyPostFlush = (this.calculatedProduction - this.flushingQty) - this.advBooking;
        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon/this.calculatedProduction).toFixed(3);


        //let dataFromMaterial = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
         //console.log("data From material runHrs",dataFromMaterial[0].runHr,"result from api",result);
                  //let runHrsPostFlushing = parseFloat(dataFromMaterial[0]?.runHr);
                   //let runHrsToPostFlushing = parseFloat(moment.duration(result?.productionDetails[0]?.itemValue).asHours().toFixed(2));
                  this.runHrsToPostFlushing = (this.toProdQtyPostFlush/this.calculatedProduction)*this.runHr;
                  // this.runHrsToPostFlushing = 25;
                  let totalRunHrs = this.runHrsPostFlushing + this.runHrsToPostFlushing;
                  if(totalRunHrs > 24){
                    let toTotalRunHrs = 24 - this.runHrsPostFlushing;
                    //result.productionDetails[0].itemValue = toTotalRunHrs;
                    this.runHrsToPostFlushing = toTotalRunHrs;
                  }

      });

    this.communicationService.workCenterSubjectToMaterial.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

      //console.log('cementBlackflushing',this.cementBlackFlushing);
  }

  returnDataToBooking() {
    console.log("flushingQty",this.flushingQty);
    const runhrsToPostFlushing = (this.toProdQtyPostFlush/this.calculatedProduction)*this.runHr;
    // if(this.cementBlackFlushing==='ADVANCE_BOOKING'){
    //   this.runHr = 0.001;
    //   console.log('written production',this.productionQuantity,this.runHr);
    //   return { 'WrittenProduction': this.productionQuantity, 'runHr': this.runHr, 'workCenter': this.workCenter}
    // }
    // if(this.cementBlackFlushing === 'ACTIVITY_BLACKFLUSH'){
    //   //this.runHr = this.productionDataActivityFlushing;
    //   return { 'calculatedProduction': this.calculatedProduction, 'workCenter': this.workCenter };
    // }
    // if(this.cementBlackFlushing === 'COMPONENT_BLACKFLUSH'){
    //   this.totalQuantity = this.productionQuantity + this.calculatedProduction;
    //   return { 'calculatedProduction' : this.calculatedProduction }
    // }
     
   return { 'calculatedProduction': this.calculatedProduction, 'runHr': runhrsToPostFlushing.toFixed(2), 'workCenter': this.workCenter, 'toProdQtyPostFlush':this.toProdQtyPostFlush };
  }


}
