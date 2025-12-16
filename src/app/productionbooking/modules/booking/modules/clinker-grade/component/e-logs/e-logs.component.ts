// import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
// import { Table } from 'primeng/table';
// import { Subject, takeUntil, debounceTime } from 'rxjs';
// import { CommunicationService } from '../../service/communication.service';
// import {convertDataMap}  from '../../../../service/section.constant';

// @Component({
//   selector: 'app-e-logs-clinker',
//   templateUrl: './e-logs.component.html',
//   styleUrl: './e-logs.component.scss'
// })
// export class ELogsComponent implements OnInit, OnDestroy {

//   filterColumn: any;

//   displayedColumns = [
//     { label: 'Material Code', def: 'materialCode' },
//     { label: 'Resource Name', def: 'resourceName' },
//     { label: 'UOM', def: 'baseUOM' },
//     { label: 'Qty', def: 'quantityinit'},
//     { label: '% Error', def: 'percent_error' },
//     { label: 'Calculated Qty', def: 'quantity' },
//     { label: 'IM', def: 'coalMoisture' },
//     { label: 'Dust Dilution', def: 'dustDilution' },
//     { label: 'Final Qty', def: 'finalQuanity' },
//   ];

//   dataSource: any
//   loading = false;
//   @ViewChild('filter') filter!: ElementRef;

//   private destroy$ = new Subject<void>();

//   powerData:any;

//   constructor(private communicationService: CommunicationService) {

//   }
//   ngOnInit(): void {
//     this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
//       .subscribe(async(bookingDetails: any) => {
//         let feederData = bookingDetails?.['eLog'];
//         let factorData = bookingDetails?.['factor'];
//         let mb51 = bookingDetails?.['mb51']?.['mb51'];
//         let silo = bookingDetails?.['silo'];
//         const clinkerSilo = bookingDetails?.['siloClinker'];

//         this.powerData = bookingDetails['powerComponent'];

//         this.dataSource = feederData;

//         //!Calculate the Final Quanity for Dust Diluation
//         this.dataSource.map(item => {
//           // item['nvc'] = item['nvc']
//           if (item.materialCode == 'FINECOAL') {
//             // item['finalQuanity'] = item['quantity'] - (item['coalMoisture'] + item['dustDilution']);
//             // const fineCoalCalc = (1 - (item['coalMoisture'] + item['dustDilution']) / 100) * item['quantity'];
//             // console.log("fineCoalCalc",fineCoalCalc);

//             const removeMoistureQty = (1 - item['coalMoisture'] / 100) * item['quantity'];
//             const finalAfterDustRemovalQty = (1 - item['dustDilution'] / 100) * removeMoistureQty;
//             item['finalQuanity'] = finalAfterDustRemovalQty.toFixed(3);
            
//             // item['finalQuanity'] = fineCoalCalc.toFixed(3);
//           }
//           else {
//             item['finalQuanity'] = item['quantity'];
//           }
//         })

        


//         //!Send Calculated Data to Component Table
//         const materialCalculation = this.componentCalculation(feederData, factorData);


        
//         let productionQuantity = await this.production(feederData, factorData);
//         //!Send to reconcilition
//         this.reconcilition(feederData, mb51, silo, clinkerSilo,factorData);

//         const data  = {
//           feederData:materialCalculation,
//           productionQuantity:productionQuantity
//         }

//         this.communicationService.sendToComponentTable(data);
//       });
//   }

//   async production(feeeder, factor) {
//     const materialSum = this.materialSum(feeeder);

//     const rawMillSum = materialSum?.RAWMEAL ? materialSum?.RAWMEAL : 0;

//     let getIndex = factor?.findIndex(element => element.factor_name == 'Clinker Factor');

//     const factorValue = factor?.[getIndex]?.['factor_value'] ? factor?.[getIndex]?.['factor_value'] : 0;

//     const finaProductionQuantity = rawMillSum / factorValue;

//     const materialSumPower = await this.materialSumPower();
//     const finalQuanity = {
//       dry:finaProductionQuantity,
//       wet:0,
//       powerCommon:materialSumPower
//     }

//     this.communicationService.sendProductionQuantity(finalQuanity);

//     const sendToCoalHeat= {
//       coalSpecificHeat:this.dataSource,
//       productionQty:finaProductionQuantity
//     }

//     this.communicationService.sendToCoalSpecificHeat(sendToCoalHeat);


//     return finaProductionQuantity;
//   }

//   materialSumPower() {
     
//     let powerQuantity = this.powerData.reduce((acc, curr, index) => {
//       return acc + (curr?.quantity ?? 0)
//     }, 0)

//     return powerQuantity;
//   }

//   reconcilition(feedingData, mb, silo, clinkerSilo,factorData) {
//     const materialSumation = this.materialSum(feedingData);
//     const clinkerSummation = materialSumation?.CLINKER ? materialSumation?.CLINKER : 0;
//     const mb51Data = mb;
//     const valuesOf641 = mb51Data?.findIndex(item => 
//       item.bwart == '641'
//     );

