import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from '../../../../service/label.constant';

@Component({
  selector: 'app-component-consumption-details-crusher',
  templateUrl: './component-consumption-details.component.html',
  styleUrl: './component-consumption-details.component.scss'
})
export class ComponentConsumptionDetailsComponent implements OnInit, OnDestroy {

  filterColumn: any;

  displayedColumns = [
    // { label: 'Item No', def: 'itemNo' },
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

  private destroy$ = new Subject<void>();

  mixData: any;

  advanceBookedQty: any;

  bomAndMaterialMatch: boolean = false;
  eLogData: any;

  isMixVaildated = true;

  material_constant_db:any;
  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (bookingDetails: any) => {
        this.dataSource = bookingDetails['componentDetails'];
        this.eLogData = bookingDetails['eLog'];
        this.mixData = bookingDetails?.['mixData'];
        this.advanceBookedQty = bookingDetails?.advancedBookQty;
        let powerComponent = bookingDetails['powerComponent'];
        this.material_constant_db = bookingDetails['material_formula_constant']?.['material'];

        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];


          item['storageLocation'] = [...component_storage_location];
          item['selectedStorage'] = component_storage_location?.[0];
          item['batch'] = component_storage_location?.[0]?.charg;
        });
        //!This Function bind the existing Storage Location in SAP Array();

        //!Calculate the Power 
        let powerQuantity = powerComponent.reduce((acc, curr, index) => {
          return acc + (curr?.quantity ?? 0)
        }, 0)

        
        const finalPower = powerQuantity;
        let getIndex = this.dataSource.findIndex(element => element.material == this.material_constant_db[MaterialConstant.POWER_COMMON]);
        this.dataSource[getIndex]['quantity'] = powerQuantity;
        this.dataSource[getIndex]['finalQuantity'] = finalPower;
        //!Calculate the Power 

        //Initial
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (data: any) => {

        const feederData = data;

        console.log("Crusher Feeding Data", feederData);

        // const componentConsuptionDryLimeStone = data?.componentConsuptionDryLimeStone;

        const componentMix = await this.checkMaterialWeigingDataHaveMix(feederData);

        //!This function check all the Material Present in BOM available in Component and Mix.
        await this.checkWeighingDataPresentInComponent({ feeder: feederData, mix: componentMix });


        this.dataSource.map(componentData => {
          const material = componentData['material']
          const feederValue = feederData[componentData?.material];

          if (feederValue) {
            componentData['quantity'] = feederValue;
            componentData['finalQuantity'] = feederValue;
          }

          // For Mega Mix Calculation
          if (Object.keys(componentMix).length != 0) {
            if (componentMix.hasOwnProperty(material)) {
              componentData['quantity'] = componentMix[material];
              componentData['finalQuantity'] = componentMix[material];
            }
          }


        })

        await this.createBatchWiseSplitComponent(this.dataSource);
        //REMOVE DUPLICATES FROM BOM
         console.log(this.dataSource)
          const uniqueArray = this.dataSource.filter((item, index, self) =>
              index === self.findIndex((t) => t.material   === item.material && t.finalQuantity   === item.finalQuantity));
          this.dataSource =uniqueArray
          console.log(this.dataSource)

        const finalProd = await this.materialSum(this.dataSource);
        const finalProdWet = await this.materialSumWet(this.dataSource);

        const finaProductionQuantity = this.roundDownToThreeDecimals(await this.sumObject(finalProd));
        const finaProductionQuantityWet = this.roundDownToThreeDecimals(await this.sumObject(finalProdWet));
        console.log("finalProd", finalProd);

        //! --------------------------------Advance Quantity & Consume Code ----------------
        // const finaProductionQuantity = finalProd?.DRYLIMESTONERAW ?? 0;
        // const finaProductionQuantityWet = finalProdWet?.DRYLIMESTONERAW ?? 0;

        const quantityToBeBooked = (finaProductionQuantity) - (this.advanceBookedQty ?? 0);

        console.log("quantityToBeBooked", quantityToBeBooked);
        console.log("finaProductionQuantity", finaProductionQuantity);
        console.log("advanceBookedQty", this.advanceBookedQty);
        console.log("finaProductionQuantity - (this.advanceBookedQty ?? 0);", finaProductionQuantity - (this.advanceBookedQty ?? 0));

        await this.dataSource.map(async(item) => {
          item['proportion'] = ((item?.finalQuantity / finaProductionQuantity) * 100).toFixed(3);
          item['tobeConsumed'] = quantityToBeBooked == finaProductionQuantity ? (item?.finalQuantity) :
            quantityToBeBooked >= 0 ? ((item['proportion'] * quantityToBeBooked)/100) : 0;

          //!Load Batch if to be comsumned is 0
          const storageBatch = item?.component_storage_location?.mstock
          const selectBatchQuantity = item['selectedStorage']?.['clabs'];
          const getBatchIndex = await this.getGreaterBatch(storageBatch, item['tobeConsumed']);
          const toBeBooked = item['tobeConsumed'];
          if(toBeBooked.toFixed(3) == 0 && selectBatchQuantity != item['finalQuantity'])
          {
            item['selectedStorage'] = storageBatch[getBatchIndex];
          }
        });
        //! --------------------------------Advance Quantity & Consume Code END----------------

         //!Adjsut Qty If sum of QtyBooked and QtyConsume is not same.
         if(quantityToBeBooked > 0){
          this.dataSource =  await this.adjustQuantities(quantityToBeBooked,this.dataSource);
        }

        const finalQuanity = {
          dry:finaProductionQuantity,
          wet:finaProductionQuantityWet,
          powerCommon:finalProd?.[this.material_constant_db[MaterialConstant.POWER_COMMON]]
        }
        this.communicationService.sendProductionQuantity(finalQuanity);
      });
  }

  async adjustQuantities(qtyToBeConsume: number, dataSet) {
    // Filter out items where material is "power" or "fineCoal"
    const filteredQtyToBeConsume = dataSet.filter((item) => {
      const materialCode = item.material;
      // const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, dataSet);
      if(materialCode !== this.material_constant_db[MaterialConstant.FINECOAL] && materialCode !== this.material_constant_db[MaterialConstant.POWER_COMMON]){
        return item;
      }
      else{
        // console.log("Material Not Consider" , materialCode);
        
      }
    });
  
    // Calculate the total quantity for filtered items
    const totalQty = this.roundDownToThreeDecimals(await filteredQtyToBeConsume.reduce((sum, item) => sum + item.tobeConsumed, 0));
  
    // Find the index of the object with the maximum `qty` among filtered items
    const maxIndex = dataSet.findIndex(
      (item) => {
        const materialCode = item.material;
        // const hasAIDInResourceName = this.hasAIDInResourceName(materialCode, dataSet);
        if(materialCode !== this.material_constant_db[MaterialConstant.FINECOAL] && materialCode !== this.material_constant_db[MaterialConstant.POWER_COMMON]){
          return item.tobeConsumed === Math.max(...filteredQtyToBeConsume.map(obj => obj.tobeConsumed))
        }
        else{
          // console.log("Material Not Consider" , materialCode);
        }
    }
    );
  
    // Calculate the difference
    const difference = this.roundDownToThreeDecimals(qtyToBeConsume - totalQty);

    console.log("adjust Material difference" , qtyToBeConsume , "totalQty" , totalQty ,"maxIndex" ,maxIndex);
    
  
    // Adjust the `qty` of the object with the maximum value
    if (maxIndex !== -1) {
      dataSet[maxIndex].tobeConsumed += difference;
      console.log("Material adjust is" , dataSet[maxIndex]['material'] , "qty Adjsuted" , difference);
      
    }
  
    return dataSet;
  }

  roundDownToThreeDecimals(num) {
    const factor = Math.pow(10, 3);
    return Math.round((num) * factor) / factor;
  }


  async sumObject(data) {
  
      console.log("sumObject", data);
  
      let summation = 0;
      Object?.keys(data)?.reduce((acc, curr) => {
        // if (curr !== 'FINECOAL' && curr !== 'POWER-COMMON' && !curr.includes('AID') && !curr.includes('FBC')) {
        if (curr !== this.material_constant_db[MaterialConstant.FINECOAL] && curr !== this.material_constant_db[MaterialConstant.POWER_COMMON]) {
          summation += data[curr];
        }
        return 0;
      }, 0);
  
      return summation;
  }

  async checkWeighingDataPresentInComponent(data) {
    // const feeder = data?.feeder;
    const mix = data?.mix;

    let feeder = this.eLogData?.reduce((acc, curr) => {
      console.log("acc", acc, "curr", curr);

      if (!curr?.resourceName?.includes('Additive')) {
        if (acc[curr.materialCode]) {
          acc[curr.materialCode] += curr.quantity;
        }
        else {
          acc[curr.materialCode] = curr.quantity;
        }
      }

      return acc;
    }, {});

    let componentPresent = {};
    for (let feederMaterial of Object.keys(feeder)) {
      if (feederMaterial != this.material_constant_db[MaterialConstant.CRUSHEDLIMESTONE] && !feederMaterial.includes('MIX') && !feederMaterial.includes('Mix')) {
        const checkMaterial = this.dataSource?.some(item => item.material === feederMaterial);

        componentPresent[feederMaterial] = feeder[feederMaterial] == 0 ? true : checkMaterial;

        if (Object.keys(mix).length != 0) {
          for (let mixMaterial of Object.keys(mix)) {
            const checkMaterial = this.dataSource?.some(item => item.material === mixMaterial);
            componentPresent[mixMaterial] = checkMaterial;
          }
        }
        console.log(`Material Status ${feederMaterial}`, checkMaterial);
      }
    }

    // this.bomAndMaterialMatch = await Object.values(componentPresent).every(value => value === true);

    const values = await Object.values(componentPresent);

    this.bomAndMaterialMatch = values.length == 0 ? true : values.length > 0 && values.every(value => value === true);

    console.log("this.bomAndMaterialMatch" , this.bomAndMaterialMatch , values.length);
    

    console.log("Final BOM Status", componentPresent);
    console.log("Can we send to SAP", await Object.values(componentPresent).every(value => value === true));


  }

  async checkMaterialWeigingDataHaveMix(feederData) {
    const mixData = this.mixData;

    console.log("Mix feederData", feederData);

    let mixProptionTotal = await this.checkProportion(mixData);
    console.log("Mix mixProptionTotal", mixProptionTotal);


    const componentMix = mixData?.reduce((acc, curr) => {
      if (feederData.hasOwnProperty(curr.mix_name)) {
        const calculation = (feederData[curr.mix_name] * curr.proportion) / 100;
        if (acc[curr.material_code]) {
          acc[curr.material_code] += calculation;
        }
        else {
          acc[curr.material_code] = calculation + (feederData[curr.material_code] ?? 0);
        }

        this.isMixVaildated = mixProptionTotal[curr.mix_name] == 100; //!This Validate Mix Should Be 100 %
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

  materialSum(feedingData) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      if (acc[curr.material]) {
        acc[curr.material] += curr.finalQuantity;
      }
      else {
        acc[curr.material] = curr.finalQuantity;
      }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  materialSumWet(feedingData) {
    const materialFeederSumation = feedingData.reduce((acc, curr) => {
      if (acc[curr.material]) {
        acc[curr.material] += curr.quantity;
      }
      else {
        acc[curr.material] = curr.quantity;
      }
      return acc;
    }, {});

    return materialFeederSumation;
  }

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
  }

  returnDataToBooking() {
    return { data: this.dataSource, componentMatchingWithWeighing: this.bomAndMaterialMatch , isMixVaildated:this.isMixVaildated  };
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }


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

          const batchQuantity = stockBatchArray?.[j].clabs;
          const indexZeroQty = stockBatchArray?.[0].clabs;
          if (stockBatchArray?.[j]?.charg) {



            console.log("batchSumation > batchConsumed", batchSumation, " ", batchConsumed);

            //! -------------This Condition Tobe checked on zero index------------
            if (indexZeroQty > finalQuantity) {
              let newItem = { ...componentData[i] };
              newItem.quantity = finalQuantity;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              // newItem.finalQuantity = batchQuantity;
              newItem.finalQuantity = Number((finalQuantity * (1 - (moisture / 100))).toFixed(3));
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
              newItem.finalQuantity = Number((last * (1 - (moisture / 100))).toFixed(3));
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
              newItem.finalQuantity = Number((batchQuantity * (1 - (moisture / 100))).toFixed(3));
              newStock.push(newItem);
              console.log("Split batchSumation", j, batchSumation);
              console.log("Split batchConsumed", j, batchConsumed);

            }
            console.log("Split batchSumation", batchSumation);
            console.log("Split batchConsumed", batchConsumed);

          }

          const isLastIndex = stockBatchArray.length - 1;
            if (isLastIndex == j && batchQuantity < batchConsumed){
              console.log(material, "Last remaning batchConsumed" , batchConsumed);
              let newItem = { ...componentData[i] };
              newItem.quantity = batchConsumed;
              newItem.selectedStorage = stockBatchArray[j];
              newItem.batch = stockBatchArray?.[j]?.charg;
              newItem.finalQuantity = Number((batchConsumed * (1 - (moisture / 100))).toFixed(3));
              newStock.push(newItem);
            }
        }

        
      }
      else {
        const getBatchIndex = await this.getGreaterBatch(stockBatchArray, finalQuantity);

        let newItem = { ...componentData[i] };
        newStock.push(newItem);
        newItem.finalQuantity = Number(((newItem?.quantity) * (1 - (moisture / 100))).toFixed(3));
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
