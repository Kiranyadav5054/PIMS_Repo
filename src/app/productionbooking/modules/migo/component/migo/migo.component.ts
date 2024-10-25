import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MigoApiService } from '../../service/migo-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../migo/service/migo-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';

@Component({
  selector: 'app-migo',
  templateUrl: './migo.component.html',
  styleUrl: './migo.component.scss'
})
export class MigoComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;
  uom:string='TO';  
  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  materialMasterList: any;
  moveTypeList:any;
  resourceMasterList: any;
  storageLocationList:any;
  costCenterList:any;
  bookingDate = moment(new Date()).format('DD-MM-YY');
  docDate = moment(new Date()).format('DD-MM-YY');
  maxDate = new Date();
  mtypeId:any;
  

  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant', def: 'display_name' },
    { label: 'Line', def: 'line_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Material', def: 'material_code' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Date', def: 'posting_date' },
    { label: 'Uom', def: 'uom' },
    { label: 'Quantity', def: 'entryQnt' },
    { label: '% Error', def: 'error' },
    { label: 'Calculated Quantity', def: 'calculated_quantity' },
    // { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private migoAPI: MigoApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,

  ) {
    console.log(this.moveTypeList)
  }


  ngOnInit(): void {
    this.uom = 'TO';
    this.moveTypeList = [{id:'201',name:'201'},{id:'309',name:'309'},{id:'501',name:'501'}];
    this.storageLocationList = [{lgort:'CL01',clabs:'6298.660'},{lgort:'CL02',clabs:'22225.980'}]
    this.costCenterList = [{id:'1',name:'1302178300'},{id:'2',name:'1302178311'}]
    this.getMaster();
    // this.getData();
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
      docDate: ['', [
        Validators.required,
      ]],
      grGislipno:['', [
        Validators.required,
      ]],
      headerTxt:['', [
        Validators.required,
      ]],
      moveType:['',[
        Validators.required,
      ]],
      plantId: ['', [
        Validators.required
      ]],
      dPlantId: ['', [
        Validators.required
      ]],
      materialId:['', [
        Validators.required
      ]],
      dMaterialId:['', [
        Validators.required
      ]],
      storageLocation:['', [
        Validators.required
      ]],
      dStorageLocation:['', [
        Validators.required
      ]],
      costCenter:['', [
        Validators.required
      ]],
      lineId: ['', [
        Validators.nullValidator
      ]],
      entryQnt:['', [
        Validators.required
      ]],
      uom:['TO', [
        Validators.required
      ]],
      itemText:['', [
        Validators.required
      ]],
      grRcpt:['', [
        Validators.required
      ]],
      glAccount:['', [
        Validators.required
      ]],
    });
  }

  hideShowField(mtypeId){
    this.mtypeId = mtypeId;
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
  }
  getMaterial(plantId) {
    let payload = {
      "fk_plant_id": plantId,
      "materialControl": 2
    }

    this.materialAPI.getAllMaterialParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.materialMasterList = resultData;
        console.log('this.materialMasterList',this.materialMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }
  

  // getData() {
  //   try {
  //     let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
  //     let payload = {
  //       "plantId": this.registartionForm.value.plantId,
  //       "lineId": this.registartionForm.value.lineId,
  //       "sectionId": this.registartionForm.value.sectionId,
  //       "bookingDate": bookDate,
  //     }
  //     this.migoAPI.getAllMigo(payload).subscribe({
  //       next: (res) => {
  //         let resultData = res['result']['rows'];
  //         this.dataSource = resultData;
  //         this.dataSource.map(item=>{
  //           item.posting_date = moment(new Date(item.posting_date)).format('DD-MM-YYYY')
  //           if (item['resource_name'].includes('Manual')) {
  //             item['isDisabled'] = false;
  //           }
  //           else {
  //             item['isDisabled'] = true;
  //           }
  //           item['calculated_quantity'] = item.quantity - (item.quantity*item.error/100)
  //         })
  //       },
  //       error: (error) => {
  //         console.log(GlobalConstants.apiError, error);
  //         this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
  //       }
  //     });
  //   }
  //   catch (err) {

  //   }
  // }

  // prepareFormEdit(editRow) {
  //   this.editableId = editRow.material_weighing_elog_id;
  //   console.log('editRow',editRow);
  //   // this.bookingDate = new Date(editRow.posting_date);
  //   this.registartionForm.setValue({
  //     "bookingDate":'',
  //     "plantId": editRow.fk_plant_id,
  //     "sectionId": editRow.fk_section_id,
  //     "resourceId": editRow.fk_resource_id,
  //     "materialId": editRow.fk_material_id,
  //     "uom": editRow.uom,
  //     "quantity": editRow.quantity,
  //     "per_error": editRow.error,
  //     "cquantity": editRow.calculated_quantity,
  //   })

  // }
  addEditOperation() {
    // if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addData();
    // }
    // else {
    //   this.editData(data);
    // }
  }

  addData() {
    try {
      let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
      let docuDate = moment(new Date(this.registartionForm.value.docDate)).format('YYYY-MM-DD')
      // console.log('this.registartionForm',this.registartionForm)
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "docDate":docuDate,
          "pstngDate":bookDate,
          "headerTxt": this.registartionForm.value.headerTxt,
          "grGislipno": this.registartionForm.value.grGislipno,
          // "item":[{
            "matnr": this.registartionForm.value.materialId,
            "plant": this.registartionForm.value.plantId,
            "stgeLoc":this.registartionForm.value.storageLocation,
            "moveType":this.registartionForm.value.moveType,
            "entryQnt": this.registartionForm.value.entryQnt,
            "itemText":this.registartionForm.value.itemText,
            "grRcpt":this.registartionForm.value.grRcpt,
            "moveMat":this.registartionForm.value.dMaterialId,
            "movePlant":this.registartionForm.value.dPlantId,
            "moveStloc":this.registartionForm.value.dStorageLocation,
            "costcenter":this.registartionForm.value.costCenter,
            "glAccount":this.registartionForm.value.glAccount,
          // }]
        }
        console.log(payload)
        
        this.migoAPI.addMigo(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.initForm();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              // this.getData();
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

  editData(data) {
    this.registartionForm.markAllAsTouched();
    // let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
    if (this.registartionForm.valid) {
      let payload = data.map(item=>{
        return {
          "materialWeighingId":item.material_weighing_elog_id,
          "entryQnt":item.entryQnt,
          "calculatedQuantity":item.calculated_quantity,
          "updatedBy":1
        }
      })
      console.log('data',payload)
      this.migoAPI.updateMigo(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          // this.registartionForm.reset();
          // this.initForm();
          // this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.dataSource.map(item=>{
            if (item['isDisabled'] == false ) {
              item['isDisabled'] = true;
            }
          })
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Migo?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "migoId": item.migoId,
      }

      this.migoAPI.deleteMigo(payload).subscribe({
        next: (res: any) => {
          this.dialog.successDialog(GlobalConstants.deleteSuccess);
          // this.getData();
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
