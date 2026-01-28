import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-afr-specific-heat',
  templateUrl: './afr-specific-heat.component.html',
  styleUrl: './afr-specific-heat.component.scss'
})
export class AfrSpecificHeatComponent implements OnInit, OnDestroy {


  filterColumn: any;

  displayedColumns = [
    { label: 'Material', def: 'materialCode' },
    { label: 'Final Qty', def: 'finalQuanity' },
    { label: 'NCV', def: 'ncv' },
    { label: 'SHC', def: 'shc'},
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  powerData:any;

  constructor(private communicationService: CommunicationService) {

  }


  ngOnInit(): void {

    this.communicationService.afrSpecificHeatFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
    .subscribe(async (data: any) => {
      let elogData = data?.['afrSpecificHeat'];
      const clinkerProduction = data?.['finalProductionQuantity'];

      
      this.dataSource = elogData;
      this.dataSource.forEach(item=>{
        if(item.ncv==undefined){
          item.ncv =0
        }
        if((Number.isNaN(item.shc )) ){
        item.shc =0
      }
      })
      let summation = await this.materialSum();
      if((Number.isNaN(summation )) ){
        summation=0
      }
      let summationfinalQty = await this.materialSumfinalQuanity();

      if (this.dataSource.length > 0) {
        console.log(this.dataSource)
        this.dataSource.push({
          materialCode: "Total-AFR-SHC",
          finalQuanity: summationfinalQty.toFixed(3),
          ncv: ((summation * clinkerProduction)/summationfinalQty).toFixed(3),
          shc: summation.toFixed(3)
        })

        // this.dataSource.push({
        //   materialCode: "Average-NCV",
        //   finalQuanity: '-',
        //   ncv: ,
        //   shc: '-'
        // })
      }

      await this.communicationService.sendTotalARFSpecificHeat(summation);
    });

    // this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
    // .subscribe(async(finalQty: any) => {
    //   let shcsummation = await this.materialSum();
    //   let summationfinalQty = await this.materialSumfinalQuanity();

    //   if (this.dataSource.length > 0) {
    //     this.dataSource.push({
    //       materialCode: "Average-NVC",
    //       finalQuanity: '-',
    //       ncv: (shcsummation * clinkerProduction)/summationfinalQty,
    //       shc: '-'
    //     })
    //   }
      
    // });
  }

  materialSum() {
    console.log(this.dataSource)
    let quantity = this.dataSource.reduce((acc, curr, index) => {
      return acc + (curr?.shc ?? 0)
    }, 0)

    return quantity;
  }

  materialSumfinalQuanity() {

    let quantity = this.dataSource.reduce((acc, curr, index) => {
      return acc + (Number(curr?.finalQuanity) ?? 0)
    }, 0)

    return quantity;
  }
  
  ngOnDestroy(): void {
  }

}
