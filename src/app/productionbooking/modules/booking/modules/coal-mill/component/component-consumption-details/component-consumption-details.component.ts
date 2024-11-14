import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-component-consumption-details-coal-mill',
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
    { label: 'Final Qty', def: 'finalQuantity' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  mixData: any;

  constructor(private communicationService: CommunicationService) {

  }

  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((bookingDetails: any) => {

        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];
        this.mixData = bookingDetails?.['mixData'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];
          // if (item?.storageLocation) {
          //   const existingstorageDetails = {
          //     "charg": "",
          //     "clabs": "",
          //     "lgort": item.storageLocation
          //   }


          //   item['storageLocation'] = [existingstorageDetails, ...component_storage_location];
          //   item['selectedStorage'] = existingstorageDetails;
          //   item['batch'] = existingstorageDetails?.charg;
          // }
          // else {
          //   item['storageLocation'] = [...component_storage_location];
          //   item['selectedStorage'] = component_storage_location?.[0];
          //   item['batch'] = component_storage_location?.[0]?.charg;
          // }

          // if (item?.storageLocation) {
          //   const existingstorageDetails = {
          //     "charg": "",
          //     "clabs": "",
          //     "lgort": item.storageLocation
          //   }


          //   item['storageLocation'] = [existingstorageDetails, ...component_storage_location];
          //   item['selectedStorage'] = existingstorageDetails;
          //   item['batch'] = existingstorageDetails?.charg;
          // }
          // else {
            item['storageLocation'] = [...component_storage_location];
            item['selectedStorage'] = component_storage_location?.[0];
            item['batch'] = component_storage_location?.[0]?.charg;
          // }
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

        this.dataSource[getIndex]['quantity'] = powerQuantity;
        this.dataSource[getIndex]['finalQuantity'] = finalPower;

        //!Calculate the Power  END
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async(feederData: any) => {

        console.log("Feeder Data", feederData);
        const feeder = feederData;
        //! Add all the Material Quantity and Final quanity reveived from the Elog Component
        const componentMix = await this.checkMaterialWeigingDataHaveMix(feeder);
        this.dataSource.map(componentData => {
          const material = componentData['material']
          const feederValue = feederData[componentData?.material];
          const moisture = componentData['moisture']
          if (feederValue) {
            componentData['quantity'] = feederValue;
            // componentData['finalQuantity'] = feederValue * (1 - (moisture / 100));
            componentData['finalQuantity'] = feederValue;
          }

          // For Mega Mix Calculation
          // if (material == 'DRYBLUEMETAL' || material == 'DRYGRANITEDUST') {
          //   const mixCal = feederData['MEGAMIX'] / 2;
          //   componentData['quantity'] = mixCal
          //   // componentData['finalQuantity'] = mixCal * (1 - (moisture / 100))
          //   componentData['finalQuantity'] = mixCal;
          // }
          // For Mega Mix Calculation
          if (Object.keys(componentMix).length != 0) 
            {
              if(componentMix.hasOwnProperty(material))
              {
                componentData['quantity'] = componentMix[material];
                componentData['finalQuantity'] = componentMix[material];
              }
            }
        });

        //!Production Calculation for Coal Mill is on ELOGS;

        await this.createBatchWiseSplitComponent(this.dataSource);

      });
  }

  async checkMaterialWeigingDataHaveMix(feederDate) {
    const mixData = this.mixData;

    // const componentMix = {};
    // for (let i = 0; i < mixData.length; i++) {
    //   let indexData = mixData[i];

    //   const proportion = indexData['proportion']
    //   if (feederDate.hasOwnProperty(indexData.mix_name)) {
    //     const calculation = (feederDate[indexData.mix_name] * proportion) / 100;
    //     componentMix[indexData['material_code']] = calculation;
    //   }
    // }

    const componentMix = mixData?.reduce((acc, curr) => {
      if(feederDate.hasOwnProperty(curr.mix_name))
      {
        const calculation = (feederDate[curr.mix_name] * curr.proportion) / 100;
        if (acc[curr.material_code]) {
          acc[curr.material_code] += calculation;
        }
        else {
          acc[curr.material_code] = calculation;
        }
      }
      
      return acc;
    }, {});
    console.log("componentMix", componentMix);

    return componentMix;

  }

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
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

  async createBatchWiseSplitComponent(componentData) {
    // let remainingQty = data.qty;
    let newStock = [];

    for (let i = 0; i < componentData.length; i++) {
      let stockBatchArray = componentData?.[i]?.component_storage_location?.mstock;
      let finalQuantity = componentData?.[i]?.finalQuantity;
      let material = componentData?.[i]?.material;
      let moisture = componentData?.[i]?.moisture;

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
              newItem.finalQuantity = last * (1 - (moisture / 100));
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
              newItem.finalQuantity = batchQuantity * (1 - (moisture / 100));
              newStock.push(newItem);
              // console.log("stock else batchQuantity",batchQuantity , "finalQuantity", finalQuantity , "batchSumation" ,batchSumation);
            }
          }
        }
      }
      else {
        const getBatchIndex = await this.getGreaterBatch(stockBatchArray,finalQuantity);
        
        let newItem = { ...componentData[i] };
        newStock.push(newItem);
        newItem.finalQuantity = (newItem?.quantity) * (1 - (moisture / 100));
        newItem.selectedStorage = stockBatchArray[getBatchIndex];
      }
    }

    this.dataSource = newStock;
    console.log("New Stock---------------", newStock);
  }

  hasBatchWithValue(dataArray) {
    return dataArray.some(stockItem => stockItem.charg.trim() !== "");
  }

  async getGreaterBatch(stock,finalQty)
  {    
    return stock.findIndex(item=> item?.clabs >= finalQty );
  }

}
