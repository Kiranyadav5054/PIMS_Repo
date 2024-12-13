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
import { APIConstant } from '../../../../../../../src/app/core/constants/api.constants';
import * as moment from 'moment';
import { FileService } from '../../service/FileService.service';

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
  baseURL = APIConstant.baseUrl;
  filterColumn: any;
  filterColumn1: any;

  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  tagMasterList: any;
  runStopTagList: any;
  materialMasterList: any;
  uploadedFiles: any;
  materialFile: any = [];
  coalFile: any = [];
  showMessageDialog: boolean = false;
  concatMessage: any;



  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Date', def: 'date' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Material Code', def: 'material_code' },
    { label: 'NCV', def: 'ncv' },
    { label: 'Moisture %', def: 'moisture' },
    // { label: 'Action', def: 'action' }
  ];
  displayedColumns1 = [
    { label: 'No', def: 'no' },
    { label: 'Date', def: 'date' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Material Code', def: 'material_code' },
    { label: 'Resource', def: 'resource_name' },
    { label: 'IM', def: 'moisture' },
    { label: 'DustDilution', def: 'dust_dilution' },
    { label: 'GCV', def: 'gcv' },
    { label: 'NCV', def: 'ncv' },
    // { label: 'Action', def: 'action' }
  ];

  dataSource: any
  dataSource1: any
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
    private fileService: FileService

  ) {
    console.log(this.tagMasterList)
  }


  ngOnInit(): void {
    this.getMaster();
    this.getMaterialData();
    this.getCoalData();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
    this.filterColumn1 = this.displayedColumns1.map(item => {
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
      // sectionId: ['', [
      //   Validators.required
      // ]],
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

  uploadQualityElogMaterial(event, filetype, fileUpload) {
    console.log('event.target', event.files)
    let fileList: FileList = event.files;
    if (fileList.length < 1) {
      return;
    }
    let file: File = fileList[0];
    let formData: FormData = new FormData();
    formData.append('uploadFile', file, file.name)
    if (file) {
      if (filetype == 'material') {
        this.qualityElog.uploadQualityElogMaterial(file).subscribe({
          next: (res: any) => {
            if (res?.warning) {
              this.dialog.warningDialog(res?.message);
              this.concatMessage = res;
              this.showMessageDialog = true;
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(res?.message);
              this.materialFile = [];

              this.getMaterialData();
            }
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
        });
      } else {
        this.qualityElog.uploadQualityElogCoal(file).subscribe({
          next: (res: any) => {
            if (res?.warning) {
              this.dialog.warningDialog(res?.message);
              this.concatMessage = res;
              this.showMessageDialog = true;
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(res?.message);
              this.coalFile = [];
              this.getCoalData();
            }
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
        });
      }
      fileUpload.clear();
    } else {
      alert("Please select a file first")
    }
  }

  downloadCoalTemplate() {

    const link = document.createElement('a');
    link.setAttribute('type', 'hidden');
    link.href = 'assets/excel/coal.xlsx';
    link.download = 'coal.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // this.fileService.downloadCoalTemplate().subscribe(blob => {
    //   console.log("blob", blob);
    //   const url = window.URL.createObjectURL(blob);
    //   const a = document.createElement('a');
    //   a.href = url;
    //   a.download = 'coal.xlsx'; // Adjust the file name as needed
    //   a.click();
    //   window.URL.revokeObjectURL(url);
    // });
    // this.qualityElog.downloadCoalTemplate().subscribe({
    //   next: (res: any) => {
    //     if (res?.warning) {
    //       this.dialog.warningDialog(res?.message);
    //     }
    //     else {
    //       this.registartionForm.reset();
    //       this.dialog.successDialog(res?.message);
    //     }
    //   },
    //   error: (error) => {
    //     console.log(GlobalConstants.apiError, error);
    //     this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
    //   }
    // });
  }
  downloadMaterialTemplate() {

    const link = document.createElement('a');
    link.setAttribute('type', 'hidden');
    link.href = 'assets/excel/material.xlsx';
    link.download = 'material.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // this.fileService.downloadMaterialTemplate().subscribe(blob => {
    //   console.log("blob", blob);

    //   const url = window.URL.createObjectURL(blob);
    //   const a = document.createElement('a');
    //   a.href = url;
    //   a.download = 'material.xlsx'; // Adjust the file name as needed
    //   a.click();
    //   window.URL.revokeObjectURL(url);
    // });
    // this.qualityElog.downloadMaterialTemplate().subscribe({
    //   next: (res: any) => {
    //     if (res?.warning) {
    //       this.dialog.warningDialog(res?.message);
    //     }
    //     else {
    //       this.registartionForm.reset();
    //       this.dialog.successDialog(res?.message);
    //     }
    //   },
    //   error: (error) => {
    //     console.log(GlobalConstants.apiError, error);
    //     this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
    //   }
    // });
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

  getMaterialData() {
    try {
      this.qualityElog.getAllMaterialMoistureData().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
          this.dataSource.map(item => {
            item.date = moment(new Date(item.date)).format('DD-MM-YYYY')
          })
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    catch (err) {
      console.log(err)
    }
  }
  getCoalData() {
    try {
      this.qualityElog.getAllCoalMoistureData().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource1 = resultData;
          this.dataSource1.map(item => {
            item.date = moment(new Date(item.date)).format('DD-MM-YYYY')
          })
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    catch (err) {
      console.log(err)
    }
  }

  prepareFormEdit(editRow) {
    this.editableId = editRow.stoppage_id;
    console.log('editRow', editRow);
    this.registartionForm.setValue({
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      // "sectionId": editRow.fk_section_id,
    })

  }

}
