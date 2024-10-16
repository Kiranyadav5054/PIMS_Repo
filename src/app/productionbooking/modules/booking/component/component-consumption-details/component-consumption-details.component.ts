import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-component-consumption-details',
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
    { label: 'Base UOM', def: 'baseUom' },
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

        let componentDatawithStorageLocation = bookingDetails['componentDetails'];
        let storageLocationData = bookingDetails['sap_storage_location']['mstock'];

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

        this.dataSource = componentDatawithStorageLocation;

        let powerComponent = bookingDetails['powerComponent'];

        let powerQuantity = powerComponent.reduce((acc, curr, index) => {
          return acc + (curr?.quantity ?? 0)
        }, 0)

        const finalPower = powerQuantity;

        this.dataSource[1]['quantity'] = powerQuantity;
        this.dataSource[1]['finalQuantity'] = finalPower;

        //Initial
      });

    this.communicationService.sendToComponentTableFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe((componentConsuptionDryLimeStone: any) => {
        this.dataSource[0]['quantity'] = componentConsuptionDryLimeStone;
        const final = componentConsuptionDryLimeStone * (1 - (this.dataSource[0]['moisture'] / 100))
        this.dataSource[0]['finalQuantity'] = final;
        this.communicationService.sendProductionQuantity(final);
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

}
