import { Component } from '@angular/core';
import * as moment from 'moment';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from 'src/app/productionbooking/modules/plants/service/plant-api.service';
import { CommunicationService } from '../../service/communication.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import * as XLSX from 'xlsx';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
    selector: 'app-excel-report',
    templateUrl: './excel-report.component.html',
    styleUrl: './excel-report.component.scss',
})
export class ExcelReportComponent {


    // fromDate: any;
    toDate: any;
    maxDate: any;
    plantList: any;
    selectedPlant: any;
    isActive: any;
    dailyReport:any[];
  monthlyReport: any;
  response: any[];
  yearlyReport: any;
  fileName= '';
  dailyConsumptionReport: any;
  monthlyConsumptionReport: any;
  yearlyConsumptionReport: any;
  plantName: any;
  EnableButton: boolean=false;
  reportDate: any;
  

    constructor(
      private plantAPI: PlantApiService, 
      private dialog: DialogService,
      private communicationService: CommunicationService,
      private httpService: HttpServiceService,
      private globalService : GlobalSharedService
    ) {
      this.isActive = "DAILY_REPORT"
    }

    defaultFromDate = moment().subtract(1, 'days').format();
    fromDate = new Date(this.defaultFromDate);
   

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

    isSelected($event: any) {
        //throw new Error('Method not implemented.');
    }

    getResource() {
      console.log("from selected plant",this.selectedPlant);
     
        //throw new Error('Method not implemented.');
        const data = this.plantList.find(user => user.plant_code === this.selectedPlant)
        this.plantName= data.plant_name
        this.EnableButton=true
    }

    getMaterial() {
        //throw new Error('Method not implemented.');
    }

    getDataForReport() {
        let payload = {
            postingDate:moment(this.fromDate).format('YYYY-MM-DD'),
            plantCode:this.selectedPlant
        };
        this.reportDate= moment(this.fromDate).format('YYYY-MM-DD'),
 
        this.httpService.getCallByParams(APIConstant.downloadDailyReport, payload).subscribe(res=>{
          let result = res['result'];
          if (result?.data?.length == 0) {
            this.dialog.warningDialog(result?.message);
          }else{
            
            this.dailyReport = result['dailyReport'];
            this.monthlyReport = result['monthlyReport'];
            this.yearlyReport = result['yearlyReport'];
        
            //console.log(this.monthlyReport,"monthy data report");
            //console.log(this.yearlyReport,"yearly data report");

            for(let i=0;i<=this.dailyReport.length;i++){
              if(this.dailyReport[i]){
                const user = this.monthlyReport.find(user => user.material_code === this.dailyReport[i].material_code && user.work_center === this.dailyReport[i].work_center)
                   this.dailyReport[i].monthly_running_hrs = user.running_hours;
                   this.dailyReport[i].monthly_prod_qty = user.prod_qty;
                   this.dailyReport[i].monthly_tph = user.tph;
                   this.dailyReport[i].monthly_kwh = user.kwh;
              }
            }

            for(let i=0;i<=this.dailyReport.length;i++){
              if(this.dailyReport[i]){
                const user = this.yearlyReport.find(user => user.material_code === this.dailyReport[i].material_code && user.work_center === this.dailyReport[i].work_center)
                   this.dailyReport[i].yearly_running_hrs = user.running_hours;
                   this.dailyReport[i].yearly_prod_qty = user.prod_qty;
                   this.dailyReport[i].yearly_tph = user.tph;
                   this.dailyReport[i].yearly_kwh = user.kwh;
              }
            }
           
            console.log(this.dailyReport,"daily data report");

          }
        })


        this.httpService.getCallByParams(APIConstant.downloadConsumptionReport,payload).subscribe(res=>{
          let result = res['result'];
          if (result?.data?.length == 0) {
            this.dialog.warningDialog(result?.message);
          }else{
            this.dailyConsumptionReport = result['dailyReport'];
            this.monthlyConsumptionReport = result['monthlyReport'];
            this.yearlyConsumptionReport = result['yearlyReport'];

            for(let i=0;i<=this.dailyConsumptionReport.length;i++){
              if(this.dailyConsumptionReport[i]){
                const user = this.monthlyConsumptionReport.find(user => (user.material_code === this.dailyConsumptionReport[i].material_code)&&(user.section_name === this.dailyConsumptionReport[i].section_name) &&(user.work_center === this.dailyConsumptionReport[i].work_center) && (user.component === this.dailyConsumptionReport[i].component))
                   this.dailyConsumptionReport[i].monthly_mtons = user.mtons;
                   this.dailyConsumptionReport[i].monthly_pecentage = user.pecentage;
                    
              }
            }
            //console.log(this.dailyConsumptionReport,"daily consumption report");
          }

          for(let i=0;i<=this.dailyConsumptionReport.length;i++){
            if(this.dailyConsumptionReport[i]){
              const user = this.yearlyConsumptionReport.find(user => (user.material_code === this.dailyConsumptionReport[i].material_code)&&(user.section_name === this.dailyConsumptionReport[i].section_name) &&(user.work_center === this.dailyConsumptionReport[i].work_center) && (user.component === this.dailyConsumptionReport[i].component))
                 this.dailyConsumptionReport[i].yearly_mtons = user.mtons;
                 this.dailyConsumptionReport[i].yearly_pecentage = user.pecentage;
                  
            }
          }
          console.log(this.dailyConsumptionReport,"daily consumption report");
          
        })
    }
    registartionForm: any;

    loadHeaderText() {

      console.log(this.fromDate,"value fro date");
 
    }


    downloadReport() {
      this.fileName = 'Production_Consumption_'+moment(this.fromDate).format('YYYY-MM-DD')+'_'+this.selectedPlant+'.xlsx'
      let element = document.getElementById('table-data');
    const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element);
 
    /* generate workbook and add the worksheet */
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
 
    /* save to file */  
    XLSX.writeFile(wb, this.fileName);
 
    }
}
