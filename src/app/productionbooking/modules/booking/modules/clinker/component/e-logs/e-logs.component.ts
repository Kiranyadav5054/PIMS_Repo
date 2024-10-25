import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-e-logs-clinker',
  templateUrl: './e-logs.component.html',
  styleUrl: './e-logs.component.scss'
})
export class ELogsComponent implements OnInit, OnDestroy {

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

        this.communicationService.sendToComponentTable(this.dataSource[0]['quantity']);
        this.communicationService.sendToReconcilitionQty(data);
        this.getCalculation(data);
      });
  }

  getCalculation(data) {

    console.log("Data", data);
    if (data.materialCode == 'DRYLIMESTONERAW') 
    {
      const qty = data.quantity - data.moisture;
      console.log("Qty", qty);

      this.communicationService.sendToReconcilitionQty(qty);
      
    }
    else {
      console.log("crushedLimeStoneQTY" , "crushedLimeStoneQTY");
      
      let crushedLimeStoneQTY = this.dataSource[0]['quantity'];

      let addadtiveData = this.dataSource.filter(item => {
        if (item['resourceName'].includes('Addadtive')) {
          return item;
        }
      })

      addadtiveData.map(item => {
        item['quantity'] = item['quantity'] ? item['quantity'] : 0;
      });

      addadtiveData.sort((a, b) => b.quantity - a.quantity);

      // let totalAddadtive = addadtiveData.reduce((acc, curr, index) => {
      //   return index === 0 ? curr.quantity : acc - (curr?.quantity ?? 0)
      // }, 0)

      let totalAddadtive = addadtiveData.reduce((acc, curr, index) => {
        return acc + (curr?.quantity ?? 0)
      }, 0)

      const componentConsuptionDryLimeStone = crushedLimeStoneQTY - totalAddadtive;

      console.log("componentConsuptionDryLimeStone", componentConsuptionDryLimeStone);

      //send Final Calculation To Component
      this.communicationService.sendToComponentTable(componentConsuptionDryLimeStone);

    }

  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  returnDataToBooking(){
    return this.dataSource;
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
}
