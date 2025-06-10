import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { CommunicationService } from '../../service/communication.service';
import { MaterialConstant } from '../../../../service/label.constant';

@Component({
  selector: 'app-coal-specific-heat',
  templateUrl: './coal-specific-heat.component.html',
  styleUrl: './coal-specific-heat.component.scss'
})
export class CoalSpecificHeatComponent implements OnInit, OnDestroy {


  filterColumn: any;

  displayedColumns = [
    { label: 'Material', def: 'materialCode' },
    { label: 'Final Qty', def: 'finalQuanity' },
    { label: 'NCV', def: 'coalNCV' },
    { label: 'SHC', def: 'shc' },
  ];

  dataSource: any;
  coalData = Array();
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  private destroy$ = new Subject<void>();

  powerData: any;

  material_constant_db:any;
  constructor(private communicationService: CommunicationService) {

  }


  ngOnInit(): void {

    this.communicationService.coalSpecificHeatFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(async (data: any) => {
        this.coalData = [];
        let elogData = data?.['coalSpecificHeat'];

        let productionQty = data?.['productionQty'];

        this.material_constant_db = data?.['material_formula_constant'];

        console.log("Specific Heat", elogData);

        console.log("Coal Heat" , data);
        

        elogData.map(item => {
          if (item['materialCode'] == this.material_constant_db[MaterialConstant.FINECOAL]) {
            this.coalData.push({
              materialCode: item['resourceName'],
              finalQuanity: item['finalQuanity'],
              coalNCV: item['coalNCV'],
              shc: Number(((item['finalQuanity'] * item['coalNCV']) / productionQty).toFixed(3))
            })
          }
        });

        this.dataSource = this.coalData;

        let summation = await this.materialSum();
        let summationfinalQty = await this.materialSumfinalQuanity();

        if (this.coalData.length > 0) {
          this.coalData.push({
            materialCode: "Total-Coal-SHC",
            finalQuanity: summationfinalQty.toFixed(3),
            coalNCV: ((summation * productionQty)/summationfinalQty).toFixed(3),
            shc: summation
          });

          // this.dataSource.push({
          //   materialCode: "Average-NCV",
          //   finalQuanity: '-',
          //   coalNCV: ((summation * productionQty)/summationfinalQty).toFixed(3),
          //   shc: '-'
          // })          
        }

        await this.communicationService.sendTotalCoalSpecificHeat(summation);


      })
  }

  materialSum() {

    let quantity = this.coalData.reduce((acc, curr, index) => {
      return acc + (curr?.shc ?? 0)
    }, 0)

    return quantity;
  }

  materialSumfinalQuanity() {

    let quantity = this.dataSource.reduce((acc, curr, index) => {
      return acc + (Number(curr?.finalQuanity) ?? 0)
    }, 0)

    return quantity;
  }
  

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
