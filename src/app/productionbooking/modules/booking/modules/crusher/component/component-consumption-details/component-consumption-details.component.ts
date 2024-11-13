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
    { label: 'Final Qty', def: 'finalQuantity' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  constructor(private communicationService: CommunicationService) {

  }
  ngOnInit(): void {
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (bookingDetails: any) => {
        this.dataSource = bookingDetails['componentDetails'];

        let powerComponent = bookingDetails['powerComponent'];

        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];

          // if (item?.storageLocation) {
          //   // const existingstorageDetails = {
          //   //   "charg": "",
          //   //   "clabs": "",
          //   //   "lgort": item.storageLocation
          //   // }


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
      .subscribe(async (componentConsuptionDryLimeStone: any) => {


        this.dataSource.map(item=>{
          if(item.material == 'DRYLIMESTONERAW'){
            item['quantity'] = componentConsuptionDryLimeStone;
            item['finalQuantity'] = componentConsuptionDryLimeStone
          }
        })

        await this.createBatchWiseSplitComponent(this.dataSource);

        const finalProd = await this.materialSum(this.dataSource);
        console.log("finalProd" , finalProd);
        
        this.communicationService.sendProductionQuantity(finalProd?.DRYLIMESTONERAW??0);
      });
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
