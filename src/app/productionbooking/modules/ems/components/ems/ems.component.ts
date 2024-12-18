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

defaultBookingDate: any;
maxDate: any;
  
  plantList: any;
  
  sectionList: any;
plantId: any;
  data: unknown;


constructor(
  private plantAPI: PlantApiService,
  private sectionAPI: SectionApiService,
  private communicationService: CommunicationService
){
  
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
  let payload = {
    plantCode:this.plantId,
    postingDate:moment(this.registartionForm.bookingDate.value).format('YYYY-MM-DD')
  }
  this.communicationService.getAllEMSData(payload).subscribe((res:any)=>{
    this.data = res;
  })
  
  //throw new Error('Method not implemented.');
  }

}
