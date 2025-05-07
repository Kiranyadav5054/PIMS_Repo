import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import { MaterialConstant } from '../../../../service/label.constant';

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
    { label: 'Qty', def: 'quantityinit' },
    { label: '% Error', def: 'percent_error' },
    { label: 'Final Qty', def: 'quantity' },
  ];

  dataSource: any
  loading = false;
  material_constant_db:any;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  // formula : CrushedLim

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        feederData.map(item => {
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
        this.reconcilition(feederData);

        //!Send To Component
        this.sendToComponent(feederData);

      });
  }

  returnDataToBooking() {
    return this.dataSource;
  }

  async reconcilition(feederData) {
    // let data = this.dataSource.filter(item => {
    //   return item.materialCode == "DRYLIMESTONERAW"
    // })?.[0];

    const materialSum = await this.materialSum(feederData);

    console.log("materialSum", materialSum);

    const dry = materialSum?.['DRYLIMESTONERAW'];

    console.log("reconcilition data", dry);

    const qty = dry * (1 - (feederData?.[0]?.['moisture'] / 100));
    console.log("Qty", qty);

    this.communicationService.sendToReconcilitionQty(qty);
  }


  async sendToComponent(feederData) {


    let feeding = await this.materialSum(feederData);
    console.log("crushedLimeStoneQTY", "feeding");

    const crushedLimeStone = this.dataSource.filter(item => {
      return item.materialCode == this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE];
    })?.[0];
    let crushedLimeStoneQTY = feeding?.[this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE]] ?? 0; //crushedLimeStone?.['quantity'];

    let addadtiveData = this.dataSource.filter(item => {
      if (item['resourceName'].includes('Additive')) {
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

    

    feeding['DRYLIMESTONERAW'] = componentConsuptionDryLimeStone;

    // let feedingData = {
    //   feeder: await this.materialSum(feederData),
    //   componentConsuptionDryLimeStone:componentConsuptionDryLimeStone,
    // }
    this.communicationService.sendToComponentTable(feeding);

  }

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

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
}
