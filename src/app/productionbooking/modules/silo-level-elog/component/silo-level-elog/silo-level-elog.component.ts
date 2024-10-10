import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { SiloLevelElogApiService } from '../../service/silo-level-elog-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../silo-level-elog/service/silo-level-elog-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';

@Component({
  selector: 'app-silo-level-elog',
  templateUrl: './silo-level-elog.component.html',
  styleUrl: './silo-level-elog.component.scss'
})
export class SiloLevelElogComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  tagMasterList: any;
  runStopTagList:any;
  defaultFromDateMoment = moment('01-01-2024 12:00:00').format('DD-MM-YY HH:mm:ss');
  bookingDate = new Date(this.defaultFromDateMoment);
  materialMasterList: any;
  

  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Display Name', def: 'display_name' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Work Center', def: 'work_center' },
    { label: 'Run Stop Tag', def: 'run_stop_tag' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private siloLevelElogAPI: SiloLevelElogApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,

  ) {
    console.log(this.tagMasterList)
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
      bookingDate: ['', [
        Validators.required,
      ]],
      plantId: ['', [
        Validators.required
      ]],
      lineId: ['', [
        Validators.nullValidator
      ]],
      sectionId: ['', [
        Validators.required
      ]],
      resourceId: ['', [
        Validators.required
      ]],
      materialId: ['', [
        Validators.required
      ]],
      runStopTag: ['', [
        Validators.required
      ]],
      workCenter: ['', [
        Validators.required,
      ]],
      tphTag: ['', [
        Validators.required
      ]],
      relatedTph: ['', [
        Validators.required
      ]],
      tphTheashold:['', [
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

  
  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }


  getMaster() {
    this.tagMasterList= [{tagId:1,tagName:'TagName'},{tagId:2,tagName:'TagName2'}]
    this.runStopTagList=[{runStopId:1,runStopName:'Run'},{runStopId:2,runStopName:'Stop'}]
    console.log(this.tagMasterList)
    this.plantAPI.getAllPlant().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
        console.log('plantMasterList',this.plantMasterList)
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
    this.lineAPI.getAllParam({}).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
    this.resourceAPI.getAllResourceParams({}).subscribe({
      //resorce should be those whoes type is silo
      next: (res) => {
        let resultData = res['result']['rows'];
        this.resourceMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
    this.materialAPI.getAllMaterialParams({}).subscribe({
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

  getResource() {
    let payload = {
      "plantId": this.registartionForm.value.plantId,
      "lineId": this.registartionForm.value.lineId,
      "sectionId": this.registartionForm.value.sectionId,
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


    // this.materialAPI.getAllMaterialParams({ fk_plant_id: plantId }).subscribe({
    //   next: (res) => {
    //     let resultData = res['result']['rows'];
    //     this.materialMasterList = resultData;
    //   },
    //   error: (error) => {
    //     console.log(GlobalConstants.apiError, error);
    //     this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
    //   }
    // });
  }


  getData() {
    try {
      this.siloLevelElogAPI.getAllSiloLevelElog().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          // resultData.map(item => {
          //   item['from_date_time'] = moment(item['from_date_time']).format('DD-MMM-YY HH:mm:ss')
          //   return item['to_date_time'] = moment(item['to_date_time']).format('DD-MMM-YY HH:mm:ss')
          // })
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
    this.editableId = editRow.stoppage_id;
    console.log('editRow',editRow);
    this.bookingDate = new Date(editRow.valid_from);
    this.registartionForm.setValue({
      "bookingDate":editRow.bookingDate,
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      "sectionId": editRow.fk_section_id,
      "resourceId": editRow.fk_resource_id,
      "materialId": editRow.material_id,
      "runStopTag": editRow.run_stop_tag,
      "workCenter": editRow.work_center,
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
          "plantId": this.registartionForm.value.plantId,
          "lineId": this.registartionForm.value.lineId,
          "sectionId": this.registartionForm.value.sectionId,
          "resourceId": this.registartionForm.value.resourceId,
          "materialId": this.registartionForm.value.materialId,
          "runStopTag": this.registartionForm.value.runStopTag,
          "workCenter": this.registartionForm.value.workCenter,
        }

        this.siloLevelElogAPI.addSiloLevelElog(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.getData();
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
        "stoppageId": this.editableId,
        "plantId": this.registartionForm.value.plantId,
        "lineId": this.registartionForm.value.lineId,
        "sectionId": this.registartionForm.value.sectionId,
        "resourceId": this.registartionForm.value.resourceId,
        "materialId": this.registartionForm.value.materialId,
        "runStopTag": this.registartionForm.value.runStopTag,
        "workCenter": this.registartionForm.value.workCenter,
      }

      this.siloLevelElogAPI.updateSiloLevelElog(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Stoppage?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "stoppageId": item.stoppage_id,
      }

      this.siloLevelElogAPI.deleteSiloLevelElog(payload).subscribe({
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
