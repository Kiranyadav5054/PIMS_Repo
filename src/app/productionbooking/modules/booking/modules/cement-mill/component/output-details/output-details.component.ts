import { Component, OnDestroy, OnInit } from '@angular/core';
import * as moment from 'moment';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-output-details-cement-mill',
  templateUrl: './output-details.component.html',
  styleUrl: './output-details.component.scss'
})
export class OutputDetailsComponent implements OnInit, OnDestroy {


  private destroy$ = new Subject<void>();

  reconcilation = 0;
  runHr: any;

  devation = 0
  prodcutionQty = 0;

  silo=0;

  siloStock: any;

  constructor(private communicationService: CommunicationService) {

  }
  
  ngOnInit(): void {

    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        this.siloStock = bookingDetails?.['siloStock'];
      });

    this.communicationService.sendToReconcilitionQtyFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((qty: any) => {
        console.log("Recon", qty);
        
        this.reconcilation = qty?.reconcilation;
        this.silo = qty?.silo;
        this.devation = (this.prodcutionQty - this.reconcilation) / this.prodcutionQty * 100;
      });

    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((finalQty: any) => {
        this.prodcutionQty = finalQty?.dry;
        console.log("this.prodcutionQty " , this.prodcutionQty  , "this.reconcilation", this.reconcilation );
        
        this.devation = (this.prodcutionQty - this.reconcilation) / this.prodcutionQty * 100 ;
      });
  }

  returnDataToBooking() {
    return { 'reconciliation': this.reconcilation, 'silo_level_diff': this.silo, 'deviation': this.devation };
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
