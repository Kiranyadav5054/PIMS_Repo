import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MaterialWeighingElogNewApiService } from '../../service/material-weighing-elog-new-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../material-weighing-elog-new/service/material-weighing-elog-new-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';

@Component({
  selector: 'app-material-weighing-elog-new',
  templateUrl: './material-weighing-elog-new.component.html',
  styleUrl: './material-weighing-elog-new.component.scss'
})
export class MaterialWeighingElogNewComponent implements OnInit {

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
  defaultFromDateMoment = moment().subtract(1, 'days').format();
  bookingDate = new Date(this.defaultFromDateMoment)
  maxDate = new Date();
  materialMasterList: any;
  productionList:any;
  workCenter:any;
  

  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant', def: 'display_name' },
    // { label: 'Line', def: 'line_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Booking Material', def: 'booking_material_code' },
    { label: 'Work Center', def: 'work_center' },
    { label: 'Component', def: 'material_code' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Date', def: 'posting_date' },
    { label: 'Uom', def: 'uom' },
    { label: 'Quantity', def: 'quantity' },
    { label: '% Error', def: 'error' },
    { label: 'Calculated Quantity', def: 'calculated_quantity' },
    // { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private weighingElogAPI: MaterialWeighingElogNewApiService,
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
      materialId: ['', [
        Validators.required,
        Validators.nullValidator
      ]],
      sectionId: ['', [
        Validators.required
      ]],
      productionVersion: ['', [
        Validators.required
      ]],
      workCenter:['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
    });
    // this.bookingDate =new Date(moment(new Date()).subtract(1, 'days').format('DD-MM-YY'));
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

  async getProductionVersion() {
    //Get Production Version
    let productionVersionPayload = {
      plantId: this.registartionForm.value.plantId,
      materialId: this.registartionForm.value.materialId,
      postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD')
    }

    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionList = res['result']['rows'];
      console.log('workCenter--',this.productionList)
    });
  }
  sendWorkCenter(data){
    this.workCenter = data?.work_ctr;
    // console.log(data)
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
        // this.sectionMasterList = resultData;
        this.sectionMasterList = resultData.filter(function (el) {
          return (el.section_id >= 1 && el.section_id <= 6 || el.section_id == 18)
        });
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
  getMaterial() {
    let payload = {
      "fk_plant_id": this.registartionForm.value.plantId,
      "materialControl": 2,
      "section_id": this.registartionForm.value.sectionId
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

  getCalculatedQty(id,qty,per_error){
    console.log("sd",id,qty,per_error)
    //write code to calculated qty
    this.dataSource.find(item => item.material_weighing_elog_id == id).calculated_quantity = qty - (qty*per_error/100)
  }

  getData() {
    try {
      let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
     //get User details
     let user:any
   let userLocal= sessionStorage.getItem('localhost:4200_userDetails'); 
    let userUAT= sessionStorage.getItem('prdbookauto.dalmiabharat.com_userDetails'); 
     let userPROD= sessionStorage.getItem('pims.dalmiabharat.com_userDetails'); 
      if(userLocal !=null){
        user=userLocal
      }else if(userPROD !=null){
        user =userPROD
      }else{
        user=userUAT
      }
   let userParse = JSON.parse(user)
   let userId=userParse.user_id
      let payload = {
        "plantId": this.registartionForm.value.plantId,
        "sectionId": this.registartionForm.value.sectionId,
        "bookingDate": bookDate,
        "bookingMaterial":this.registartionForm.value.materialId,
        "productionVersion":this.registartionForm.value.productionVersion?.production_version_id,
        "workCenter":this.workCenter,
        "userId":userId
      }
      this.weighingElogAPI.getAllMaterialWeighingElogNew(payload).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          let warning = res['message'];
         // this.dataSource = resultData;
          //FOR FBC code
         const pattern = /f[\s_-]*b[\s_-]*c/i;
          this.dataSource = resultData.map(ele => ({ ...ele, resource_name: ele.resource_name.replace(pattern, "FBC") }));
          console.log("mdd :: this.dataSource", this.dataSource);
 
          if(warning && warning!='Success'){
            console.log('warning',res['result'],warning)
            this.dialog.warningDialog(warning);
          }else{
            this.dataSource.map(item=>{
              item.quantity = parseFloat(item.quantity).toFixed(3);
              item.posting_date = moment(new Date(item.posting_date)).format('DD-MM-YYYY')
              if (item['is_manual'] && item['editable']==true) {
                item['isDisabled'] = false;
              }
              else {
                item['isDisabled'] = true;
              }
              item['calculated_quantity'] = item.quantity - (item.quantity*item.error/100)
            })
          }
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
  // addEditOperation(data) {
  //   // if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
  //   //   this.addData();
  //   // }
  //   // else {
  //     this.editData(data);
  //   // }
  // }

  // addData() {
  //   try {
  //     let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
  //     // console.log('this.registartionForm',this.registartionForm)
  //     this.registartionForm.markAllAsTouched();
  //     if (this.registartionForm.valid) {
  //       let payload = {
  //         "plantId": this.registartionForm.value.plantId,
  //         "sectionId": this.registartionForm.value.sectionId,
  //         "resourceId": this.registartionForm.value.resourceId,
  //         "materialId": this.registartionForm.value.materialId,
  //         "quantity": this.registartionForm.value.quantity,
  //         "calculatedQuantity": this.registartionForm.value.cquantity,
  //         "error": this.registartionForm.value.per_error,
  //         "uom": 'TO',
  //         "postingDate":bookDate,
  //       }
  //       // console.log(payload)

  //       this.weighingElogAPI.addMaterialWeighingElogNew(payload).subscribe({
  //         next: (res: any) => {
  //           if (res?.result?.message) {
  //             this.dialog.warningDialog(res.result.message);
  //           }
  //           else {
  //             this.registartionForm.reset();
  //             this.initForm();
  //             this.dialog.successDialog(GlobalConstants.addSuccess);
  //             this.getData();
  //           }
  //         },
  //         error: (error) => {
  //           // console.log( error?.error?.message);
  //           if(error?.error?.message){
  //             this.dialog.warningDialog(error?.error?.message);
  //           }else{
  //             this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
  //           }
  //         }
  //       });


  //     }
  //     else {
  //       this.dialog.warningDialog(GlobalConstants.formFieldMissing)
  //     }

  //   }
  //   catch (err) {
  //     console.log(GlobalConstants.functionError, err);
  //   }
  // }

  editData(data) {
    this.registartionForm.markAllAsTouched();
    // let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
    if (this.registartionForm.valid) {
      let payload = data.map(item=>{
        return {
          "materialWeighingId":item.material_weighing_elog_id,
          "quantity":item.quantity,
          "calculatedQuantity":item.calculated_quantity,
          "updatedBy":1
        }
      })
      console.log('data',payload)
      this.weighingElogAPI.updateMaterialWeighingElogNew(payload).subscribe({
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Stoppage?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "materialWeighingId": item.materialWeighingId,
      }

      this.weighingElogAPI.deleteMaterialWeighingElogNew(payload).subscribe({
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