//     const valuesOf601 = mb51Data?.findIndex(item => 
//       item.bwart == '601'
//     );

//     const mb_641 = mb51Data?.[valuesOf641]?.['menge'] ? mb51Data?.[valuesOf641]?.['menge'] : 0;
//     const mb_601 = mb51Data?.[valuesOf601]?.['menge'] ? mb51Data?.[valuesOf601]?.['menge'] : 0;

//     console.log("clinkerSilo", clinkerSilo, "mb_261", valuesOf641, "mb_262", mb_641);


//     const reconcilation = clinkerSummation + (clinkerSilo + mb_641 +  mb_601 );

//     const recon = {
//       reconcilation: reconcilation,
//       silo: clinkerSilo,
//       factor:factorData
//     }
//     this.communicationService.sendToReconcilitionQty(recon);

//   }


//   componentCalculation(feedingData, factorData) {
//     const distinctMaterialCodes = [...new Set(feedingData.map(material => material.materialCode))];

//     console.log("DistinctMaterialCOde", distinctMaterialCodes);

//     const formulas: any = {
//       // 'CRUSHEDLIMESTONE': "(materialFeederCalculation['CRUSHEDLIMESTONE']) - (materialFeederCalculation['DRYFIRECLAY']) - (materialFeederCalculation['DRYLIMESLUGE'])", // Example: double the quantity
//     };

//     const materialFeederCalculation = this.materialSum(feedingData);

//     const finalQuantity = Object.keys(materialFeederCalculation).reduce((acc, materialCode) => {

//       const formula = formulas[materialCode];

//       // const finalValue = eval(formula.replace(/\b(sum[A-Z])\b/g, match => materialFeederCalculation[match.slice(3) || 0])); //Replace SUMX with actual Value;
//       const finalValue = formula ? eval(formula) : materialFeederCalculation[materialCode]; //Replace SUMX with actual Value;

//       acc[materialCode] = finalValue;
//       return acc;

//     }, {});


//     //! Only for CLinker Raw Meal summation * 1.52 (Rawmill Factor) / 1.64(clinker factor); 

//     let getIndexClinkerFactor = factorData?.findIndex(element => element.factor_name.includes('Clinker Factor'));
//     let getIndexRawMillFactor = factorData?.findIndex(element => element.factor_name.includes('Raw Mill Factor'));

//     let clinkerFactore = factorData?.[getIndexClinkerFactor]?.['factor_value'] ? factorData?.[getIndexClinkerFactor]?.['factor_value'] : 0;
//     let rawmillFactore = factorData?.[getIndexRawMillFactor]?.['factor_value'] ? factorData?.[getIndexRawMillFactor]?.['factor_value'] : 0;

//     finalQuantity['RAWMEAL'] = finalQuantity['RAWMEAL'] * rawmillFactore / clinkerFactore;



//     console.log("materialFeederCalculation", materialFeederCalculation);
//     console.log("Final Calculated", finalQuantity);




//     return finalQuantity;

//   }


//   materialSum(feedingData) {
//     const materialFeederSumation = feedingData.reduce((acc, curr) => {
//       if (acc[curr.materialCode]) {
//         acc[curr.materialCode] += Number(curr.finalQuanity);
//       }
//       else {
//         acc[curr.materialCode] = Number(curr.finalQuanity);
//       }
//       return acc;
//     }, {});

//     return materialFeederSumation;
//   }


//   ngOnDestroy() {
//     this.destroy$.next();
//     this.destroy$.complete();
//   }

//   returnDataToBooking() {
//     return this.dataSource;
//   }


//   onGlobalFilter(table: Table, event: Event) {
//     table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
//   }
// }


