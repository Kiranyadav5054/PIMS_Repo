import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-component-consumption-details-crusher',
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

  private destroy$ = new Subject<void>();

  mixData: any;

  advanceBookedQty: any;

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (bookingDetails: any) => {
        this.dataSource = bookingDetails['componentDetails'];

        this.mixData = bookingDetails?.['mixData'];
        this.advanceBookedQty = bookingDetails?.advancedBookQty;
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

        const finalProd = await this.materialSum(this.dataSource);
        console.log("finalProd", finalProd);

        //! --------------------------------Advance Quantity & Consume Code ----------------
        const finaProductionQuantity = finalProd?.DRYLIMESTONERAW ?? 0

        const quantityToBeBooked = (finaProductionQuantity) - (this.advanceBookedQty ?? 0);

        console.log("quantityToBeBooked", quantityToBeBooked);
        console.log("finaProductionQuantity", finaProductionQuantity);
        console.log("advanceBookedQty", this.advanceBookedQty);
        console.log("finaProductionQuantity - (this.advanceBookedQty ?? 0);", finaProductionQuantity - (this.advanceBookedQty ?? 0));

        await this.dataSource.map(item => {
          item['proportion'] = (item?.finalQuantity / finaProductionQuantity).toFixed(3);
          item['tobeConsumed'] = quantityToBeBooked == finaProductionQuantity ? (item?.finalQuantity) :
            quantityToBeBooked >= 0 ? (item['proportion'] * quantityToBeBooked) : 0;
        });
        //! --------------------------------Advance Quantity & Consume Code ----------------


        this.communicationService.sendProductionQuantity(finaProductionQuantity);
      });
  }

  async checkMaterialWeigingDataHaveMix(feederData) {
    const mixData = this.mixData;

    console.log("checkMaterialWeigingDataHaveMix", feederData);
    console.log("mixData", mixData);


    const componentMix = mixData?.reduce((acc, curr) => {
      if (feederData.hasOwnProperty(curr.mix_name)) {
        console.log("feederDate[curr.mix_name]", curr.mix_name, feederData[curr.mix_name]);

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

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
  }

  returnDataToBooking() {
    return this.dataSource;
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

      let batchSumation = 0

      let haveBatch = this.hasBatchWithValue(stockBatchArray);
      if (haveBatch) {
        console.log("stock :- I am In Batch");

        for (let j = 0; j < stockBatchArray.length; j++) {

          if (stockBatchArray?.[j]?.charg) {

            const batchQuantity = stockBatchArray?.[j].clabs;


            if (batchQuantity > finalQuantity) {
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
        newItem.selectedStorage = stockBatchArray[getBatchIndex];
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
