import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-component-consumption-details-cpp',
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
      .subscribe((bookingDetails: any) => {

        const componentDatawithStorageLocation = bookingDetails?.['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          if (item?.storageLocation) {
            const existingstorageDetails = {
              "charg": "",
              "clabs": "",
              "lgort": item.storageLocation
            }

            item['storageLocation'] = [existingstorageDetails, ...storageLocationData]
          }
          else {
            item['storageLocation'] = storageLocationData
          }
        });
        //!This Function bind the existing Storage Location in SAP Array();


        //!Add Data in Table
        this.dataSource = componentDatawithStorageLocation;
        //!Add Data in Table
        
        
        //!Calculate the Power 
        let powerComponent = bookingDetails?.['powerComponent'];
        let powerQuantity = powerComponent?.reduce((acc, curr, index) => {
          return acc + (curr?.quantity ?? 0)
        }, 0)

        const finalPower = powerQuantity;

        let getIndex = this.dataSource?.findIndex(element => element.material == 'POWER-CPP');
        if(getIndex!=-1){
          this.dataSource[getIndex]['quantity'] = powerQuantity;
          this.dataSource[getIndex]['finalQuantity'] = finalPower;
        }else{
          this.dataSource[0]['quantity'] = powerQuantity;
          this.dataSource[0]['finalQuantity'] = finalPower;
        }

        //!Calculate the Power  END
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((componentConsuptionDryLimeStone: any) => {
        this.dataSource[0]['quantity'] = componentConsuptionDryLimeStone;
        const final = componentConsuptionDryLimeStone * (1 - (this.dataSource[0]['moisture'] / 100))
        this.dataSource[0]['finalQuantity'] = final;
        this.communicationService.sendProductionQuantity(final);
      });
  }

  returnDataToBooking(){
    return this.dataSource;
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

}
