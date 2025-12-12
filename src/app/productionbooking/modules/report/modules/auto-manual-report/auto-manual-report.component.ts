import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import * as moment from 'moment';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from 'src/app/productionbooking/modules/plants/service/plant-api.service';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-auto-manual-report',
  templateUrl: './auto-manual-report.component.html',
  styleUrl: './auto-manual-report.component.scss'
})
export class AutoManualReportComponent{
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
  filterDayList: any;
  currentMonthDays: number[] = [];
  formattedDay:string;

  dates: string[]=[];

selectedFilterDay: any;

       constructor(
            private plantAPI: PlantApiService, 
            private dialog: DialogService,
            private datePipe: DatePipe,
            private httpService: HttpServiceService,
            private globalService : GlobalSharedService
          ) {
            this.isActive = "DAILY_REPORT"
            this.generateDaysForMonth(); 
          }

          generateDaysForMonth(){
          let dateN = new Date();
          let date = new Date(dateN.getFullYear(), dateN.getMonth(), 1);
          const year = date.getFullYear();
          const month = date.getMonth(); // 0-indexed month
          

    // Get the number of days in the specified month
        let daysInMonth = [];
        let newDates = new Date(year, month - 1, 0).getDate();
        // daysInMonth.push(newDates);
        console.log("newDates", newDates);

        for (let index = 0; index < newDates; index++) {
          // const element = array[index];

          let formatted = this.datePipe.transform(date, 'dd/MM/yyyy')!;
          this.dates.push(formatted);

          date.setDate(date.getDate() + 1);
          
        }
        

       // if (daysInMonth) {
      //  daysInMonth.forEach(element => {
      //   let formatted = this.datePipe.transform(date, 'dd/MM/yyyy')!;
      //     this.dates.push(formatted);

      //     date.setDate(date.getDate() + 1);
      //     // console.log('formatted',formatted, this.dates);
      //  });
          // let formatted = this.datePipe.transform(date, 'dd/MM/yyyy')!;
          // this.dates.push(formatted);

          // date.setDate(date.getDate() + 1);
          // console.log('formatted',formatted, this.dates);
    
  //}//
  
    // Create an array from 1 to daysInMonth
    // this.currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    // console.log('AN ::  this.currentMonthDays',  this.currentMonthDays);
    
    // this.formattedDay = this.datePipe.transform(this.currentMonthDays,'short');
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
        this.EnableButton=true
    }  


    getDataForReport() {
       let payload = {
                  postingDate:moment(this.fromDate).format('YYYY-MM-DD'),
                  plantCode:this.selectedPlant,
                  plantId:this.plantId,
              };
              this.reportDate= moment(this.fromDate).format('YYYY-MM-DD'),
              this.httpService.getCallByParams(APIConstant.autoManualReport, payload).subscribe(res=>{
                let result = res['result'];
                if (result?.data?.length == 0) {
                  this.dialog.warningDialog(result?.message);
                }else{
                  
                  this.dailyReport = result['dailyReport'];
                  this.monthlyReport = result['monthlyReport'];
                  this.yearlyReport = result['yearlyReport'];

                  for(let i=0;i<=this.yearlyReport.length;i++){
                    if(this.yearlyReport[i]){
                      const user = this.dailyReport.find(user => (user.section_id === this.yearlyReport[i].section_id) && (user.work_center === this.yearlyReport[i].work_center) && (user.booking_material_name === this.yearlyReport[i].booking_material_name)&& (user.component === this.yearlyReport[i].component))
                      if(user){
                        this.yearlyReport[i].daily_Manual_Adj = user?.Manual_Adj;
                         this.yearlyReport[i].daily_DCS_qty = user?.DCS_qty;
                         this.yearlyReport[i].daily_Manual_elog = user?.Manual_elog;
                         this.yearlyReport[i].daily_Manual_Contri_Percent = user?.Manual_Contri_Percent;
                         this.yearlyReport[i].daily_component = user?.component;
                         this.yearlyReport[i].daily_booking_material_name = user?.booking_material_name
                      }else{
                        this.yearlyReport[i].daily_Manual_Adj = 0;
                        this.yearlyReport[i].daily_DCS_qty = 0;
                        this.yearlyReport[i].daily_Manual_elog = 0;
                        this.yearlyReport[i].daily_Manual_Contri_Percent = 0;
                        this.yearlyReport[i].daily_component =  user?.component ? user?.component : '-';
                        this.yearlyReport[i].daily_booking_material_name =  user?.booking_material_name ? user?.booking_material_name : '-';
                      }
                         
                    }
                  }
                  console.log(this.yearlyReport);
                  for(let i=0;i<=this.yearlyReport.length;i++){
                    if(this.yearlyReport[i]){
                      const user = this.monthlyReport.find(user => (user.section_id === this.yearlyReport[i].section_id) && (user.work_center === this.yearlyReport[i].work_center) && (user.booking_material_name === this.yearlyReport[i].booking_material_name) && (user.component === this.yearlyReport[i].component))
                        if(user){
                          this.yearlyReport[i].monthly_Manual_Adj = user?.Manual_Adj;
                          this.yearlyReport[i].monthly_DCS_qty = user?.DCS_qty;
                          this.yearlyReport[i].monthly_Manual_elog = user?.Manual_elog;
                          this.yearlyReport[i].monthly_Manual_Contri_Percent = user?.Manual_Contri_Percent;
                          this.yearlyReport[i].monthly_component = user?.component;
                          this.yearlyReport[i].monthly_booking_material_name = user?.booking_material_name;
                        }else{
                          this.yearlyReport[i].monthly_Manual_Adj = 0;
                          this.yearlyReport[i].monthly_DCS_qty = 0;
                          this.yearlyReport[i].monthly_Manual_elog =0;
                          this.yearlyReport[i].monthly_Manual_Contri_Percent = 0;
                          this.yearlyReport[i].monthly_component = user?.component ? user?.component : '-';
                          this.yearlyReport[i].monthly_booking_material_name =  user?.booking_material_name ? user?.booking_material_name : '-';
                        }
                        
                    }
                  }
                  console.log(this.yearlyReport);

                }
              })
    };
   downloadReport() {
        this.fileName = 'Auto_Manual_Report'+moment(this.fromDate).format('YYYY-MM-DD')+'_'+this.selectedPlant+'.xlsx'
        let element = document.getElementById('table-data');
      const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element);
   
      /* generate workbook and add the worksheet */
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
   
      /* save to file */  
      XLSX.writeFile(wb, this.fileName);
   
      }
}
