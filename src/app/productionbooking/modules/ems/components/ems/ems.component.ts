import { Component } from '@angular/core';
import { TabMenuModule } from 'primeng/tabmenu';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import * as moment from 'moment';
import { CommunicationService } from '../../service/communication.service';

@Component({
  selector: 'app-ems',
  templateUrl: './ems.component.html',
  styleUrl: './ems.component.scss'
})
export class EmsComponent {


maxDate: any;
  
  plantList: any;
  
  sectionList: any;
  selectedPlant: any;
  data: unknown;
 
  sectionType: any='Cement';
  isActive: any;
  defaultBookingDateMoment = moment().subtract(1, 'days').format();
    defaultDocumentDateMoment = moment().format();
  
  defaultBookingDate = new Date(this.defaultBookingDateMoment);
  defaultDocumentDate = new Date(this.defaultDocumentDateMoment);

constructor(
  private plantAPI: PlantApiService,
  private sectionAPI: SectionApiService,
  private communicationService: CommunicationService
){
  this.isActive='Cement';
}

ngOnInit(){
  this.getMaster();
}

getMaster(){
  this.plantAPI.getAllPlant().subscribe({
    next: (res) => {
      let resultData = res['result']['rows'];
      this.plantList = resultData;
    },
    error: (error) => {
      console.log(GlobalConstants.apiError, error);
    }
  })


  this.sectionAPI.getAllSectionMaster().subscribe({
    next: (res) => {
      let resultData = res['result']['rows'];
      this.sectionList = resultData;
    },
    error: (error) => {
      console.log(GlobalConstants.apiError, error);
    }
  })
}
loadHeaderText() {
// throw new Error('Method not implemented.');
}
registartionForm: any;

getBookingDetails() {
// throw new Error('Method not implemented.');
}


getData() {
  console.log(this.registartionForm)
  let plant=this.plantList.find(item => item.plant_code == this.selectedPlant)
  
  let payload = {
    plantCode:this.selectedPlant,
    postingDate:moment(this.defaultBookingDate).format('YYYY-MM-DD'),
    displayName:plant.display_name

  }
  this.communicationService.getAllEMSData(payload).subscribe((res:any)=>{
    res.plantCode=this.selectedPlant,
    res.postingDate= moment(this.defaultBookingDate).format('YYYY-MM-DD'),
    res.type= this.sectionType
    this.data = res;
    this.communicationService.sendbookingDetails( this.data);
   
  })
  
  }

  getCementData() {
    console.log(this.registartionForm)
    let payload = {
      plantCode:this.selectedPlant,
      postingDate:moment(this.defaultBookingDate).format('YYYY-MM-DD'),
  
    }
    this.communicationService.getCementEMSData(payload).subscribe((res:any)=>{
      res.plantCode=this.selectedPlant,
      res.postingDate= moment(this.defaultBookingDate).format('YYYY-MM-DD'),
      res.type= this.sectionType
      this.data = res;
      this.communicationService.sendbookingDetails( this.data);
     
    })
    
    }

  isSelected(event: any) {
    this.sectionType=event;
    if(event=='Cement'){
      this.getCementData();
    }else{
      this.getData();
    }
  }

  refresh(){
    this.getData();
    // if(this.isActive=='Cement'){
    //   this.getCementData();
    // }else{
    //   this.getData();
    // }
   

  }
}
