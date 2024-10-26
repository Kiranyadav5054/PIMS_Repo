import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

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
        let feederData = bookingDetails['eLog'];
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
        this.reconcilition(feederData);

      });
  }

  reconcilition(feedingData) {
    const materialSumation = this.materialSum(feedingData);
    const value = materialSumation?.RAWMEAL ? materialSumation?.RAWMEAL : 0;
    this.communicationService.sendToReconcilitionQty(value);
  }


  componentCalculation(feedingData) {
    const distinctMaterialCodes = [...new Set(feedingData.map(material => material.materialCode))];

    console.log("DistinctMaterialCOde", distinctMaterialCodes);

    const formulas: any = {
      'CRUSHEDLIMESTONE': "(materialFeederCalculation['CRUSHEDLIMESTONE']) - (materialFeederCalculation['DRYFIRECLAY']) - (materialFeederCalculation['DRYLIMESLUGE'])", // Example: double the quantity
    };

    const materialFeederCalculation = this.materialSum(feedingData);

    const finalQuantity = Object.keys(materialFeederCalculation).reduce((acc, materialCode) => {

      const formula = formulas[materialCode];

      // const finalValue = eval(formula.replace(/\b(sum[A-Z])\b/g, match => materialFeederCalculation[match.slice(3) || 0])); //Replace SUMX with actual Value;
      const finalValue = formula ? eval(formula) : materialFeederCalculation[materialCode]; //Replace SUMX with actual Value;

      acc[materialCode] = finalValue;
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

  // componentCalculation(feedingData) {
  //   const distinctMaterialCodes = [...new Set(feedingData.map(material => material.materialCode))];

  //   console.log("DistinctMaterialCOde", distinctMaterialCodes);

  //   //Crushed Limestone - additative from crusher feeder 

  //   const customCalculations = {
  //     'A123': (quantity) => quantity * 2, // Example: double the quantity
  //     'B456': (quantity) => quantity + 10, // Example: add 10 to the quantity
  //     'C789': (quantity) => quantity / 2 // Example: halve the quantity
  //   };

  //   const materialFeederCalculation = feedingData.reduce((acc, material) => {
  //     const { materialCode, quantity , moisture} = material;
  //     console.log("moisture",moisture);

  //     const customCalc = customCalculations[materialCode];

  //     if (customCalc) {
  //       if (acc[materialCode]) {
  //         acc[materialCode] += customCalc(quantity);
  //       } else {
  //         acc[materialCode] = customCalc(quantity);
  //       }
  //     } else {
  //       // If no custom calculation is defined, just sum the quantities

  //       if (acc[materialCode]) {
  //         acc[materialCode] += quantity;
  //       } else {
  //         acc[materialCode] = quantity;
  //       }
  //     }

  //     return acc;
  //   }, {});

  //   console.log("materialFeederCalculation" , materialFeederCalculation);


  //   return materialFeederCalculation;

  // }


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
