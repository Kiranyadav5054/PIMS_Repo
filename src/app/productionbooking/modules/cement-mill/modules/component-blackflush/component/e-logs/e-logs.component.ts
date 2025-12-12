import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-e-logs-cement-mill',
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
    { label: '% Error', def: 'percentageError' },
    { label: 'Final Qty', def: 'finalQuantity' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  material_constant_db:any;

  private destroy$ = new Subject<void>();

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        let silo = bookingDetails['silo'];
        let mb51 = bookingDetails?.['mb51']?.['mb51'];
        const cementSilo = bookingDetails?.['siloCement'];

        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        feederData.map(item => {
          if (item['resourceName'].includes('Manual')) {
            item['isDisabled'] = false;
          }
          else {
            item['isDisabled'] = true;
          }
        })
        
        //  this.dataSource = bookingDetails['eLog'];
          //FOR FBC code
        const pattern = /f[\s_-]*b[\s_-]*c/i;
          this.dataSource = bookingDetails['eLog'].map(ele => ({ ...ele, resource_name: ele.resource_name.replace(pattern, "FBC") }));
          console.log("mdd :: this.dataSource", this.dataSource);


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData);
        this.communicationService.sendToComponentTable(materialCalculation);

        //!Send to reconcilition
        this.reconcilition(feederData, mb51, silo, cementSilo);

      });
  }

  reconcilition(feedingData, mb, silo, cementSilo) {
    const materialSumation = this.materialSum(feedingData);

    console.log("materialSumation Reconsilation" , materialSumation);
    

    const arrayAfterRemoveSilo = this.removeSilofromMaterial(materialSumation, cementSilo ?? 0);
    
    console.log("arrayAfterRemoveSilo Reconsilation" , arrayAfterRemoveSilo);
    
    
    const totalSummation = this.sumObject(arrayAfterRemoveSilo);

    console.log("totalSummation Reconsilation" , totalSummation);


    const mb51Data = mb?.['mb51'];
    const valuesOf261 = mb51Data?.findIndex(item => {
      item.bwart == '261';
    })

    const valuesOf262 = mb51Data?.findIndex(item => {
      item.bwart = '262';
    })

    const mb_261 = mb51Data?.[valuesOf261]?.['menge'] ? mb51Data?.[valuesOf261]?.['menge'] : 0;
    const mb_262 = mb51Data?.[valuesOf262]?.['menge'] ? mb51Data?.[valuesOf262]?.['menge'] : 0;

    console.log("mb_261", mb_261, "mb_262", mb_262);

    // Material wise Silo Difference + MB51 API for 261(+) and 262 (-) for that Material


    const reconcilation = cementSilo + (mb_261 ?? 0 - mb_262 ?? 0);

    const recon = {
      reconcilation: reconcilation,
      silo: silo
    }
    this.communicationService.sendToReconcilitionQty(recon);
  }


  componentCalculation(feedingData) {
    const distinctMaterialCodes = [...new Set(feedingData.map(material => material.materialCode))];

    console.log("DistinctMaterialCOde", distinctMaterialCodes);

    const formulas: any = {
      // 'CRUSHEDLIMESTONE': "(materialFeederCalculation['CRUSHEDLIMESTONE']) - (materialFeederCalculation['DRYFIRECLAY']) - (materialFeederCalculation['DRYLIMESLUGE'])", // Example: double the quantity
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
      const aid = 'AID';
      const fbc = 'FBC';
      // if (!curr.resourceName.toLowerCase().includes(aid.toLowerCase()) && !curr.resourceName.toLowerCase().includes(fbc.toLowerCase())) {
        if (acc[curr.materialCode]) {
          acc[curr.materialCode] += curr.finalQuantity;
        }
        else {
          acc[curr.materialCode] = curr.finalQuantity;
        }
      // }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  sumObject(data) {

    let summation = 0;
    Object?.keys(data)?.reduce((acc, curr) => {
      summation += data[curr];
      return 0;
    }, 0);

    return summation;
  }

  removeSilofromMaterial(obj, silo) {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = obj[key] - silo;
      }
    }
    return result;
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
