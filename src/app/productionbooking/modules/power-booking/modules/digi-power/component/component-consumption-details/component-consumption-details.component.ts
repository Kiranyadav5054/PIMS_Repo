// import { Component } from '@angular/core';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from 'src/app/productionbooking/modules/booking/service/label.constant';

@Component({
  selector: 'app-component-consumption-details',
  templateUrl: './component-consumption-details.component.html',
  styleUrl: './component-consumption-details.component.scss'
})
export class ComponentConsumptionDetailsComponent {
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
    mixData:any;
    advanceBookedQty:any;
    finaProductionQuantity:any;
    bomAndMaterialMatch: boolean = false;
    eLogData: any;
    loading = false;
    @ViewChild('filter') filter!: ElementRef;
  
    private destroy$ = new Subject<void>();
  
    constructor(private communicationService: CommunicationService) {
  
    }
    ngOnInit(): void {
      this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
        .subscribe(async (bookingDetails: any) => {
          this.dataSource = bookingDetails['componentDetails'];
          
  
          this.advanceBookedQty = bookingDetails?.advancedBookQty;
          this.finaProductionQuantity = bookingDetails?.productionDetails?.[0]?.productionQuantity;
          let powerComponent = bookingDetails['powerComponent'];
  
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
          let getIndex = this.dataSource.findIndex(element => element.material == 'POWER-COMMON');
          // this.dataSource[getIndex]['quantity'] = powerQuantity;
          // this.dataSource[getIndex]['finalQuantity'] = finalPower;
          //!Calculate the Power 
  
          //Initial
        });
  
      this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
        .subscribe(async (data: any) => {
  
          const feederData = data;
          console.log('feederData',feederData)
          // const componentMix = await this.checkMaterialWeigingDataHaveMix(feederData);
  
          
  
          this.dataSource.map(componentData => {
            const material = componentData['material']
            const feederValue = feederData[componentData?.material];
  
            if (feederValue) {
              componentData['quantity'] = feederValue;
              componentData['finalQuantity'] = feederValue;
            }
  
          })
  
          await this.createBatchWiseSplitComponent(this.dataSource);
  
           //! --------------------------------Advance Quantity & Consume Code ----------------
  
          const quantityToBeBooked = (this.finaProductionQuantity) - (this.advanceBookedQty ?? 0);
  
          console.log("quantityToBeBooked", quantityToBeBooked);
          console.log("finaProductionQuantity", this.finaProductionQuantity);
          console.log("advanceBookedQty", this.advanceBookedQty);
          console.log("finaProductionQuantity - (this.advanceBookedQty ?? 0);", this.finaProductionQuantity - (this.advanceBookedQty ?? 0));
  
          await this.dataSource.map(item => {
            item['proportion'] = (item?.finalQuantity / this.finaProductionQuantity).toFixed(3);
            item['tobeConsumed'] = quantityToBeBooked == this.finaProductionQuantity ? (item?.finalQuantity) :
              quantityToBeBooked >= 0 ? (item['proportion'] * quantityToBeBooked) : 0;
          });
          //! --------------------------------Advance Quantity & Consume Code ----------------
  
          //!This function check all the Material Present in BOM available in Component and Mix.
          await this.checkWeighingDataPresentInComponent({ feeder: feederData, mix: {} });
          // const componentConsuptionDryLimeStone = data?.componentConsuptionDryLimeStone;
          // this.communicationService.sendProductionQuantity(this.finaProductionQuantity);
        });
  
    }
  
