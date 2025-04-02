// import { Component } from '@angular/core';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-e-logs',
  templateUrl: './e-logs.component.html',
  styleUrl: './e-logs.component.scss'
})
export class ELogsComponent {
  filterColumn: any;
  
    displayedColumns = [
      { label: 'Material Code', def: 'materialCode' },
      { label: 'Resource Name', def: 'resourceName' },
      { label: 'UOM', def: 'baseUOM' },
      { label: 'Qty', def: 'quantity' },
    ];
  
    dataSource: any
    loading = false;
    @ViewChild('filter') filter!: ElementRef;
  
    private destroy$ = new Subject<void>();
  
    // formula : CrushedLim
  
    constructor(private communicationService: CommunicationService) {
  
    }
    ngOnInit(): void {
      this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
        .subscribe((bookingDetails: any) => {
          let data = bookingDetails['eLog'];
          data.map(item => {
            if (item['resourceName'].includes('Manual')) {
              item['isDisabled'] = false;
            }
            else {
              item['isDisabled'] = true;
            }
          })
          this.dataSource = bookingDetails['eLog'];
          // this.communicationService.sendToComponentTable(this.dataSource[0]['quantity']);
  
          //!Send To Reconcilition
          // this.reconcilition();
  
          //!Send To Component
          this.sendToComponent(data);
  
        });
    }
  
    //
    materialSum(feedingData) {
      const materialFeederSumation = feedingData.reduce((acc, curr) => {
        if (acc[curr.materialCode]) {
          acc[curr.materialCode] += curr.quantity;
        }
        else {
          acc[curr.materialCode] = curr.quantity;
        }
        return acc;
      }, {});
   
      return materialFeederSumation;
    }
    //
    returnDataToBooking() {
      return this.dataSource;
    }
  
    reconcilition() {
      let data = this.dataSource.filter(item => {
        return item.materialCode == "DRYLIMESTONERAW"
      })?.[0];
      console.log("reconcilition data", data);
  
      const qty = data.quantity * (1 - (data?.['moisture'] / 100));
      console.log("Qty", qty);
  
      this.communicationService.sendToReconcilitionQty(qty);
    }
  
  
    sendToComponent(feederData) {
      const calculatedFeederData = this.materialSum(feederData)
      console.log('calculatedFeederData',calculatedFeederData);
      //send Final Calculation To Component
      this.communicationService.sendToComponentTable(calculatedFeederData);
  
    }
  
    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();
    }
  
  
    onGlobalFilter(table: Table, event: Event) {
      table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
