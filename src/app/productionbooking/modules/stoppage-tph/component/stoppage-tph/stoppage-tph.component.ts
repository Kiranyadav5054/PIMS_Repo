import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { StoppageTphApiService } from '../../service/stoppage-tph-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../stoppage-tph/service/stoppage-tph-api.service';
import * as moment from 'moment';

@Component({
  selector: 'app-stoppage-tph',
  templateUrl: './stoppage-tph.component.html',
  styleUrl: './stoppage-tph.component.scss'
})
export class StoppageTphComponent implements OnInit {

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
    { label: 'TPH Tag', def: 'tph_tag' },
    { label: 'Rated Tph', def: 'rated_thp' },
    { label: 'TPH Theashold', def: 'tph_theashold' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private stoppageTphAPI: StoppageTphApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    // private materialAPI: MaterialApiService,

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
      plantId: ['', [
        Validators.required
      ]],
      lineId: ['', [
        Validators.required,
        Validators.nullValidator
      ]],
      sectionId: ['', [
        Validators.required
      ]],
      resourceId: ['', [
        Validators.required
      ]],
      runStopTag: ['', [
        Validators.required
      ]],
      workCenter: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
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
      this.stoppageTphAPI.getAllStoppageTph().subscribe({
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
    this.addFormVisible = true;
    this.editableId = editRow.stoppage_id;
    console.log('editRow',editRow);
    this.registartionForm.setValue({
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      "sectionId": editRow.fk_section_id,
      "resourceId": editRow.fk_resource_id,
      "runStopTag": editRow.run_stop_tag,
      "workCenter": editRow.work_center,
      "tphTag": editRow.tph_tag,
      "relatedTph": editRow.rated_thp,
      "tphTheashold":editRow.tph_theashold,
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
          "runStopTag": this.registartionForm.value.runStopTag,
          "workCenter": this.registartionForm.value.workCenter,
          "tphTag": this.registartionForm.value.tphTag,
          "relatedTph": this.registartionForm.value.relatedTph,
          "tphTheashold":this.registartionForm.value.tphTheashold,
        }

        this.stoppageTphAPI.addStoppageTph(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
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
        "runStopTag": this.registartionForm.value.runStopTag,
        "workCenter": this.registartionForm.value.workCenter,
        "tphTag": this.registartionForm.value.tphTag,
        "relatedTph": this.registartionForm.value.relatedTph,
        "tphTheashold":this.registartionForm.value.tphTheashold,
      }

      this.stoppageTphAPI.updateStoppageTph(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.formVisibleState();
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

      this.stoppageTphAPI.deleteStoppageTph(payload).subscribe({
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
