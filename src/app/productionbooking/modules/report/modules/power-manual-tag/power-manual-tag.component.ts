import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import * as moment from 'moment';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from 'src/app/productionbooking/modules/plants/service/plant-api.service';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';

@Component({
  selector: 'app-power-manual-tag',
  templateUrl: './power-manual-tag.component.html',
  styleUrl: './power-manual-tag.component.scss'
})
export class PowerManualTagComponent {
  fileName= '';
        defaultFromDate = moment().subtract(1, 'days').format();
        fromDate = new Date(this.defaultFromDate);
        selectedPlant: any;
        plantList: any;
        isActive: any;
        plantName: any;
    EnableButton: boolean=false;
    maxDate: any;
    plantId: any;
    dailyReport:any[];
    yearlyReport: any;
    monthlyReport: any;
    reportDate: string;
  displayName: any;
  
         constructor(
              private plantAPI: PlantApiService, 
              private dialog: DialogService,
           
              private httpService: HttpServiceService,
              private globalService : GlobalSharedService
            ) {
              this.isActive = "DAILY_REPORT"
            }
  
      ngOnInit() {
              this.getMaster();
      
          }
          getMaster() {
              //throw new Error('Method not implemented.');
              this.plantAPI.getAllPlantByParams({ allAssigned:1, userId:this.globalService.getLoggedInUser()?.user_id}).subscribe({
                  next: (res) => {
                      let resultData = res['result']['rows'];
                      this.plantList = resultData;
                      
                  },
                  error: (error) => {
                      console.log(GlobalConstants.apiError, error);
                  },
              });
          }
          loadHeaderText() {
  
            console.log(this.fromDate,"value fro date");
       
          }
      getResource() {
          console.log("from selected plant",this.selectedPlant);
         
            //throw new Error('Method not implemented.');
          const data = this.plantList.find(user => user.plant_code === this.selectedPlant)
          this.plantName= data.plant_name;
          this.plantId = data.plant_id;
          this.displayName  = data.display_name;
          this.EnableButton=true
      }  
  
  
      getDataForReport() {
         let payload = {
                    postingDate:moment(this.fromDate).format('YYYY-MM-DD'),
                    displayName : this.displayName
                };
                this.reportDate= moment(this.fromDate).format('YYYY-MM-DD'),
                this.httpService.getCallByParams(APIConstant.powerManualTagReport, payload).subscribe(res=>{
                  let result = res['result'];
                  if (result?.data?.length == 0) {
                    this.dialog.warningDialog(result?.message);
                  }else{
                    
                    this.dailyReport = result['dailyReport'];
                    // this.monthlyReport = result['monthlyReport'];
                    // this.yearlyReport = result['yearlyReport'];
  
  
                  }
                })
      };
     downloadReport() {
          this.fileName = 'Power_Manual_Tag_Report'+moment(this.fromDate).format('YYYY-MM-DD')+'_'+this.selectedPlant+'.xlsx'
          let element = document.getElementById('table-data');
        const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element);
     
        /* generate workbook and add the worksheet */
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
     
        /* save to file */  
        XLSX.writeFile(wb, this.fileName);
     
        }
}
