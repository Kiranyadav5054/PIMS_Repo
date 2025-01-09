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
  uom:string='TO';  
  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  // defaultFromDateMoment = 
  bookingDate:Date = new Date();
  materialMasterList: any;
  

  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant', def: 'display_name' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Material', def: 'material_code' },
    { label: 'Silo Name', def: 'resource_name' },
    { label: 'Date', def: 'elog_date' },
    { label: 'Quantity', def: 'quantity' },
    { label: 'UOM', def: 'uom' },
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
      bookingDate: [, [
        Validators.required,
      ]],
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
      materialId: ['', [
        Validators.required
      ]],
      uom: ['TO', [
        Validators.required
      ]],
      quantity: ['', [
        Validators.required,
        this.decimalValidator
      ]],
    });
    this.registartionForm.get('uom')?.disable();
  }

  get f() {
    return this.registartionForm.controls;
  }

  decimalValidator(control: any) { 
    const value = control.value; 
    const regex = /^\d+$/; 
    if (value && !regex.test(value)) { 
      return { 'invalidDecimal': true }; 
    } 
    return null; 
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
      "resourceType":3
    }
    this.siloLevelElogAPI.getAllResourceParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        this.resourceMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
    this.getMaterial()
  }

  getMaterial() {
    let payload = {
      "fk_plant_id": this.registartionForm.value.plantId,
      "materialControl": 2,
      "section_id": this.registartionForm.value.sectionId,
    }


    this.materialAPI.getAllMaterialBySectionParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.materialMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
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
          this.dataSource = resultData;
          this.dataSource.map(item=>{
            item.elog_date = moment(new Date(item.elog_date)).format('DD-MM-YYYY')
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
    this.editableId = editRow.silo_elog_id;
    console.log('editRow',editRow);
    // let bookDate = moment(new Date(editRow.elog_date)).format('YYYY-MM-DD')
    const bookDate =  moment(editRow.elog_date,'DD-MM-YYYY').format('MM-DD-YYYY');
    this.bookingDate = new Date(bookDate)

    this.registartionForm.setValue({
      "bookingDate":new Date(bookDate),
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      "sectionId": editRow.fk_section_id,
      "resourceId": editRow.fk_resource_id,
      "materialId": editRow.fk_material_id,
      "uom": editRow.uom,
      "quantity": editRow.quantity,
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
      console.log('this.registartionForm',this.registartionForm)
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "plantId": this.registartionForm.value.plantId,
          "lineId": this.registartionForm.value.lineId,
          "sectionId": this.registartionForm.value.sectionId,
          "resourceId": this.registartionForm.value.resourceId,
          "materialId": this.registartionForm.value.materialId,
          "quantity": this.registartionForm.value.quantity,
          "uom": 'TO',
          "elogDate":bookDate,
        }
        // console.log(payload)

        this.siloLevelElogAPI.addSiloLevelElog(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.initForm();
              this.bookingDate = new Date();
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
        "siloElogId": this.editableId,
        "plantId": this.registartionForm.value.plantId,
        "lineId": this.registartionForm.value.lineId,
        "sectionId": this.registartionForm.value.sectionId,
        "resourceId": this.registartionForm.value.resourceId,
        "materialId": this.registartionForm.value.materialId,
        "quantity": this.registartionForm.value.quantity,
        "uom": 'TO',
        "elogDate":bookDate,
      }

      this.siloLevelElogAPI.updateSiloLevelElog(payload).subscribe({
        next: (res: any) => {
          if (res?.message && res?.message!='Success') {
            this.dialog.warningDialog(res.message);
          }
          else {
            this.editableId = null;
            this.registartionForm.reset();
            this.initForm();
            this.bookingDate = new Date();
            this.getData();
            this.dialog.successDialog(GlobalConstants.editSuccess);
          }
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error.message);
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

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this Stoppage?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "siloElogId": item.siloElogId,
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
