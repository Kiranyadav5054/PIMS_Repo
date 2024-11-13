import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-e-logs-crusher',
  templateUrl: './e-logs.component.html',
  styleUrl: './e-logs.component.scss'
})
export class ELogsComponent implements OnInit, OnDestroy {

  filterColumn: any;

  displayedColumns = [
    { label: 'Material Code', def: 'materialCode' },
    { label: 'Resource Name', def: 'resourceName' },
    { label: 'UOM', def: 'baseUOM' },
    { label: 'Qty', def: 'quantityinit'},
    { label: '% Error', def: 'percent_error' },
    { label: 'Final Qty', def: 'quantity' },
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
        this.communicationService.sendToComponentTable(this.dataSource[0]['quantity']);

        //!Send To Reconcilition
        this.reconcilition();

        //!Send To Component
        this.sendToComponent();

      });
  }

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


  sendToComponent() {


    console.log("crushedLimeStoneQTY", "crushedLimeStoneQTY");

    const crushedLimeStone = this.dataSource.filter(item => {
      return item.materialCode == 'CRUSHEDLIMESTONE';
    })?.[0];
    let crushedLimeStoneQTY = crushedLimeStone?.['quantity'];

    let addadtiveData = this.dataSource.filter(item => {
      if (item['resourceName'].includes('Addadtive')) {
        return item;
      }
    })

    addadtiveData.map(item => {
      item['quantity'] = item['quantity'] ? item['quantity'] : 0;
    });

    addadtiveData.sort((a, b) => b.quantity - a.quantity);

    let totalAddadtive = addadtiveData.reduce((acc, curr, index) => {
      return acc + (curr?.quantity ?? 0)
    }, 0)

    const componentConsuptionDryLimeStone = crushedLimeStoneQTY - totalAddadtive;

    console.log("componentConsuptionDryLimeStone", componentConsuptionDryLimeStone);

    //send Final Calculation To Component
    this.communicationService.sendToComponentTable(componentConsuptionDryLimeStone);

  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
}
