import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MaterialMappingApiService } from '../../service/material-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import * as moment from 'moment';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-material-mapping',
  templateUrl: './material-mapping.component.html',
  styleUrl: './material-mapping.component.scss'
})
export class MaterialMappingComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  materialMasterList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Display Name', def: 'display_name' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Material Code', def: 'material_code' },
    { label: 'Percentage Error', def: 'percent_error' },
    { label: 'From Date', def: 'from_date_time' },
    { label: 'To Date', def: 'to_date_time' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;

  defaultFromDateMoment = moment('01-01-1990 12:00:00').format('DD-MM-YY HH:mm:ss');
  defaultToDateMoment = moment('2049-12-31 11:59:00').format();


  defaultFromDate = new Date(this.defaultFromDateMoment);
  defaultToDate = new Date(this.defaultToDateMoment);

  //From Date :- 01/01/1990 12:00:00
  //To Date :- 31/12/2100 12:00:00

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private materialMappingAPI: MaterialMappingApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private globalService : GlobalSharedService

  ) {
    console.log("defaultToDateMoment", this.defaultToDateMoment);
    console.log("defaultToDate", this.defaultToDate);

  }


  ngOnInit(): void {
    this.getMaster();
    this.getData();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      fkPlantId: ['', [
        Validators.required
      ]],
      fkLineId: ['', [
        Validators.required,
        Validators.nullValidator
      ]],
      fkSectionId: ['', [
        Validators.required
      ]],
      fkResourceId: ['', [
        Validators.required
      ]],
      fkMaterialId: ['', [
        Validators.required
      ]],
      percentageError: [0, [
        Validators.required,
      ]],
      fromDate: ['', [
        Validators.required
      ]],
      toDate: ['', [
        Validators.required
      ]],
      isActive: [true, [Validators.nullValidator]]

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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
    // this.initForm();
    this.registartionForm.get("percentageError").setValue(0);
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
    this.defaultFromDate = new Date(this.defaultFromDateMoment);
    this.defaultToDate = new Date(this.defaultToDateMoment);
  }


  getMaster() {

    this.plantAPI.getAllPlant().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    });

    this.sectionApi.getAllSectionMaster().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.sectionMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getResourcePayload(payload){
    this.resourceAPI.getAllResourceParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.resourceMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }
  getResource() {
    let payload = {
      "fkPlantId": this.registartionForm.value.fkPlantId,
      "fkLineId": this.registartionForm.value.fkLineId,
      "fkSectionId": this.registartionForm.value.fkSectionId,
    }
    this.resourceAPI.getAllResourceParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.resourceMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getLine(plantId) {
    let payload = {
      fk_plant_id: plantId
    }
    this.lineAPI.getAllParam(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });


    this.materialAPI.getAllMaterialParams({ fk_plant_id: plantId }).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.materialMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }


  getData() {
    try {
      this.materialMappingAPI.getAllMaterialMappingByParams({ allAssigned:1, userId:this.globalService.getLoggedInUser()?.user_id}).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          resultData.map(item => {
            item['from_date_time'] = moment(item['from_date_time']).format('DD-MMM-YY HH:mm:ss')
            return item['to_date_time'] = moment(item['to_date_time']).format('DD-MMM-YY HH:mm:ss')
          })
          this.dataSource = resultData;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    console.log('editRow',editRow)
    this.addFormVisible = true;
    this.editableId = editRow.resource_material_id;

    this.defaultFromDate = new Date(editRow.from_date_time);
    this.defaultToDate = new Date(editRow.to_date_time);
    this.getLine(editRow.fk_plant_id)
    let payload = {
      "fkPlantId": editRow.fk_plant_id,
      "fkLineId": editRow.fk_line_id,
      "fkSectionId": editRow.fk_section_id,
    }
    this.getResourcePayload(payload)
    this.registartionForm.setValue({
      "fkPlantId": editRow.fk_plant_id,
      "fkLineId": editRow.fk_line_id,
      "fkSectionId": editRow.fk_section_id,
      "fkResourceId": editRow.fk_resource_id,
      "fkMaterialId": editRow.fk_material_id,
      "percentageError": 0,//editRow.percent_error,
      "fromDate": new Date(editRow.from_date_time),
      "toDate": new Date(editRow.to_date_time),
      isActive: editRow.is_active == 1 ? true : false
    })

  }
  addEditOperation() {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addData();
    }
    else {
      this.editData();
    }
  }

  addData() {
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "fkPlantId": this.registartionForm.value.fkPlantId,
          "fkLineId": this.registartionForm.value.fkLineId,
          "fkSectionId": this.registartionForm.value.fkSectionId,
          "fkResourceId": this.registartionForm.value.fkResourceId,
          "fkMaterialId": this.registartionForm.value.fkMaterialId,
          "percentError": 0,//this.registartionForm.value.percentageError,
          "fromDateTime": moment(this.registartionForm.value.fromDate).format('YYYY-MM-DD HH:mm:ss'),
          "toDateTime": moment(this.registartionForm.value.toDate).format('YYYY-MM-DD HH:mm:ss'),
          "isActive": this.registartionForm.value.isActive,
        }

        this.materialMappingAPI.addMaterialMapping(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
              this.getData();
              //location.reload();
            }
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
        });


      }
      else {
        this.dialog.warningDialog(GlobalConstants.formFieldMissing)
      }

    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);
    }
  }

  editData() {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      let payload = {
        "resourceMaterialId": this.editableId,
        "fkPlantId": this.registartionForm.value.fkPlantId,
        "fkLineId": this.registartionForm.value.fkLineId,
        "fkSectionId": this.registartionForm.value.fkSectionId,
        "fkResourceId": this.registartionForm.value.fkResourceId,
        "fkMaterialId": this.registartionForm.value.fkMaterialId,
        "percentError": 0,//this.registartionForm.value.percentageError,
        "fromDateTime": moment(this.registartionForm.value.fromDate).format('YYYY-MM-DD HH:mm:ss'),
        "toDateTime": moment(this.registartionForm.value.toDate).format('YYYY-MM-DD HH:mm:ss'),
        "isActive": this.registartionForm.value.isActive,

      }

      this.materialMappingAPI.updateMaterialMapping(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.formVisibleState();
          //location.reload();
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });


    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing)
    }

  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this Material Mapping", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "resourceMaterialId": item.resource_material_id,
      }

      this.materialMappingAPI.deleteMaterialMapping(payload).subscribe({
        next: (res: any) => {
          this.dialog.successDialog(GlobalConstants.deleteSuccess);
          this.getData();
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      })
    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);

    }
  }

}
