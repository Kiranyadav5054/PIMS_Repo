import { Component, ElementRef, OnInit, viewChild, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { Table } from 'primeng/table';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import * as XLSX from 'xlsx';


@Component({
  selector: 'app-tag-wise-report',
  templateUrl: './tag-wise-report.component.html',
  styleUrl: './tag-wise-report.component.scss'
})
export class TagWiseReportComponent implements OnInit {
  EnableButton: boolean=false;


  registartionForm: FormGroup;

  filterColumn: any;

  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plantCode' },
    { label: 'Tag Name', def: 'tageName' },
    { label: 'Tag Desc', def: 'description' },
    { label: 'Tag Value', def: 'tagValue' },
    { label: 'Key', def: 'ems_tag_formula_key' },
    { label: 'Date Time', def: 'date' },
  ];

  source = [{
    label: 'EMS'
  }, { label: 'PROD' }]

  dataSource: any;
  plantMasterList: any;

  defaultFromDateMoment = moment(new Date()).format();
  defaultToDateMoment = moment(new Date()).format();


  defaultFromDate = new Date(this.defaultFromDateMoment);
  defaultToDate = new Date(this.defaultToDateMoment);

  @ViewChild('filter') filter!: ElementRef;
  @ViewChild('tableId') dt1!:Table;
  
  
  fileName: string;
  fromDate = new Date(this.defaultFromDate);
  selectedPlant: string;
  dt: any;
  displayDialog: boolean = false;

  constructor(private fb: FormBuilder,
    private plantAPI: PlantApiService,
    public networkService: HttpServiceService,
    private dialog: DialogService,
    private globalService : GlobalSharedService) {

  }

  ngOnInit(): void {
    this.initForm();
    this.getPlant();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      fkPlantId: ['', [
        Validators.required
      ]],
      fromDate: ['', [
        Validators.required
      ]],
      toDate: ['', [
        Validators.required
      ]],
      source: ['', [
        Validators.required
      ]],
    });
  }

  get f() {
    return this.registartionForm.controls;
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  calculateDifference(todate,fromDate){
    const diffTime = Math.abs(todate - fromDate);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
  }

  getReport() {
    try {
      let fromDate:any;
      let toDate:any;
      let dateDiff:any;
      let fromDateTimestamp:any;
      let toDateTimestamp:any;
      let sevenDaysInMilliseconds:any;

      this.dataSource = [];
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        if(this.registartionForm.value.source?.label==="PROD") {
          fromDate = moment(this.registartionForm.value.fromDate).format('DD-MM-YYYY HH:mm:ss');
          toDate =moment(this.registartionForm.value.toDate).format('DD-MM-YYYY HH:mm:ss');

          fromDateTimestamp = new Date(moment(this.registartionForm.value.fromDate).format("YYYY-MM-DD HH:mm:ss"));
          toDateTimestamp = new Date(moment(this.registartionForm.value.toDate).format("YYYY-MM-DD HH:mm:ss"));
          dateDiff = this.calculateDifference(toDateTimestamp,fromDateTimestamp)
          console.log(dateDiff);

        } else {
          fromDate = moment(this.registartionForm.value.fromDate).format("DD-MM-YYYY HH:mm:ss");
          toDate = moment(this.registartionForm.value.toDate).format("DD-MM-YYYY HH:mm:ss");
         
          fromDateTimestamp = new Date(moment(this.registartionForm.value.fromDate).format("YYYY-MM-DD HH:mm:ss"));
          toDateTimestamp = new Date(moment(this.registartionForm.value.toDate).format("YYYY-MM-DD HH:mm:ss"));

          dateDiff = this.calculateDifference(toDateTimestamp,fromDateTimestamp)
          console.log(dateDiff);
         
        }

        const payload = {
          "plantCode": this.registartionForm.value.fkPlantId?.plant_code,
          "fromDate": fromDate,
          "toDate": toDate,
          "source": this.registartionForm.value.source?.label
        }

        if(dateDiff >= 7) {
          this.displayDialog= true;
          this.dialog.errorDialog('The difference between toDate and fromDate is more than 7');
        }else{
          this.displayDialog= false;
          this.networkService.getCallByParamsTimeout(APIConstant.tagWiseReport, payload).subscribe(res => {
            //console.log("AN :: res.result PROD", res);
              if (res?.result?.[0].length != 0) { 
                this.dataSource = res.result?.[0];
    
                //console.log("AN :: res.result", res.result);
                
                
                this.dataSource.map(item => {
                  item['date'] = moment(item['tagTimestamp']).format("DD-MM-YYYY HH:mm:ss")
                })
                this.EnableButton=true;
              }
              else{
                this.dialog.warningDialog("Oops! no data found.")
                this.EnableButton=false;
              }
            
          }, err => {
            this.dialog.warningDialog("Oops! Something went wrong!!.")
            console.log("Error", err);
  
          })
        }
       
      }
      else {
        this.dialog.warningDialog(GlobalConstants.formFieldMissing)
      }
    }
    catch (err) {

    }
  }

  getPlant() {
    this.plantAPI.getAllPlantByParams({ allAssigned:1, userId:this.globalService.getLoggedInUser()?.user_id}).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    });
  }

  downloadReport() {
     this.fileName = 'Tag_Report_'+this.registartionForm.value.source?.label+'_'+moment(this.registartionForm.value.fromDate).format('YYYY-MM-DD')+'_'+this.registartionForm.value.fkPlantId?.plant_name+'.xlsx'
          let element = document.querySelector('p-table') as any;
          //element.exportCSV();
        //const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element.value);
        const ws: XLSX.WorkSheet =XLSX.utils.json_to_sheet(this.dataSource);

        
        // const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.dt1.filteredValue || this.dt1.value); you can add this.datasource directly in line no. 165
     
        /* generate workbook and add the worksheet */
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
     
        /* save to file */  
        XLSX.writeFile(wb, this.fileName);
    }

}
