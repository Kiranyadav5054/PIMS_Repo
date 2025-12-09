import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import { LabelConstant, MaterialConstant } from '../../../../service/label.constant';

@Component({
  selector: 'app-e-logs-raw-mill',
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
  material_constant_db:any;


  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        let silo = bookingDetails['silo'];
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


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData);
        this.communicationService.sendToComponentTable(materialCalculation);

        //!Send to reconcilition
        this.reconcilition(feederData, silo);

      });
  }

  reconcilition(feedingData , silo) {    
    const materialSumation:any = this.materialSum(feedingData);
    
    const rawMeal = materialSumation?.[this.material_constant_db[MaterialConstant.RAWMEAL]] ?? 0;

    const value = rawMeal + (silo);

    const recon = {
      reconcilation:value,
      silo:silo
    }
    this.communicationService.sendToReconcilitionQty(recon);
  }


  componentCalculation(feedingData) {
    const distinctMaterialCodes = [...new Set(feedingData.map(material => material.materialCode))];

    console.log("DistinctMaterialCOde", distinctMaterialCodes);

    const materialFeederCalculation = this.materialSum(feedingData);

    const finalQuantity = Object.keys(materialFeederCalculation).reduce((acc, materialCode) => {
      if(materialCode == this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE]){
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
    
        acc[materialCode] = materialFeederCalculation[this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE]] - totalAddadtive;
      }
      else{
        acc[materialCode] = materialFeederCalculation[materialCode];
      }
      // const formula = formulas[materialCode];

      // const finalValue = formula ? eval(formula) : materialFeederCalculation[materialCode]; //Replace SUMX with actual Value;

      // acc[materialCode] = finalValue;
      return acc;

    }, {});


    console.log("materialFeederCalculation", materialFeederCalculation);
    console.log("Final Calculated", finalQuantity);


    return finalQuantity;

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

  returnDataToBooking() {
    return this.dataSource;
  }



  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }
}
