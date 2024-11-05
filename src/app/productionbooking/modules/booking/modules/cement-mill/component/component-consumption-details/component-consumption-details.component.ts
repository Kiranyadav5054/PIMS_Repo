import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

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

        const componentDatawithStorageLocation = bookingDetails['componentDetails'];
        const storageLocationData = bookingDetails?.['sap_storage_location']?.['mstock'];

        //!This Function bind the existing Storage Location in SAP Array();
        componentDatawithStorageLocation.map(item => {

          let component_storage_location = item['component_storage_location']?.['mstock'];
          if (item?.storageLocation) {
            const existingstorageDetails = {
              "charg": "",
              "clabs": "",
              "lgort": item.storageLocation
            }


            item['storageLocation'] = [existingstorageDetails, ...component_storage_location];
            item['selectedStorage'] = existingstorageDetails;
            item['batch'] = existingstorageDetails?.charg;
          }
          else {
            item['storageLocation'] = [...component_storage_location];
            item['selectedStorage'] = component_storage_location?.[0];
            item['batch'] = component_storage_location?.[0]?.charg;
          }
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
      .subscribe((feederData: any) => {

        console.log("Feeder Data", feederData);
        const feeder = feederData;
        //! Add all the Material Quantity and Final quanity reveived from the Elog Component

        this.dataSource.map(componentData => {
          const material = componentData['material']
          const feederValue = feederData[componentData?.material];
          const moisture = componentData['moisture']

          if (material == 'CLINKER') {
            this.calculationClinker(feederData);
          }

          if (feederValue) {
            componentData['quantity'] = feederValue;
            componentData['finalQuantity'] = feederValue * (1 - (moisture / 100));
          }

          // For Mega Mix Calculation
          if (material == 'DRYBLUEMETAL' || material == 'DRYGRANITEDUST') {
            const mixCal = feederData['MEGAMIX'] / 2;
            componentData['quantity'] = mixCal
            componentData['finalQuantity'] = mixCal * (1 - (moisture / 100))
          }

          
        });

        const prodcutionFormula = "productionMap['CRUSHEDLIMESTONE'] ? productionMap['CRUSHEDLIMESTONE'] :0 + productionMap['DRYFIRECLAY']?productionMap['DRYFIRECLAY'] :0 + productionMap['DRYSLAG']?productionMap['DRYSLAG']:0 + productionMap['DRYBLUEMETAL']?productionMap['DRYBLUEMETAL']:0 + productionMap['DRYWETFLYASH']?productionMap['DRYWETFLYASH']:0 + productionMap['DRYLIMESLUGE']?productionMap['DRYLIMESLUGE']:0 + productionMap['DRYGRANITEDUST']?productionMap['DRYGRANITEDUST']:0";

        const productionMap = this.dataSource.reduce((acc, material) => {
          acc[material.material] = material.finalQuantity;
          return acc;
        }, {});

        console.log("productionCalculation", productionMap);
        const evaluateFormula = prodcutionFormula.replace(/\b[a-z]\b/g, match => productionMap[match] || 0);

        console.log("evaluateFormula", evaluateFormula);

        console.log("EVAL", eval(evaluateFormula));


        const finaProductionQuantity = eval(evaluateFormula);


        console.log("finaProductionQuantity", finaProductionQuantity);

        this.communicationService.sendProductionQuantity(finaProductionQuantity);


      });
  }

  calculationClinker(feederData) {

    if (this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && this.isMaterialCodeAvailable('RAWMEAL')) {

    }
    else if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE') && !this.isMaterialCodeAvailable('RAWMEAL')) {
      const qty = feederData?.CLINKER ?? 0 + feederData?.CRUSHEDLIMESTONE ?? 0 + feederData?.MEGAMIX ?? 0 + feederData?.RAWMEAL ?? 0;
      this.updateQuantity('CLINKER', qty);
    }
    else {
      if (!this.isMaterialCodeAvailable('CRUSHEDLIMESTONE')) {
        const qty = feederData?.CLINKER ?? 0 + feederData?.CRUSHEDLIMESTONE ?? 0 + feederData?.MEGAMIX ?? 0;
        this.updateQuantity('CLINKER', qty);
      }

      if (!this.isMaterialCodeAvailable('RAWMEAL')) {
        const qty = feederData?.CLINKER ?? 0 + feederData?.CRUSHEDLIMESTONE ?? 0 + feederData?.MEGAMIX ?? 0 + feederData?.RAWMEAL ?? 0;
        this.updateQuantity('CLINKER', qty);
      }
    }


  }

  isMaterialCodeAvailable(value) {
    return this.dataSource?.some(item => item.materialCode === value);
  }

  updateQuantity(materialCode, newQty) {
    this.dataSource.forEach(item => {
      if (item.materialCode === materialCode) {
        item.qty = newQty;
      }
    });
  }

  selectStorage(index, data) {
    this.dataSource[index]['batch'] = data?.charg;
  }

  returnDataToBooking() {
    return this.dataSource;
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
