import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-e-logs-coal-mill',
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
    { label: 'Calculated Qty', def: 'quantity' },
    { label: 'Moisture', def: 'coalMoisture' },
    { label: 'Dust Dilution', def: 'dustDilution' },
    { label: 'Final Quantity', def: 'finalQuanity' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  powerData:any;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async(bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        let silo = bookingDetails['silo'];

        this.powerData = bookingDetails['powerComponent'];

        this.dataSource = feederData;

        //!Calculate the Final Quanity for Dust Diluation
        this.dataSource.map(item => {
          if (item.materialCode == 'FINECOAL') {
            item['finalQuanity'] = (1 - (item['coalMoisture'] + item['dustDilution']) / 100) * item['quantity'];
          }
          else {
            item['finalQuanity'] = item['quantity'];
          }
        })

        // this.communicationService.sendToComponentTable(this.dataSource[0]['quantity']);


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData);
        

        
        //!Send to reconcilition
        await this.reconcilition(feederData, silo);

        //!Send to Production
        const prductionQuantity = await this.production(feederData, silo);

        const data = {
          feederData:materialCalculation,
          productionQuantity:prductionQuantity
        }
        //!send to Material
        this.communicationService.sendToComponentTable(data);
      });


  }

  getCalculation(data) {

    console.log("Data", data);
    if (data.materialCode == 'DRYLIMESTONERAW') {
      const qty = data.quantity - data.moisture;
      console.log("Qty", qty);

      this.communicationService.sendToReconcilitionQty(qty);

    }
    else {
      console.log("crushedLimeStoneQTY", "crushedLimeStoneQTY");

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

  reconcilition(feedingData, silo) {
    const materialSumation: any = this.materialSum(feedingData);

    let summationValue = 0;
    const test = Object.keys(materialSumation).reduce((acc, curr) => {
      console.log("Object.keys(materialSumation)", acc, curr);
      if (curr !== 'FINECOAL') {
        summationValue += materialSumation[curr];
      }
      return 0;
    }, 0);

    // const value = summationValue ? (summationValue + silo) : 0;
    const value = summationValue ? (summationValue) : 0;

    const recon = {
      reconcilation: value,
      silo: silo
    }
    this.communicationService.sendToReconcilitionQty(recon);
  }

  async production(feedingData, silo) {
    const materialSum = await this.materialSum(feedingData);
    const finaProductionQuantity = materialSum?.FINECOAL ? (materialSum?.FINECOAL + silo) : 0;


    const materialSumPower = await this.materialSumPower();
    const finalQuanity = {
      dry:finaProductionQuantity,
      wet:0,
      powerCommon:materialSumPower
    }

    this.communicationService.sendProductionQuantity(finalQuanity);
    return finaProductionQuantity;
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
      if (acc[curr.materialCode]) {
        acc[curr.materialCode] += curr.finalQuanity;
      }
      else {
        acc[curr.materialCode] = curr.finalQuanity;
      }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  materialSumPower() {
     
    let powerQuantity = this.powerData.reduce((acc, curr, index) => {
      return acc + (curr?.quantity ?? 0)
    }, 0)

    return powerQuantity;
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
