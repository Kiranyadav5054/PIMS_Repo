import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-production-details-cement-mill',
  templateUrl: './production-details.component.html',
  styleUrl: './production-details.component.scss'
})
export class ProductionDetailsComponent implements OnInit, OnDestroy {
  @Input() cementBlackFlushing:any;
  @Input() productionDataActivityFlushing:any;
  @Input() componentProductiondata:any;

  @Output() childButtonEvent = new EventEmitter();

  private destroy$ = new Subject<void>();

  calculatedProduction = 0;
  runHr: any;
  workCenter: any;
  productionQuantity: any;
  totalQuantity;
  runHrsOfDay:any;
  tph: any;
  specificPower: any;
  calculatedWetProduction: any;

  alreadyBackFlushQty :any;
  backflushtoBeBooked:any;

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
        this.alreadyBackFlushQty = bookingDetail?.['alreadyBackFlushQty'] ?? 0;
        this.backflushtoBeBooked = this.componentProductiondata?.totalQuantity - this.alreadyBackFlushQty;
        this.calculatedProduction = productionDetail[0]?.['itemValue'];

        let getIndex = productionDetail.findIndex(element => element?.tag_description.includes('Run Hrs'));

        if(this.cementBlackFlushing === 'ACTIVITY_BLACKFUSH'){
          this.runHr = 0;
          // this.productionDataActivityFlushing.activityRunHrs;
          // this.productionDataActivityFlushing.prodQty;
          // this.productionDataActivityFlushing.componentBackFlushQty;
          // this.runHrsOfDay = ( this.productionDataActivityFlushing?.activityRunHrs / this.productionDataActivityFlushing?.componentBackFlushQty ) * this.productionDataActivityFlushing?.prodQty;


        }else{
          console.log("productionDetail[getIndex]['itemValue']", productionDetail[getIndex]['itemValue']);
          
          this.runHr = moment.duration(productionDetail[getIndex]['itemValue']).asHours().toFixed(2);
        }
        

      });

      
    this.communicationService.clearDataSubject.pipe().subscribe((res:any) => {
      this.workCenter = '';
      if(this.cementBlackFlushing === 'ACTIVITY_BLACKFLUSH'){
      this.productionDataActivityFlushing.componentBackFlushQty = 0;
      this.productionDataActivityFlushing.prodQty = 0;
      this.productionDataActivityFlushing.activityRunHrs = 0;
      
      this.productionQuantity = 0; 
      

      } 
      if(this.cementBlackFlushing === 'COMPONENT_BLACKFLUSH'){
        
        this.componentProductiondata.prodQty = 0;
        this.componentProductiondata.totalQuantity = 0;
        this.componentProductiondata.runHrs = 0;
        this.productionQuantity = 0;
        
        this.productionDataActivityFlushing.runHrsOfDay = 0;
        this.productionDataActivityFlushing.activityRunHrs = 0;
        this.calculatedWetProduction = 0;
        this.tph = 0;
        this.specificPower = 0;


      }
      if(this.cementBlackFlushing === 'ADVANCE_BOOKING'){
       
        this.productionDataActivityFlushing.runHrsOfDay = 0;
        this.productionDataActivityFlushing.activityRunHrs = 0;
      }
      
      
      
      
    });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.calculatedProduction = finalQty?.dry;
        this.calculatedWetProduction = finalQty?.wet?.toFixed(3);
        this.tph = (this.calculatedProduction / this.runHr).toFixed(3);
        this.specificPower = (finalQty?.powerCommon/this.calculatedProduction).toFixed(3);
      });

    this.communicationService.workCenterSubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((workCenter: any) => {
        this.workCenter = workCenter;
      });

      console.log('cementBlackflushing',this.cementBlackFlushing);
  }

  returnDataToBooking() {
    if(this.cementBlackFlushing==='ADVANCE_BOOKING'){
      this.runHr = 0.001;
      console.log('written production',this.productionQuantity,this.runHr);
      return { 'WrittenProduction': this.productionQuantity, 'runHr': this.runHr, 'workCenter': this.workCenter}
    }
    if(this.cementBlackFlushing === 'ACTIVITY_BLACKFLUSH'){
      //this.runHr = this.productionDataActivityFlushing;
      return { 'calculatedProduction': this.calculatedProduction, 'workCenter': this.workCenter };
    }
    if(this.cementBlackFlushing === 'COMPONENT_BLACKFLUSH'){
      this.totalQuantity = this.productionQuantity + this.calculatedProduction;
      return { 'calculatedProduction' : this.calculatedProduction }
    }
   return { 'calculatedProduction': this.calculatedProduction, 'runHr': this.runHr, 'workCenter': this.workCenter };
  }



}
