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
interface ReportRow {

  section_name: string;

  work_center: string;

  booking_material_name: string;

  component: string;

  DCS_qty: number;

  Manual_elog: number;

  prod_qty: number;

  Manual_Contri_Percent: number;

}
 
interface SectionWiseData {

  component: string[];

  dateMap: {

    [date: string]: ReportRow[];

  };

}

interface FlatRow extends ReportRow {
  dateKey: string;
}

interface DisplayRow {
  section: string;
  work_center: string;
  booking_material_name: string;
  component: string;
  values: {
    [date: string]: ReportRow[];
  };
}
 
// interface PivotRow {

//   section: string;

//   work_center: string;

//   booking_material_name: string;

//   component: string;

//   values: {

//     [date: string]: ReportRow;

//   };

// }

interface PivotRow {
  section: string;
  work_center: string;
  booking_material_name: string;
  component: string;
  values: {
    [date: string]: ReportRow[];
  };
}

 

@Component({
  selector: 'app-auto-manual-report',
  templateUrl: './auto-manual-report.component.html',
  styleUrl: './auto-manual-report.component.scss'
})
export class AutoManualReportComponent{
  fileName= '';
      defaultFromDate = moment().subtract(1, 'days').format();
      fromDate = new Date(this.defaultFromDate);

      dateN = new Date();
      date = new Date(this.dateN.getFullYear(), this.dateN.getMonth(), 1);
      //fromMonth = this.date.getMonth();
      fromMonth!:Date;
      datesInMonth: Date[] = [];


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
  isLoading = true;

selectedFilterDay: any;
  finalReport: any[];
  grouped = {}
  tableRows: unknown[];
  arrayOfObject: any;
  sectionWiseData: Record<string, SectionWiseData>;
  sections: string[];
  formattedDates: string[];
  pivotRows: PivotRow[];
  displayRows: DisplayRow[];
  flatRows: any[];
  filteredRows: any[];
  monthlyReportt: any;
  monthlyReportPosting_date: any;
  flattenedRows: any[];

       constructor(
            private plantAPI: PlantApiService, 
            private dialog: DialogService,
            private datePipe: DatePipe,
            private httpService: HttpServiceService,
            private globalService : GlobalSharedService
          ) {
            this.isActive = "DAILY_REPORT"
            //this.generateDaysForMonth(); 
          }

