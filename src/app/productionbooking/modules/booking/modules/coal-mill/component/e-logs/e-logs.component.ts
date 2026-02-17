import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import { MaterialConstant } from 'src/app/productionbooking/modules/cement-mill/service/label.constant';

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

  powerData: any;

  //Fuel Table Variables
  fuelDataSource: any;

  fueldisplayedColumns = [
    { label: 'Fuels', def: 'fuel' },
    { label: 'Input WET Qty', def: 'inputwetQty' },
    { label: '%Proportion', def: 'proportion' },
    { label: '%Moisture', def: 'moisture' },
    { label: 'Input Dry Qty', def: 'inputdryqty' }
  ];

  moisture: any;

  reconsilationDRYQty = 0;
  material_constant_db:any;


  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (bookingDetails: any) => {
        let feederData = bookingDetails['eLog'];
        let silo = bookingDetails['silo'] ?? 0 ;

        this.moisture = bookingDetails?.['moisture'];

        this.powerData = bookingDetails['powerComponent'];

        this.dataSource = feederData;
        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        //!Calculate the Final Quanity for Dust Diluation
        this.dataSource.map(item => {
          if (item.materialCode == this.material_constant_db[MaterialConstant.FINECOAL]) {
            const removeMoistureQty = (1 - item['coalMoisture'] / 100) * item['quantity'];
            const finalAfterDustRemovalQty = (1 - item['dustDilution'] / 100) * removeMoistureQty;
            item['finalQuanity'] = finalAfterDustRemovalQty.toFixed(3);
            // item['finalQuanity'] = (1 - (item['coalMoisture'] + item['dustDilution']) / 100) * item['quantity'];
          }
          else {
            item['finalQuanity'] = item['quantity'];
          }
        })

        // this.communicationService.sendToComponentTable(this.dataSource[0]['quantity']);


        //!Send Calculated Data to Component Table
        const materialCalculation = this.componentCalculation(feederData);

        

        await this.initfuelDataSource(materialCalculation);
        //!Send to reconcilition
        await this.reconcilition(feederData, silo);

        //!Send to Production
        const prductionQuantity = await this.production(feederData, silo);

        const materialCalculationFuel = await this.materialSumFuelCalculation(prductionQuantity);
        const data = {
          feederData: materialCalculationFuel,
          productionQuantity: prductionQuantity
        }

        console.log("materialCalculation coal", materialCalculation);
        console.log("materialCalculation materialCalculationFuel", materialCalculationFuel);
        
        //!send to Material
        this.communicationService.sendToComponentTable(data);
      });


  }

  getCalculation(data) {

    console.log("Data", data);
    if (data.materialCode == this.material_constant_db[MaterialConstant.DRYLIMESTONERAW]) {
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
      if (curr !== this.material_constant_db[MaterialConstant.FINECOAL]) {
        summationValue += materialSumation[curr];
      }
      return 0;
    }, 0);

    // const value = summationValue ? (summationValue + silo) : 0;
    const value = summationValue ? (summationValue) : 0;

    const recon = {
      // reconcilation: value,
      reconcilation: this.reconsilationDRYQty,
      silo: silo
    }
    this.communicationService.sendToReconcilitionQty(recon);
  }

  async production(feedingData, silo) {
    const materialSum = await this.materialSum(feedingData);
    const finaProductionQuantity = materialSum?.[this.material_constant_db[MaterialConstant.FINECOAL]] ? (materialSum?.[this.material_constant_db[MaterialConstant.FINECOAL]] + silo) : 0;


    console.log("production materialSum?.FINECOAL" , materialSum?.[this.material_constant_db[MaterialConstant.FINECOAL]], this.material_constant_db[MaterialConstant.FINECOAL]);
    console.log("production silo" , silo);
    

    const materialSumPower = await this.materialSumPower();
    const finalQuanity = {
      dry: finaProductionQuantity,
      wet: 0,
      powerCommon: materialSumPower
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
        acc[curr.materialCode] += Number(curr.finalQuanity);
      }
      else {
        acc[curr.materialCode] = Number(curr.finalQuanity);
      }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  async materialSumFuelCalculation(prductionQuantity) {
    console.log(this.fuelDataSource)
    const materialFeederSumation = this.fuelDataSource.reduce((acc, curr) => {
      console.log("materialCalculation finalProductionQty" , prductionQuantity);
      console.log("materialCalculation" , curr.proportion);
      console.log("materialCalculation" , curr.moisture);
     //  curr.proportion=(curr.inputdryqty/prductionQuantity) *100
      if (acc[curr.fuel]) {
        acc[curr.fuel] += curr.inputwetQty;
      }
      else {
        acc[curr.fuel] = ((prductionQuantity * (curr.proportion)) / (100 - (curr.moisture)));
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

  //Fuel Table Functions

  async initfuelDataSource(feederData) {

    let totalFuelConsume = await this.materialSumfuelwetfinalQuanity(feederData);

    const fuelArray = [];
    for (let material of Object.keys(feederData)) {
      console.log("Fuel feeder", feederData);

      if (material != this.material_constant_db[MaterialConstant.FINECOAL]) {
        const getMoisture = this.moisture.find(item => item.material_code === material);
        const moisture = getMoisture?.moisture ?? 0;
        const proportion = Number(((feederData[material] / totalFuelConsume) * 100).toFixed(2))

        const inputDry = Number(((feederData[material] * (100 - moisture)) / 100).toFixed(3))
        fuelArray.push({
          'fuel': material,
          'inputwetQty': Number(feederData[material].toFixed(3)),
          'proportion': proportion,
          'moisture': moisture,
          'inputdryqty': inputDry
        });
      }
    }
    this.fuelDataSource = fuelArray;

    const totaldryQty = await this.materialSumfueldryfinalQuanity();
    if (this.fuelDataSource.length > 0) {
      this.fuelDataSource.push({
        'fuel': 'Total',
        'inputwetQty': totalFuelConsume.toFixed(3),
        'proportion': 0,
        'moisture': 0,
        'inputdryqty': totaldryQty.toFixed(3)
      })
    }

    this.reconsilationDRYQty = totaldryQty.toFixed(3);
    console.log("this.fuelDataSource", this.fuelDataSource);


  }

  async materialSumfuelwetfinalQuanity(feederData) {

    let summation = 0;
    Object?.keys(feederData)?.reduce((acc, curr) => {
      if (curr !== this.material_constant_db[MaterialConstant.FINECOAL] && curr !== this.material_constant_db[MaterialConstant.POWER_COMMON]) {
        summation += feederData[curr];
      }
      return 0;
    }, 0);

    return summation;
  }

  async materialSumfueldryfinalQuanity() {
    let quantity = this.fuelDataSource.reduce((acc, curr, index) => {
      return acc + (Number(curr?.inputdryqty) ?? 0)
    }, 0)

    return quantity;
  }
}
