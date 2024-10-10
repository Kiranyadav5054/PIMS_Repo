import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { QualityElogApiService } from '../../service/quality-elog-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';

@Component({
  selector: 'app-quality-elog',
  templateUrl: './quality-elog.component.html',
  styleUrl: './quality-elog.component.scss'
})
export class QualityElogComponent implements OnInit {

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
  materialMasterList: any;
  uploadedFiles:any;
  

  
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
    private qualityElog: QualityElogApiService,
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

  uploadQualityElogMaterial(event,filetype) {
    console.log('event.target',event.files)
    let fileList: FileList = event.files;
    if (fileList.length < 1) {
      return;
    }
    let file: File = fileList[0];
    let formData:FormData = new FormData();
    formData.append('uploadFile', file, file.name)
    if (file) {
      if(filetype=='material'){
        this.qualityElog.uploadQualityElogMaterial(file).subscribe({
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
      }else{
        this.qualityElog.uploadQualityElogCoal(file).subscribe({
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
    } else {
      alert("Please select a file first")
    }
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
  }

  getData() {
    try {
      this.qualityElog.getAllQualityElog().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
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
    this.registartionForm.setValue({
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      "sectionId": editRow.fk_section_id,
    })

  }

}
