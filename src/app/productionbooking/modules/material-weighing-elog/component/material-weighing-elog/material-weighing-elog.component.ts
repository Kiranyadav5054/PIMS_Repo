import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MaterialWeighingElogApiService } from '../../service/material-weighing-elog-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../material-weighing-elog/service/material-weighing-elog-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';

@Component({
  selector: 'app-material-weighing-elog',
  templateUrl: './material-weighing-elog.component.html',
  styleUrl: './material-weighing-elog.component.scss'
})
export class MaterialWeighingElogComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;
  uom:string='TO';  
  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  // defaultFromDateMoment = 
  bookingDate = moment(new Date()).format('DD-MM-YY');
  materialMasterList: any;
  

  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant', def: 'display_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Material', def: 'material_code' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Date', def: 'posting_date' },
    { label: 'Uom', def: 'uom' },
    { label: 'Quantity', def: 'quantity' },
    { label: '% Error', def: 'error' },
    { label: 'Calculated Quantity', def: 'calculated_quantity' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private weighingElogAPI: MaterialWeighingElogApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,

  ) {
  }


  ngOnInit(): void {
    this.uom = 'TO';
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
      sectionId: ['', [
        Validators.required
      ]],
      resourceId: ['', [
        Validators.required
      ]],
      materialId: ['', [
        Validators.required
      ]],
      uom: ['TO', [
        Validators.required
      ]],
      quantity: ['', [
        Validators.required,
      ]],
      cquantity: ['', [
        Validators.required,
      ]],
      per_error: ['', [
        Validators.required,
      ]],
    });
    this.registartionForm.get('uom')?.disable();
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

  getMaster() {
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
        console.log('this.materialMasterList',this.materialMasterList)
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
      this.weighingElogAPI.getAllMaterialWeighingElog().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
          this.dataSource.map(item=>{
            item.posting_date = moment(new Date(item.posting_date)).format('DD-MM-YYYY')
          })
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
    this.editableId = editRow.material_weighing_elog_id;
    console.log('editRow',editRow);
    // this.bookingDate = new Date(editRow.posting_date);
    this.registartionForm.setValue({
      "bookingDate":'',
      "plantId": editRow.fk_plant_id,
      "sectionId": editRow.fk_section_id,
      "resourceId": editRow.fk_resource_id,
      "materialId": editRow.fk_material_id,
      "uom": editRow.uom,
      "quantity": editRow.quantity,
      "per_error": editRow.error,
      "cquantity": editRow.calculated_quantity,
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
      let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
      // console.log('this.registartionForm',this.registartionForm)
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "plantId": this.registartionForm.value.plantId,
          "sectionId": this.registartionForm.value.sectionId,
          "resourceId": this.registartionForm.value.resourceId,
          "materialId": this.registartionForm.value.materialId,
          "quantity": this.registartionForm.value.quantity,
          "calculatedQuantity": this.registartionForm.value.cquantity,
          "error": this.registartionForm.value.per_error,
          "uom": 'TO',
          "postingDate":bookDate,
        }
        // console.log(payload)

        this.weighingElogAPI.addMaterialWeighingElog(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.initForm();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.getData();
            }
          },
          error: (error) => {
            // console.log( error?.error?.message);
            if(error?.error?.message){
              this.dialog.warningDialog(error?.error?.message);
            }else{
              this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
            }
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
    let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
    if (this.registartionForm.valid) {
      let payload = {
        "materialWeighingId": this.editableId,
        "plantId": this.registartionForm.value.plantId,
        "sectionId": this.registartionForm.value.sectionId,
        "resourceId": this.registartionForm.value.resourceId,
        "materialId": this.registartionForm.value.materialId,
        "quantity": this.registartionForm.value.quantity,
        "calculatedQuantity": this.registartionForm.value.cquantity,
        "error": this.registartionForm.value.per_error,
        "uom": 'TO',
        "postingDate":bookDate,
      }

      this.weighingElogAPI.updateMaterialWeighingElog(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.initForm();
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
        "materialWeighingId": item.materialWeighingId,
      }

      this.weighingElogAPI.deleteMaterialWeighingElog(payload).subscribe({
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