    async checkWeighingDataPresentInComponent(data) {
      // const feeder = data?.feeder;
      const mix = data?.mix;
  
      let feeder = this.eLogData?.reduce((acc, curr) => {
        console.log("acc", acc, "curr", curr);
  
        if (!curr?.resourceName?.includes('Additive') && !curr?.materialCode?.includes('MIX') && !curr?.materialCode?.includes('Mix')) {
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
        if (feederMaterial != MaterialConstant.RAWMEAL) {
          const checkMaterial = this.dataSource?.some(item => item.material === feederMaterial);
  
          componentPresent[feederMaterial] = feeder[feederMaterial] == 0 ? true : checkMaterial;
  
          if (Object.keys(mix).length != 0) {
            for (let mixMaterial of Object.keys(mix)) {
              const checkMaterial = this.dataSource?.some(item => item.material === mixMaterial);
              componentPresent[mixMaterial] = checkMaterial;
              console.log(`Mix Material Status ${mixMaterial}`, checkMaterial);
            }
          }
          console.log(`Material Status ${feederMaterial}`, checkMaterial);
        }
      }
  
      const values = await Object.values(componentPresent);
  
      this.bomAndMaterialMatch = values.length > 0 && values.every(value => value === true);
  
      console.log("Final BOM Status", componentPresent);
      console.log("Can we send to SAP", await Object.values(componentPresent).every(value => value === true));
  
  
    }
    async checkMaterialWeigingDataHaveMix(feederData) {
      const mixData = this.mixData;
  
      const componentMix = mixData?.reduce((acc, curr) => {
        if (feederData.hasOwnProperty(curr.mix_name)) {
          const calculation = (feederData[curr.mix_name] * curr.proportion) / 100;
          if (acc[curr.material_code]) {
            acc[curr.material_code] += calculation;
          }
          else {
            acc[curr.material_code] = calculation + (feederData[curr.material_code] ?? 0);
          }
        }
  
        return acc;
      }, {});
      console.log("componentMix", componentMix);
  
      return componentMix;
  
    }
    // async checkMaterialWeigingDataHaveMix(feederData) {
    //   const mixData = this.mixData;
  
    //   console.log("checkMaterialWeigingDataHaveMix", feederData);
    //   console.log("mixData", mixData);
  
  
    //   const componentMix = mixData?.reduce((acc, curr) => {
    //     if (feederData.hasOwnProperty(curr.mix_name)) {
    //       console.log("feederDate[curr.mix_name]", curr.mix_name, feederData[curr.mix_name]);
  
    //       const calculation = (feederData[curr.mix_name] * curr.proportion) / 100;
    //       if (acc[curr.material_code]) {
    //         acc[curr.material_code] += calculation;
    //       }
    //       else {
    //         acc[curr.material_code] = calculation + (feederData[curr.material_code] ?? 0);
    //       }
    //     }
  
    //     return acc;
    //   }, {});
    //   console.log("componentMix", componentMix);
  
    //   return componentMix;
  
    // }
  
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
  
    // returnDataToBooking(){
    //   return this.dataSource;
    // }
    returnDataToBooking() {
      return { data: this.dataSource, componentMatchingWithWeighing: this.bomAndMaterialMatch };
    }
    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();
    }
  
    async createBatchWiseSplitComponent(componentData) {
      // let remainingQty = data.qty;
      let newStock = [];
  
      for (let i = 0; i < componentData.length; i++) {
        let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
        let finalQuantity = componentData?.[i]?.finalQuantity;
        let material = componentData?.[i]?.material;
  
        let batchSumation = 0;
        let batchConsumed = 0;
  
        let haveBatch = this.hasBatchWithValue(stockBatchArray);
        if (haveBatch) {
          console.log("stock :- I am In Batch");
  
          for (let j = 0; j < stockBatchArray.length; j++) {
  
            if (stockBatchArray?.[j]?.charg) {
  
              const batchQuantity = stockBatchArray?.[j].clabs;
  
              const indexZeroQty = stockBatchArray?.[0].clabs;
  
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
                let newItem = { ...componentData[i] };
                const last = finalQuantity - batchSumation;
  
                newItem.quantity = last;
                newItem.selectedStorage = stockBatchArray[j];
                newItem.batch = stockBatchArray?.[j]?.charg;
                // newItem.finalQuantity = last;
                newItem.finalQuantity = last * (1 - (this.dataSource[0]['moisture'] / 100));
                newStock.push(newItem);
                // console.log("stock If batchQuantity",batchQuantity , "finalQuantity", finalQuantity , "batchSumation" ,batchSumation);
  
                break;
              }
              else {
                batchSumation += batchQuantity;
                batchConsumed = finalQuantity - batchSumation;
                let newItem = { ...componentData[i] };
                newItem.quantity = batchQuantity;
                newItem.selectedStorage = stockBatchArray[j];
                newItem.batch = stockBatchArray?.[j]?.charg;
                // newItem.finalQuantity = batchQuantity;
                newItem.finalQuantity = batchQuantity * (1 - (this.dataSource[0]['moisture'] / 100));
                newStock.push(newItem);
                // console.log("stock else batchQuantity",batchQuantity , "finalQuantity", finalQuantity , "batchSumation" ,batchSumation);
              }
            }
          }
        }
        else {
          const getBatchIndex = await this.getGreaterBatch(stockBatchArray, finalQuantity);
  
          let newItem = { ...componentData[i] };
          newStock.push(newItem);
          // newItem.selectedStorage = stockBatchArray[getBatchIndex];
          newItem.selectedStorage = stockBatchArray[getBatchIndex] ? stockBatchArray[getBatchIndex] : 
          stockBatchArray?.[0] ? stockBatchArray?.[0] : [];
        }
      }
  
      this.dataSource = newStock;
      console.log("New Stock---------------", newStock);
    }
  
    onGlobalFilter(table: Table, event: Event) {
      table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
  
    selectStorage(index, data) {
      this.dataSource[index]['batch'] = data?.charg;
    }
    hasBatchWithValue(dataArray) {
      return dataArray.some(stockItem => stockItem.charg.trim() !== "");
    }
  
    async getGreaterBatch(stock, finalQty) {
      return stock.findIndex(item => item?.clabs >= finalQty);
    }
}