          generateDaysForMonth(){
          
          const year = this.fromMonth.getFullYear();
          const month = this.fromMonth.getMonth(); // 0-indexed month

          const daysInMonth = new Date(year, month + 1, 0).getDate();

          this.datesInMonth = [];

          for (let day = 1; day <= daysInMonth; day++) {
            this.datesInMonth.push(new Date(year, month, day));

          // let formatted = this.datePipe.transform(date, 'dd/MM/yyyy')!;
          // this.dates.push(formatted);

          // date.setDate(date.getDate() + 1);
          
        }
        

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
          //this.generateDaysForMonth();
     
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
                  monthNumber:moment(this.fromMonth).format('MM'),
                  plantCode:this.selectedPlant,
                  plantId:this.plantId,
                  reportYear: this.fromMonth.getFullYear()
              };
              this.reportDate= moment(this.fromDate).format('YYYY-MM-DD'),
              this.httpService.getCallByParams(APIConstant.autoManualReport, payload).subscribe(res=>{
                let result = res['result'];
                if (result?.data?.length == 0) {
                  this.dialog.warningDialog(result?.message);
                }else{
                  this.monthlyReport = result['monthlyReport'];
                  this.monthlyReport.forEach(item => {
                      item.posting_date = new Date(item.posting_date)
                        .toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" });
                  });
                 
          
                  this.monthlyReport =  this.monthlyReport.reduce((acc,curr)=>{
                    const dataKey = curr.booking_material_name;
                    if(!acc[dataKey]){
                      acc[dataKey]= [curr]
                    }else{
                      acc[dataKey].push(curr);
                    }
                      return acc;
                  },{});

                   console.log('te in dd/mm/yyyy',this.monthlyReport);

                  //let finalReport = this.buildSectionWiseData(this.monthlyReport);
                  this.formattedDates = this.datesInMonth.map(d => this.formatDateKey(d));
                  this.sectionWiseData = this.buildSectionWiseData(this.monthlyReport);
                  this.flattenSectionWiseData();
                // this.pivotRows = this.buildPivotData(this.sectionWiseData);
                // this.displayRows = this.buildDisplayRows(this.pivotRows);
                  // this.flatRows = Object.values(this.sectionWiseData).flat().map((r:any) => ({...r,dateKey: this.formatDateKey(r.posting_date)}));
                  // this.flatRows.sort((a, b) =>
                  //     a.section_name.localeCompare(b.section_name) ||
                  //     a.work_center.localeCompare(b.work_center) ||
                  //     a.component.localeCompare(b.component) ||
                  //     a.dateKey.localeCompare(b.dateKey)
                  // );
 
                  // this.filteredRows = this.flatRows;
                  // this.formattedDates = this.datesInMonth.map(d => this.formatDateKey(d));




               
                  //this.finalReport = Object.values(this.monthlyReport);
                  
                  console.log('formated date',this.formattedDates);
                  console.log('sectionwise',this.sectionWiseData);
                  console.log('display',this.displayRows);
                  console.log('pivotrows',this.pivotRows);
                  console.log('flatrows',this.flatRows);
                  console.log('filterows',this.filteredRows);
                  // console.log('this.monthlyReport[0]["section_name"]', this.monthlyReport['01/11/2025'][0]['section_name']);
                  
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


      flattenSectionWiseData() {
  const rowsMap = new Map<string, any>();
  const dateSet = new Set<string>();

  Object.values(this.sectionWiseData).forEach((section: any) => {
    Object.values(section.dateMap).forEach((records: any[]) => {

      records.forEach(record => {
        dateSet.add(record.posting_date);

        const rowKey = `
          ${record.section_name}|
          ${record.work_center}|
          ${record.booking_material_name}|
          ${record.component}
        `;

        if (!rowsMap.has(rowKey)) {
          rowsMap.set(rowKey, {
            section_name: record.section_name,
            work_center: record.work_center,
            booking_material_name: record.booking_material_name,
            component: record.component,
            valuesByDate: {}
          });
        }

        rowsMap.get(rowKey).valuesByDate[record.posting_date] = {
          DCS_qty: record.DCS_qty || 0,
          Manual_elog: record.Manual_elog || 0,
          prod_qty: record.prod_qty || 0,
          Manual_Contri_Percent: record.Manual_Contri_Percent || 0
        };
      });

    });
  });

  this.flattenedRows = Array.from(rowsMap.values());
  this.formattedDates = Array.from(dateSet).sort();
}




    buildSectionWiseData(monthlyReport: any): Record<string, SectionWiseData> {
      const result: Record<string, SectionWiseData> = {};
      Object.entries(monthlyReport).forEach(([date, rows]: any) => {
        rows.forEach((row: any) => {
        const section = row.section_name;
        const workcenter = row.work_center;
        if (!result[section]) {
          result[section] = {
          component: [],
          dateMap: {}
        };
      }
      // collect unique components
      if (!result[section].component.includes(row.component) ) {
        result[section].component.push(row.component);
      }
      // map rows per date
      if (!result[section].dateMap[date] ) {
        result[section].dateMap[date] = [];
        //result[workcenter].dateMap[date] = [];
      }
      result[section].dateMap[date].push(row);
      //result[workcenter].dateMap[date].push(row);

    });

  });
 
  return result;

}
// getValue(section: string, component: string, date: string, field: string) {
//   console.log(this.sectionWiseData[section]);
//   let formattedDate = this.sectionWiseData[section].dateMap[date];
//   let result = this.formatDateKey(formattedDate);
//   return this.sectionWiseData[section]?.dateMap[date]
//     ?.find(r => r.component === component)?.[field] ?? 0;
// }

// buildPivotData(sectionWiseData: any): PivotRow[] {

//   const rows: PivotRow[] = [];
 
//   Object.entries(sectionWiseData).forEach(([section, secData]: any) => {

//     const componentMap: any = {};
 
//     Object.entries(secData.dateMap).forEach(([date, records]: any) => {

//       records.forEach((r: any) => {

//         if (!componentMap[r.component]) {

//           componentMap[r.component] = {

//             section,

//             work_center: r.work_center,

//             booking_material_name: r.booking_material_name,

//             component: r.component,

//             values: {}

//           };

//         }
 
//         componentMap[r.component].values[date] = r;

//       });

//     });
 
//     rows.push(...Object.values(componentMap));

//   });
 
//   return rows;

// }


// buildPivotData(sectionWiseData: Record<string, SectionWiseData>): PivotRow[] {
//   const rows: PivotRow[] = [];
//   Object.entries(sectionWiseData).forEach(([section, secData]: [string, SectionWiseData]) => {
//       const componentMap: Record<string, PivotRow> = {};
//       Object.entries(secData.dateMap).forEach(([date, records]: [string, ReportRow[]]) => {
//           records.forEach((r: ReportRow) => {
//             if (!componentMap[r.component]) {
//               componentMap[r.component] = {section,work_center: r.work_center,booking_material_name: r.booking_material_name,component: r.component,
//                 values: {}
//               };
//             }
//             componentMap[r.component].values[date] = r;
//           });

//         }

//       );
 
//       rows.push(...Object.values(componentMap));

//     }

//   );
 
//   return rows;

// }


buildPivotData(sectionWiseData: Record<string, SectionWiseData>): PivotRow[] {
 
  const rows: PivotRow[] = [];
 
  Object.entries(sectionWiseData).forEach(

    ([section, secData]: [string, SectionWiseData]) => {  
 
      const componentMap: Record<string, PivotRow> = {};
 
      Object.entries(secData.dateMap).forEach(

        ([date, records]: [string, ReportRow[]]) => {
 
          records.forEach((r: ReportRow) => {

            if (!componentMap[r.component]) {

              componentMap[r.component] = {

                section,

                work_center: r.work_center,

                booking_material_name: r.booking_material_name,

                component: r.component,

                values: {}

              };

            }
 
            if (!componentMap[r.component].values[date]) {

              componentMap[r.component].values[date] = [];

            }
 
            

            componentMap[r.component].values[date].push(r);

          });

        }

      );
 
      rows.push(...Object.values(componentMap));

    }

  );
 
  return rows;

}

buildDisplayRows(pivotRows: PivotRow[]): DisplayRow[] {
  const rows: DisplayRow[] = [];
 
  pivotRows.forEach(p => {
    rows.push({
      section: p.section,
      work_center: p.work_center,
      booking_material_name: p.booking_material_name,
      component: p.component,
      values: p.values
    });
  });
 
  return rows;
}

 
 

 



formatDateKey(date: Date | string): string {
  if (typeof date === 'string') {
    return date; // already formatted
  }
  const d = new Date(date);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
} 
}
