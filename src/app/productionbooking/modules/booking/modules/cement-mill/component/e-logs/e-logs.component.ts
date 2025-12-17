import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import { MaterialConstant } from '../../../../service/label.constant';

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

  private destroy$ = new Subject<void>();

  calculatedProduction: any;
  calculatedProductionWet: any;
  coalData = Array();

  displayedColumnsCoal = [
    { label: 'Material', def: 'materialCode' },
    { label: 'quantity', def: 'quantity' },
    { label: 'Moisture', def: 'coalMoisture' },
    { label: 'Dust Dilution', def: 'dustDilution' },
    { label: 'Final Qty', def: 'finalQuanity' },
    { label: 'NCV', def: 'coalNCV' },
    { label: 'SHC', def: 'shc' },
  ];

  dataSourceCoal: any;
  moistureData: any;
  material_constant_db:any;
  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        let silo = bookingDetails['silo'];
        let mb51 = bookingDetails?.['mb51']?.['mb51'];
        const cementSilo = bookingDetails?.['siloCement'];
        this.moistureData = bookingDetails?.['moisture'];
        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        feederData.map(item => {
          if (item['resourceName'].includes('Manual')) {
            item['isDisabled'] = false;
          }
          else {
            item['isDisabled'] = true;
          }
        })
         // this.dataSource = bookingDetails['eLog'];
        //FOR FBC code
        const pattern = /f[\s_-]*b[\s_-]*c/i;
          this.dataSource = bookingDetails['eLog'].map(ele => ({ ...ele, resourceName: ele.resourceName.replace(pattern, "FBC") }));
          console.log("mdd :: this.dataSource", this.dataSource);
 


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData);
        this.communicationService.sendToComponentTable(materialCalculation);

        //!Send to reconcilition
        this.reconcilition(feederData, mb51, silo, cementSilo);

      });


    this.communicationService.sendToProductionQtySubject.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (finalQty: any) => {
        this.dataSourceCoal = [];
        this.coalData = [];
        this.calculatedProduction = Number(finalQty?.dry);
        this.calculatedProductionWet = Number(finalQty?.wet?.toFixed(3));



        this.dataSource.map(item => {
          const resource = item['resourceName'].toLowerCase();
          if (item['materialCode'] == this.material_constant_db[MaterialConstant.FINECOAL]) {
            
            const removeMoistureQty = (1 - item['coalMoisture'] / 100) * item['quantity'];
            const finalAfterDustRemovalQty = (1 - item['dustDilution'] / 100) * removeMoistureQty;

            this.coalData.push({
              materialCode: item['materialCode'],
              quantity: item['quantity'],
              coalMoisture: item['coalMoisture'],
              dustDilution: item['dustDilution'],
              finalQuanity: Number(finalAfterDustRemovalQty.toFixed(3)),
              coalNCV: item['coalNCV'],
              shc: Number(((item['finalQuantity'] * item['coalNCV']) / this.calculatedProduction).toFixed(3))
            })
          }

          if(resource.includes('fbc')){
            console.log("I am in FBC");
            
            const getMaterialMoisture = this.moistureData.find(data => data.material_code === item['materialCode']);
            const moisture = getMaterialMoisture?.moisture ?? 0;
            
            const finalQty = (1 - (moisture + item['dustDilution']) / 100) * item['quantity'];
            const shc = Number(((finalQty * item['coalNCV']) / this.calculatedProduction).toFixed(3));

            this.coalData.push({
              materialCode: item['materialCode'],
              quantity: item['quantity'],
              coalMoisture: moisture,
              dustDilution: item['dustDilution'],
              finalQuanity: finalQty.toFixed(3),
              coalNCV: item['coalNCV'],
              shc: shc.toFixed(3)
            })
          }
        });

        this.dataSourceCoal = this.coalData;

        let summation = await this.materialSumCoal();
        let summationfinalQty = await this.materialSumfinalQuanityCoal();

        if (this.coalData.length > 0) {
          this.coalData.push({
            materialCode: "Total-Coal-SHC",
            finalQuanity: summationfinalQty.toFixed(3),
            coalNCV: ((summation * this.calculatedProduction) / summationfinalQty).toFixed(3),
            shc: summation
          });
        }

      });


      //calling data for bis norms changed data
      this.communicationService.sendToElogFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((data: any) => {
        console.log(this.dataSource)
       console.log(data)
       if(data?.length >0){
          for(let i = 0; i < data?.length; i++){
            const index = this.dataSource.findIndex(obj => obj.materialCode === data[i].material);
            this.dataSource[index].finalQuantity= data[i].finalQuantity
            this.dataSource[index].quantity= data[i].finalQuantity
            console.log("HI")
          }
        }

      });
  }

  materialSumCoal() {

    let quantity = this.coalData.reduce((acc, curr, index) => {
      return acc + (curr?.shc ?? 0)
    }, 0)

    return quantity;
  }

  materialSumfinalQuanityCoal() {

    let quantity = this.dataSourceCoal.reduce((acc, curr, index) => {
      return acc + (Number(curr?.finalQuanity) ?? 0)
    }, 0)

    return quantity;
  }

  reconcilition(feedingData, mb, silo, cementSilo) {
    const materialSumation = this.materialSum(feedingData);

    console.log("materialSumation Reconsilation", materialSumation);


    const arrayAfterRemoveSilo = this.removeSilofromMaterial(materialSumation, cementSilo ?? 0);

    console.log("arrayAfterRemoveSilo Reconsilation", arrayAfterRemoveSilo);


    const totalSummation = this.sumObject(arrayAfterRemoveSilo);

    console.log("totalSummation Reconsilation", totalSummation);


    const mb51Data = mb;
    console.log("mb51Data", mb51Data);

    const valuesOf261 = mb51Data?.findIndex(item =>
      item.bwart == '261'
    );

    const valuesOf262 = mb51Data?.findIndex(item =>
      item.bwart == '262'
    );


    const mb_261 = mb51Data?.[valuesOf261]?.['menge'] ? mb51Data?.[valuesOf261]?.['menge'] : 0;
    const mb_262 = mb51Data?.[valuesOf262]?.['menge'] ? mb51Data?.[valuesOf262]?.['menge'] : 0;

    console.log("mb_261", mb_261, "mb_262", mb_262);

    // Material wise Silo Difference + MB51 API for 261(+) and 262 (-) for that Material


    const reconcilation = cementSilo + (mb_261 ?? 0 - mb_262 ?? 0);

    const recon = {
      reconcilation: reconcilation,
      silo: cementSilo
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
      // console.log("acc[curr.resource]", curr.resourceName);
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

    console.log("acc", materialFeederSumation);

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
