import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { MaterialConstant } from '../../../../service/label.constant';
import { CementApiService } from '../../service/cement.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import * as moment from 'moment';
import { PlantApiService } from 'src/app/productionbooking/modules/plants/service/plant-api.service';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { RoleApiService } from 'src/app/productionbooking/modules/roles/service/role-api.service';
import { ProjectHandlingService } from 'src/app/core/services/project/project-handling.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-advanced-booking-details',
  templateUrl: './app-advanced-booking-details.component.html',
  styleUrl: './app-advanced-booking-details.component.scss'
})
export class AdvancedBookingDetails implements OnInit {

  filterColumn: any;
  
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant', def: 'plant_code' },
    { label: 'Posting Date', def: 'posting_date' },
    { label: 'Material', def: 'material' },
    { label: 'Production Quantity', def: 'production_qty' },
    { label: 'Work Center', def: 'work_center' },
    { label: 'Booking Completed By', def: 'first_name' },
  ];

  dataSource: any
  loading = false;
  allPlants:any;
  selectedPlant:any;
  registartionFormAdvanced: FormGroup;
  advanceBookingDate:Date = new Date(); //= moment(new Date()).format('DD-MM-YY');
  defaultDocumentDateMoment = moment().format();
  maxDate = new Date();
  @ViewChild('filter') filter!: ElementRef;
  @Input() dataFromBooking : any

  constructor(
    private fb: FormBuilder,
    private cementService:CementApiService,
    private plantAPI:PlantApiService,
    public globalService: GlobalSharedService,
    public roleAPI: RoleApiService,
  ) {
  }


  ngOnInit() {
    this.initForm();
    this.executeMethods();
  }

  initForm() {
      this.advanceBookingDate.setDate(this.advanceBookingDate.getDate() - 1);
      this.registartionFormAdvanced = this.fb.group({
        advanceBookingDate: ['', [
          Validators.required,
        ]],
        plantId: ['', [
          Validators.required,
        ]],
      })
    }
    async executeMethods(){
      const resplant = await this.getAssignedPlantList();
      if(resplant){
        this.getData();
      }
    
    }
  
   async getAssignedPlantList() {
    this.plantAPI.getAllPlantByParams({ allAssigned: 1, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
        next: async(res) => {
            this.allPlants = Object.assign([], res['result']['rows']);
            console.log('all',this.allPlants)
            const selected = await this.allPlants.filter(item => item.is_selected == 1);
            // this.selectedPlant = selected?.length <= 0 ? this.allPlants?.[0]?.plant_id:selected?.[0]?.plant_id;
            this.selectedPlant = selected?.length <= 0 ? this.allPlants[0] : selected[0]?.plant_id;
            console.log(this.selectedPlant)
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
            return false;
          }
        })
        return true;
  }
  getData() {
    try {
      console.log('form value',this.registartionFormAdvanced.value,this.selectedPlant)
      let plantCode = 1302;
      if(this.selectedPlant.length>0){
        plantCode= this.selectedPlant?.plant_code;
      }
      let payload = {
        advanceBookingDate:moment(new Date(this.advanceBookingDate)).format('YYYY-MM-DD'),
        plantCode:plantCode,//this.registartionFormAdvanced.value.plantId.plant_id,
      }
      console.log(payload)
      this.cementService.getAdvancedBooking(payload).subscribe({
        next: (res) => {
          let resultData = res['result'];
          this.dataSource = resultData;
          this.dataSource.map(item=>{
            item.posting_date = moment(new Date(item.posting_date)).format('DD-MM-YYYY')
            item.first_name = item.first_name+' '+item.last_name;
          })
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
        }
      })
    }
    catch (err) {
      console.log(err)
    }
  }
  
  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  

}
