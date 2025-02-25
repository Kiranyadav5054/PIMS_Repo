import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from '../../../../service/label.constant';

@Component({
  selector: 'app-component-consumption-details-cement-mill',
  templateUrl: './component-consumption-details.component.html',
  styleUrl: './component-consumption-details.component.scss'
})
export class ComponentConsumptionDetailsComponent implements OnInit, OnDestroy {

  filterColumn: any;

  displayedColumns = [
    { label: 'Item No', def: 'itemNo' },
    { label: 'Material', def: 'material' },
    { label: 'Storage Location', def: 'storageLocation' },
    { label: 'Batch', def: 'batch' },
    { label: 'UOM', def: 'baseUom' },
    { label: 'Qty', def: 'quantity' },
    { label: 'Moisture %', def: 'moisture' },
    { label: 'Final Qty', def: 'finalQuantity' },
    { label: 'Proportion', def: 'proportion' },
    { label: 'Qty to be consume', def: 'tobeConsumed' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  @Input() dataFromBooking : any

  advanceBookedQty: any;

  private destroy$ = new Subject<void>();

  elogData:any;
  mixData: any;

  isMixVaildated:any;

  moistureData: any;

  bomAndMaterialMatch: boolean = false;

  constructor(private communicationService: CommunicationService) {

  }


  ngOnInit() {

    console.log('data from get api of consumption',this.dataFromBooking);
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {

        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];
        this.advanceBookedQty = bookingDetails?.dayAdvanceBookQuantity;

        this.mixData = bookingDetails?.['mixData'];
        this.elogData = bookingDetails['eLog'];

        this.moistureData = bookingDetails?.['moisture'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];

          item['storageLocation'] = [...component_storage_location];
          item['selectedStorage'] = component_storage_location?.[0];
          item['batch'] = component_storage_location?.[0]?.charg;
        });
        //!This Function bind the existing Storage Location in SAP Array();


        //!Add Data in Table
        this.dataSource = componentDatawithStorageLocation;
        //!Add Data in Table


        //!Calculate the Power 
        let powerComponent = bookingDetails['powerComponent'];
        let powerQuantity = powerComponent.reduce((acc, curr, index) => {
          return acc + (curr?.quantity ?? 0)
        }, 0)

        const finalPower = powerQuantity;

        let getIndex = this.dataSource.findIndex(element => element.material == 'POWER-COMMON');

        this.dataSource[getIndex]['quantity'] = Number(powerQuantity.toFixed(3));
        this.dataSource[getIndex]['finalQuantity'] = Number(finalPower.toFixed(3));

        //!Calculate the Power  END
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (feederData: any) => {

        console.log("Feeder Data", feederData);
        const feeder = feederData;
        const componentMix = await this.checkMaterialWeigingDataHaveMix(feeder);
        //! Add all the Material Quantity and Final quanity reveived from the Elog Component
        //! Add all the Material Quantity and Final quanity reveived from the Elog Component

        await this.dataSource.map(async componentData => {
          const material = componentData['material']
          const feederValue = feederData[componentData?.material];
          const moisture = componentData['moisture']

          if (feederValue) {
            componentData['quantity'] = Number(feederValue.toFixed(3));
            componentData['finalQuantity'] = Number(feederValue.toFixed(3));
            // componentData['finalQuantity'] = feederValue * (1 - (moisture / 100));
          }

          // For Mega Mix Calculation
          if (Object.keys(componentMix).length != 0) {
            if (componentMix.hasOwnProperty(material)) {
              componentData['quantity'] = Number(componentMix[material].toFixed(3));
              componentData['finalQuantity'] = Number(componentMix[material].toFixed(3));
            }
          }

          if (material == 'CLINKER') {
            await this.calculationClinker(feederData,componentMix);
            // componentData['finalQuantity'] = componentData['quantity'] * (1 - (moisture / 100));
            componentData['finalQuantity'] = Number(componentData['quantity'].toFixed(3));
            console.log("componentData['finalQuantity']", Number(componentData['quantity'].toFixed(3)));

          }
        });


        await this.createBatchWiseSplitComponent(this.dataSource);

        const componentSum = this.materialSum(this.dataSource);
        const componentWetSum = this.materialSumWet(this.dataSource);

        const finaProductionQuantity = await this.sumObject(componentSum);
        const finaProductionQuantitywet = await this.sumObject(componentWetSum);

        //const quantityToBeBooked = finaProductionQuantity - (this.advanceBookedQty ?? 0);
       // console.log("quantityToBeBooked", quantityToBeBooked);
        console.log("finaProductionQuantity", finaProductionQuantity);
        console.log("advanceBookedQty", this.advanceBookedQty);
        console.log("finaProductionQuantity - (this.advanceBookedQty ?? 0);", finaProductionQuantity - (this.advanceBookedQty ?? 0));

        //Calculate Proportion
        await this.dataSource.map(item => {
          // if(item['material']!=MaterialConstant.POWER_COMMON){
            // item['proportion'] = (item?.finalQuantity / finaProductionQuantity).toFixed(3);
            // item['tobeConsumed'] = (item?.proportion * this.advanceBookedQty); 

            item['proportion'] = ((item?.finalQuantity / finaProductionQuantity) * 100).toFixed(3);
            item['tobeConsumed'] = (item?.proportion * this.advanceBookedQty) / 100; 
          // }else{
          //   item['proportion'] = 0.000;
          //   item['tobeConsumed'] = item?.finalQuantity; 
          // }
         
          // quantityToBeBooked >= 0 ? (item['proportion'] * quantityToBeBooked) : 0;
        });


        const finalQuanity = {
          dry:finaProductionQuantity,
          wet:finaProductionQuantitywet,
          powerCommon:componentSum?.[MaterialConstant.POWER_COMMON]
        }



         //!This function check all the Material Present in BOM available in Component and Mix.
         await this.checkWeighingDataPresentInComponent({ feeder: feeder, mix: componentMix });
        // this.communicationService.sendProductionQuantity(finaProductionQuantity);
        this.communicationService.sendProductionQuantity(finalQuanity);

       


      });
  }

  // async checkWeighingDataPresentInComponent(data) {
  //   const feeder = data?.feeder;
  //   const mix = data?.mix;

  //   let componentPresent = {};
  //   for (let feederMaterial of Object.keys(feeder)) {
  //     if (feederMaterial != MaterialConstant.CRUSHEDLIMESTONE && feederMaterial != MaterialConstant.RAWMEAL && !feederMaterial.includes('MIX') && !feederMaterial.includes('Mix')) {
  //       const checkMaterial = this.dataSource?.some(item => item.material === feederMaterial);

  //       componentPresent[feederMaterial] = feeder[feederMaterial] <= 1 ? true : checkMaterial;

  //       // console.log("BOM",feederMaterial);

  //       if (Object.keys(mix).length != 0) {
  //         console.log("BOM mix", mix);
  //         for (let mixMaterial of Object.keys(mix)) {
  //           const checkMaterial = this.dataSource?.some(item => item.material === mixMaterial);
  //           const findmaterial = this.dataSource.find(m => m.material === mixMaterial);
  //           if (findmaterial?.finalQuantity > 1) {
  //             componentPresent[mixMaterial] = checkMaterial;
  //           }
  //         }
  //       }
  //       console.log(`Material Status ${feederMaterial}`, checkMaterial , feeder[feederMaterial]);
  //     }
  //   }

  //   const values = await Object.values(componentPresent);

  //   this.bomAndMaterialMatch = values.length > 0 && values.every(value => value === true);

  //   console.log("Final BOM Status", componentPresent);
  //   console.log("Can we send to SAP", await Object.values(componentPresent).every(value => value === true));


  // }

  async checkWeighingDataPresentInComponent(data) {
    const feeder = data?.feeder;
    const mix = data?.mix;

    let componentPresent = {};

    console.log("Bom Mix" , mix);
    
    for (let feederMaterial of Object.keys(feeder)) {
      if (feederMaterial != MaterialConstant.CRUSHEDLIMESTONE && feederMaterial != MaterialConstant.RAWMEAL && !feederMaterial.includes('MIX') && !feederMaterial.includes('Mix')) {
        const checkMaterial = this.dataSource?.some(item => item.material === feederMaterial);

        if (Object.keys(mix).length != 0) 
        {
          if(mix[feederMaterial]){
            feeder[feederMaterial] = (mix[feederMaterial]);
          }
        }
        componentPresent[feederMaterial] = feeder[feederMaterial] <= 1 ? true : checkMaterial;

        console.log("BOM", feederMaterial , feeder[feederMaterial]);
        console.log(`Material Status ${feederMaterial}`, checkMaterial , feeder[feederMaterial]);
      }
    }

    const values = await Object.values(componentPresent);

    this.bomAndMaterialMatch = values.length > 0 && values.every(value => value === true);

    console.log("Final BOM Status", componentPresent);
    console.log("Can we send to SAP", await Object.values(componentPresent).every(value => value === true));


  }

  async checkMaterialWeigingDataHaveMix(feederData) {
    const mixData = this.mixData;


    let mixProptionTotal = await this.checkProportion(mixData);
    const componentMix = mixData?.reduce((acc, curr) => {
      if (feederData.hasOwnProperty(curr.mix_name)) {
        const calculation = (feederData[curr.mix_name] * curr.proportion) / 100;
        if (acc[curr.material_code]) {
          acc[curr.material_code] += calculation;
        }
        else {
          acc[curr.material_code] = calculation + (feederData[curr.material_code] ?? 0);
          this.isMixVaildated = mixProptionTotal[curr.mix_name] == 100; //!This Validate Mix Should Be 100 %
        }
      }

      return acc;
    }, {});
    console.log("componentMix", componentMix);
    console.log("Mix Validate", this.isMixVaildated);

    return componentMix;

  }

  async checkProportion(mixData) {
    const total = mixData
      .reduce((acc, item) => {
        acc[item.mix_name] = Number(((acc[item.mix_name] || 0) + item.proportion).toFixed(2));
        return acc;
      }, {});;

    console.log('Mix total', total);
    return total;

  }

  materialSumWet(feedingData: any) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      const materialCode = curr.material;
      const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, feedingData);
      if (!hasAIDInResourceName) {
        if (acc[curr.material]) {
          acc[curr.material] += curr.quantity;
        }
        else {
          acc[curr.material] = curr.quantity;
        }
      }
      else {
        console.log("I am Having AID as resource", curr.material);
      }
      return acc;
    }, {});    

    return materialFeederSumation;
  }

  materialSum(feedingData) {
    
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      const materialCode = curr.material;
      const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, feedingData);
      if (!hasAIDInResourceName) {
        if (acc[curr.material]) {
          acc[curr.material] += Number(curr.finalQuantity.toFixed(3));
        }
        else {
          acc[curr.material] = Number(curr.finalQuantity.toFixed(3));
        }
      }
      else {
        console.log("I am Having AID as resource", curr.material);
      }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  async sumObject(data) {

    console.log("sumObject", data);

    let summation = 0;
    Object?.keys(data)?.reduce((acc, curr) => {
      if (curr !== 'FINECOAL' && curr !== 'POWER-COMMON') {
        summation += data[curr];
      }
      return 0;
    }, 0);

    return summation;
  }

  hasAIDInResourceName(materialCode: string, feedingData): boolean {
    const material = this.elogData.find(m => m.materialCode === materialCode);
    const mixData = this.mixData;
    // console.log("hasAIDInResourceName mixData", mixData, "feedingData", this.elogData);

    const aid = 'AID';
    const fbc = 'FBC';
    if (material?.resourceName.toLowerCase().includes(aid.toLowerCase()) || material?.resourceName.toLowerCase().includes(fbc.toLowerCase())) {
      return true;
    }
    else {
      let materialwithAIXDMix = Array();
      const componentMix = mixData?.reduce((acc, curr) => {
        const mix = this.elogData.find(m => m.materialCode === curr.mix_name);
        const aid = 'AID';
        const fbc = 'FBC';
        if (mix) {
          if (mix?.resourceName.toLowerCase().includes(aid.toLowerCase()) || mix?.resourceName.toLowerCase().includes(fbc.toLowerCase())) {
            // console.log("hasAIDInResourceName mix", mix, curr.mix_name);
            materialwithAIXDMix.push(curr.material_code)
            console.log("hasAIDInResourceName curr.material_code == materialCode" , curr.material_code , materialCode);
          
            // return true;
          }
        }
        return acc;
      }, {});

      console.log("hasAIDInResourceName materialwithAIXDMix", materialwithAIXDMix);

      if(materialwithAIXDMix.includes(materialCode)){
        return true;
      }
      else{
        return false;
      }
      // return false;
    }
  }

  async calculationClinker(feederData,mix) {

    console.log("this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')", this.isMaterialCodeAvailable('CRUSHEDLIMESTONE'));

    const getCrushedLineStoneData = this.moistureData.find(item => item.material_code === MaterialConstant.CRUSHEDLIMESTONE);

    const moisture = getCrushedLineStoneData?.moisture ?? 0;
    const crushedLimeStone = feederData?.CRUSHEDLIMESTONE * (1 - (moisture / 100));

    let clinker = 0;
    if (mix.hasOwnProperty(MaterialConstant.CLINKER)) {
      clinker = mix[MaterialConstant.CLINKER];
    }
    else{
      clinker = feederData?.CLINKER;
    }

    console.log("crushedLimeStone without moisture", feederData?.CRUSHEDLIMESTONE, 
      "crushedLimeStone with moisture", crushedLimeStone , 
      "moisture" , moisture , "getCrushedLineStoneData" , getCrushedLineStoneData ,"moistureData" , this.moistureData);


    if (this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && this.isMaterialCodeAvailable('RAWMEAL')) {

    }
    else if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && !this.isMaterialCodeAvailable('RAWMEAL')) {
      const qty = (clinker ?? 0) + (crushedLimeStone ?? 0) + (feederData?.MEGAMIX ?? 0) + (feederData?.RAWMEAL ?? 0);
      console.log("qty", qty);
      console.log("qty feederData", feederData, "feederData?.CRUSHEDLIMESTONE", crushedLimeStone ?? 0);

      await this.updateQuantity('CLINKER', qty);
    }
    else {
      if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')) {

        const qty = clinker ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0;
        await this.updateQuantity('CLINKER', qty);
      }

      if (!this.isMaterialCodeAvailable('RAWMEAL')) {
        const qty = clinker ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0 + feederData?.RAWMEAL ?? 0;
        await this.updateQuantity('CLINKER', qty);
      }
    }


  }

  // async calculationClinker(feederData) {

  //   console.log("this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')", this.isMaterialCodeAvailable('CRUSHEDLIMESTONE'));

  //   const getCrushedLineStoneData = this.moistureData.find(item => item.material_code === MaterialConstant.CRUSHEDLIMESTONE);

  //   const moisture = getCrushedLineStoneData?.moisture ?? 0;
  //   const crushedLimeStone = feederData?.CRUSHEDLIMESTONE * (1 - (moisture / 100));

  //   console.log("crushedLimeStone without moisture", feederData?.CRUSHEDLIMESTONE, 
  //     "crushedLimeStone with moisture", crushedLimeStone , 
  //     "moisture" , moisture , "getCrushedLineStoneData" , getCrushedLineStoneData ,"moistureData" , this.moistureData);


  //   if (this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && this.isMaterialCodeAvailable('RAWMEAL')) {

  //   }
  //   else if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && !this.isMaterialCodeAvailable('RAWMEAL')) {
  //     const qty = (feederData?.CLINKER ?? 0) + (crushedLimeStone ?? 0) + (feederData?.MEGAMIX ?? 0) + (feederData?.RAWMEAL ?? 0);
  //     console.log("qty", qty);
  //     console.log("qty feederData", feederData, "feederData?.CRUSHEDLIMESTONE", crushedLimeStone ?? 0);

  //     await this.updateQuantity('CLINKER', qty);
  //   }
  //   else {
  //     if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')) {

  //       const qty = feederData?.CLINKER ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0;
  //       await this.updateQuantity('CLINKER', qty);
  //     }

  //     if (!this.isMaterialCodeAvailable('RAWMEAL')) {
  //       const qty = feederData?.CLINKER ?? 0 + crushedLimeStone ?? 0 + feederData?.MEGAMIX ?? 0 + feederData?.RAWMEAL ?? 0;
  //       await this.updateQuantity('CLINKER', qty);
  //     }
  //   }


  // }

  isMaterialCodeAvailable(value) {
    return this.dataSource?.some(item => item.material === value);
  }

  async updateQuantity(materialCode, newQty) {
    this.dataSource.forEach(item => {

      if (item.material === materialCode) {
        item.quantity = newQty;
      }
    });
  }

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
  }

  returnDataToBooking() {
    return { data: this.dataSource, componentMatchingWithWeighing: this.bomAndMaterialMatch, isMixVaildated: this.isMixVaildated };

  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // async createBatchWiseSplitComponent(componentData) {
  //   // let remainingQty = data.qty;
  //   let newStock = [];

  //   for (let i = 0; i < componentData.length; i++) {
  //     let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
  //     let finalQuantity = componentData?.[i]?.finalQuantity;
  //     let material = componentData?.[i]?.material;
  //     let moisture = componentData?.[i]?.moisture;

  //     let batchSumation = 0

  //     let haveBatch = this.hasBatchWithValue(stockBatchArray);
  //     if (haveBatch) {
  //       console.log("stock :- I am In Batch");
        
  //       for (let j = 0; j < stockBatchArray.length; j++) {

  //         if (stockBatchArray?.[j]?.charg) {
            
  //           const batchQuantity = stockBatchArray?.[j].clabs;
            

  //           if (batchQuantity > finalQuantity) {
  //             let newItem = { ...componentData[i] };
  //             const last = finalQuantity - batchSumation;

  //             newItem.quantity = last;
  //             newItem.selectedStorage = stockBatchArray[j];
  //             newItem.batch = stockBatchArray?.[j]?.charg;
  //             // newItem.finalQuantity = last;
  //             newItem.finalQuantity = last * (1 - (moisture / 100));
  //             newStock.push(newItem);
  //             // console.log("stock If batchQuantity",batchQuantity , "finalQuantity", finalQuantity , "batchSumation" ,batchSumation);

  //             break;
  //           }
  //           else {
  //             batchSumation += batchQuantity;
  //             let newItem = { ...componentData[i] };
  //             newItem.quantity = batchQuantity;
  //             newItem.selectedStorage = stockBatchArray[j];
  //             newItem.batch = stockBatchArray?.[j]?.charg;
  //             // newItem.finalQuantity = batchQuantity;
  //             newItem.finalQuantity = batchQuantity * (1 - (moisture / 100));
  //             newStock.push(newItem);
  //             // console.log("stock else batchQuantity",batchQuantity , "finalQuantity", finalQuantity , "batchSumation" ,batchSumation);
  //           }
  //         }
  //       }
  //     }
  //     else {
  //       const getBatchIndex = await this.getGreaterBatch(stockBatchArray,finalQuantity);
        
  //       let newItem = { ...componentData[i] };
  //       newStock.push(newItem);
  //       newItem.finalQuantity = (newItem?.quantity) * (1 - (moisture / 100));
  //       newItem.selectedStorage = stockBatchArray[getBatchIndex];
  //     }
  //   }

  //   this.dataSource = newStock;
  //   console.log("New Stock---------------", newStock);
  // }

  async createBatchWiseSplitComponent(componentData) {
    // let remainingQty = data.qty;
    let newStock = [];

    for (let i = 0; i < componentData.length; i++) {
      let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
      let finalQuantity = componentData?.[i]?.finalQuantity;
      let material = componentData?.[i]?.material;
      let moisture = componentData?.[i]?.moisture;

      console.log("finalQuantity", finalQuantity);


      let batchSumation = 0;
      let batchConsumed = 0;

      let haveBatch = this.hasBatchWithValue(stockBatchArray);
      if (haveBatch) {

        for (let j = 0; j < stockBatchArray.length; j++) {

          if (stockBatchArray?.[j]?.charg) {

            const batchQuantity = stockBatchArray?.[j].clabs;
            const indexZeroQty = stockBatchArray?.[0].clabs;

            console.log("batchSumation > batchConsumed", batchSumation, " ", batchConsumed);

            //! -------------This Condition Tobe checked on zero index------------
            if (indexZeroQty > finalQuantity) {
              let newItem = { ...componentData[i] };
              newItem.quantity = finalQuantity;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              // newItem.finalQuantity = batchQuantity;
              newItem.finalQuantity = finalQuantity * (1 - (this.dataSource[0]['moisture'] / 100));
              newStock.push(newItem);
              break;
            }


            if (batchQuantity > batchConsumed && batchConsumed != 0) {

              console.log("Split batchQuantity", batchQuantity);
              console.log("Split finalQuantity", finalQuantity);
              let newItem = { ...componentData[i] };
              // const last = batchSumation - finalQuantity;
              const last = finalQuantity - batchSumation;

              newItem.quantity = last;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              newItem.finalQuantity = last * (1 - (moisture / 100));
              newStock.push(newItem);

              break;
            }
            else {
              batchSumation += batchQuantity;
              batchConsumed = finalQuantity - batchSumation;
              let newItem = { ...componentData[i] };
              newItem.quantity = batchQuantity;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              newItem.finalQuantity = batchQuantity * (1 - (moisture / 100));
              newStock.push(newItem);
              console.log("Split batchSumation", j, batchSumation);
              console.log("Split batchConsumed", j, batchConsumed);

            }
            console.log("Split batchSumation", batchSumation);
            console.log("Split batchConsumed", batchConsumed);

          }
        }
      }
      else {
        const getBatchIndex = await this.getGreaterBatch(stockBatchArray, finalQuantity);

        let newItem = { ...componentData[i] };
        newStock.push(newItem);
        newItem.finalQuantity = (newItem?.quantity) * (1 - (moisture / 100));
        // newItem.selectedStorage = stockBatchArray[getBatchIndex];
        newItem.selectedStorage = stockBatchArray[getBatchIndex] ? stockBatchArray[getBatchIndex] : 
        stockBatchArray?.[0] ? stockBatchArray?.[0] : [];
      }
    }

    this.dataSource = newStock;
    console.log("New Stock---------------", newStock);
  }

  hasBatchWithValue(dataArray) {
    return dataArray.some(stockItem => stockItem.charg.trim() !== "");
  }

  async getGreaterBatch(stock, finalQty) {
    return stock.findIndex(item => item?.clabs >= finalQty);
  }

}
