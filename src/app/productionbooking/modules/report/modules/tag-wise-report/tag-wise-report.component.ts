import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { Table } from 'primeng/table';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-tag-wise-report',
  templateUrl: './tag-wise-report.component.html',
  styleUrl: './tag-wise-report.component.scss'
})
export class TagWiseReportComponent implements OnInit {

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

  defaultFromDateMoment = moment('2024-12-01 12:00:00').format();
  defaultToDateMoment = moment('2024-12-31 11:59:00').format();


  defaultFromDate = new Date(this.defaultFromDateMoment);
  defaultToDate = new Date(this.defaultToDateMoment);

  @ViewChild('filter') filter!: ElementRef;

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


  getReport() {
    try {
      this.dataSource = [];
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        const payload = {
          "plantCode": this.registartionForm.value.fkPlantId?.plant_code,
          "fromDate": moment(this.registartionForm.value.fromDate).format('YYYY-MM-DD HH:mm:ss'),
          "toDate": moment(this.registartionForm.value.toDate).format('YYYY-MM-DD HH:mm:ss'),
          "source": this.registartionForm.value.source?.label
        }


        this.networkService.getCallByParams(APIConstant.tagWiseReport, payload).subscribe(res => {

          if (res?.result?.[0]?.length != 0) {
            this.dataSource = res.result?.[0];
            this.dataSource.map(item => {
              item['date'] = moment(item['tagTimestamp']).format("DD-MM-YYYY HH:mm:ss")
            })
          }
          else{
            this.dialog.warningDialog("Oops! no data found.")
          }

        }, err => {
          console.log("Error", err);

        })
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
}