import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import {convertDataMap}  from '../../../../service/section.constant';
import { MaterialConstant } from 'src/app/productionbooking/modules/cement-mill/service/label.constant';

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
    { label: 'Qty', def: 'quantityinit'},
    { label: '% Error', def: 'percent_error' },
    { label: 'Calculated Qty', def: 'quantity' },
    { label: 'IM', def: 'coalMoisture' },
    { label: 'Dust Dilution', def: 'dustDilution' },
    { label: 'Final Qty', def: 'finalQuanity' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  powerData:any;

  material_constant_db:any;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async(bookingDetails: any) => {
        let feederData = bookingDetails?.['eLog'];
        let factorData = bookingDetails?.['factor'];
        let mb51 = bookingDetails?.['mb51']?.['mb51'];
        let silo = bookingDetails?.['silo'];
        const clinkerSilo = bookingDetails?.['siloClinker'];

        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];
        this.powerData = bookingDetails['powerComponent'];

        this.dataSource = feederData;

        //!Calculate the Final Quanity for Dust Diluation
        this.dataSource.map(item => {
          // item['nvc'] = item['nvc']
          if (item.materialCode == this.material_constant_db[MaterialConstant.FINECOAL]) {
            // item['finalQuanity'] = item['quantity'] - (item['coalMoisture'] + item['dustDilution']);
            // const fineCoalCalc = (1 - (item['coalMoisture'] + item['dustDilution']) / 100) * item['quantity'];
            // console.log("fineCoalCalc",fineCoalCalc);

            const removeMoistureQty = (1 - item['coalMoisture'] / 100) * item['quantity'];
            const finalAfterDustRemovalQty = (1 - item['dustDilution'] / 100) * removeMoistureQty;
            item['finalQuanity'] = finalAfterDustRemovalQty.toFixed(3);
            
            // item['finalQuanity'] = fineCoalCalc.toFixed(3);
          }
          else {
            item['finalQuanity'] = item['quantity'];
          }
        })

        


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData, factorData);


        
        let productionQuantity = await this.production(feederData, factorData);
        //!Send to reconcilition
        this.reconcilition(feederData, mb51, silo, clinkerSilo,factorData);

        const data  = {
          feederData:materialCalculation,
          productionQuantity:productionQuantity
        }

        this.communicationService.sendToComponentTable(data);
      });
  }

  async production(feeeder, factor) {
    const materialSum = this.materialSum(feeeder);

    const rawMillSum = materialSum?.[this.material_constant_db[MaterialConstant.RAWMEAL]] ? materialSum?.[this.material_constant_db[MaterialConstant.RAWMEAL]] : 0;

    let getIndex = factor?.findIndex(element => element.factor_name == 'Clinker Factor');

    const factorValue = factor?.[getIndex]?.['factor_value'] ? factor?.[getIndex]?.['factor_value'] : 0;

    const finaProductionQuantity = rawMillSum / factorValue;

    const materialSumPower = await this.materialSumPower();
    const finalQuanity = {
      dry:finaProductionQuantity,
      wet:0,
      powerCommon:materialSumPower
    }

    this.communicationService.sendProductionQuantity(finalQuanity);

    const sendToCoalHeat= {
      coalSpecificHeat:this.dataSource,
      productionQty:finaProductionQuantity,
      material_formula_constant:this.material_constant_db
    }

    this.communicationService.sendToCoalSpecificHeat(sendToCoalHeat);


    return finaProductionQuantity;
  }

  materialSumPower() {
     
    let powerQuantity = this.powerData.reduce((acc, curr, index) => {
      return acc + (curr?.quantity ?? 0)
    }, 0)

    return powerQuantity;
  }

  reconcilition(feedingData, mb, silo, clinkerSilo,factorData) {
    const materialSumation = this.materialSum(feedingData);
    const clinkerSummation = materialSumation?.[this.material_constant_db[MaterialConstant.CLINKER]] ? materialSumation?.[this.material_constant_db[MaterialConstant.CLINKER]] : 0;
    const mb51Data = mb;
    const valuesOf641 = mb51Data?.findIndex(item => 
      item.bwart == '641'
    );

    const valuesOf601 = mb51Data?.findIndex(item => 
      item.bwart == '601'
    );

    const mb_641 = mb51Data?.[valuesOf641]?.['menge'] ? mb51Data?.[valuesOf641]?.['menge'] : 0;
    const mb_601 = mb51Data?.[valuesOf601]?.['menge'] ? mb51Data?.[valuesOf601]?.['menge'] : 0;

    console.log("clinkerSilo", clinkerSilo, "mb_261", valuesOf641, "mb_262", mb_641);


    const reconcilation = clinkerSummation + (clinkerSilo + mb_641 +  mb_601 );

    const recon = {
      reconcilation: reconcilation,
      silo: clinkerSilo,
      factor:factorData
    }
    this.communicationService.sendToReconcilitionQty(recon);

  }


  componentCalculation(feedingData, factorData) {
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


    //! Only for CLinker Raw Meal summation * 1.52 (Rawmill Factor) / 1.64(clinker factor); 

    let getIndexClinkerFactor = factorData?.findIndex(element => element.factor_name.includes('Clinker Factor'));
    let getIndexRawMillFactor = factorData?.findIndex(element => element.factor_name.includes('Raw Mill Factor'));

    let clinkerFactore = factorData?.[getIndexClinkerFactor]?.['factor_value'] ? factorData?.[getIndexClinkerFactor]?.['factor_value'] : 0;
    let rawmillFactore = factorData?.[getIndexRawMillFactor]?.['factor_value'] ? factorData?.[getIndexRawMillFactor]?.['factor_value'] : 0;

    const RAWMEAL = this.material_constant_db[MaterialConstant.RAWMEAL]
    finalQuantity[RAWMEAL] = finalQuantity?.[RAWMEAL] * rawmillFactore / clinkerFactore;



    console.log("materialFeederCalculation", materialFeederCalculation);
    console.log("Final Calculated", finalQuantity);




    return finalQuantity;

  }


  materialSum(feedingData) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      if (acc[curr.materialCode]) {
        acc[curr.materialCode] += Number(curr.finalQuanity);
      }
      else {
        acc[curr.materialCode] = Number(curr.finalQuanity);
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
