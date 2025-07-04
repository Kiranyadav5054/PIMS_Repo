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
import { CommunicationService } from '../../service/communication.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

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
  fromMaterialMasterList: any;
  destMaterialMasterList: any;
  moveTypeList:any;
  filteredList:any;
  searchText: string = '';
  resourceMasterList: any;
  fromStorageLocationList:any;
  destStorageLocationList:any;
  migoQuantity:any;
  migoDetails:any;
  migoDetailsFlag:boolean=false;
  costCenterList:any;
  bookingDate:Date = new Date(); //= moment(new Date()).format('DD-MM-YY');
  defaultDocumentDateMoment = moment().format();
  docDate = new Date(this.defaultDocumentDateMoment);
  // docDate: Date = new Date();//= moment(new Date()).format('DD-MM-YY');
  maxDate = new Date();
  mtypeId:any;
  cost_center:any;
  currentDate:any;
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Posting Date', def: 'migo_posting_date' },
    { label: 'Document Date', def: 'document_date' },
    { label: 'Material Slip', def: 'migo_gr_gislip_no' },
    { label: 'Header Text', def: 'migo_header_txn' },
    { label: 'Movement Type', def: 'migo_move_type' },
    { label: 'Plant', def: 'plant_code' },
    { label: 'Material', def: 'material_code' },
    { label: 'Storage Location', def: 'migo_storage_location' },
    { label: 'Destination Plant', def: 'move_plant_code' },
    { label: 'Destination Material', def: 'move_material_code' },
    { label: 'Destination Storage Location', def: 'move_storage_location' },
    { label: 'Cost Center', def: 'migo_cost_center' },
    { label: 'Quantity', def: 'migo_entry_quantity' },
    { label: 'Item Text', def: 'migo_item_text' },
    { label: 'GR Rcpt', def: 'migo_gr_receipt' },
    { label: 'GL Account', def: 'migo_gl_account' },
    { label: 'SAP Response', def: 'response_number' },
    // { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  showMessageDialog = false;
  concatMessage: any;
  successMessageNumber: any = [0,186,188,191,193];

  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private migoAPI: MigoApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private communicationService: CommunicationService,
    private datePipe:DatePipe,
    private globalService:GlobalSharedService
  ) {
    console.log(this.moveTypeList)
  }

   
  ngOnInit(): void {
    this.uom = 'TO';
    this.moveTypeList = [{id:'201',name:'201'},{id:'309',name:'309'},{id:'501',name:'501'},{id:'502',name:'502'},{id:'512',name:'512'}];
    // this.costCenterList = [{id:'1',name:'1302178300'},{id:'2',name:'1302178311'}]
    this.filteredList = [...this.moveTypeList];

    this.getMaster();
    this.initForm();
    // let postingDate = moment(new Date(this.bookingDate)).format('YYYY-MM-DD')
    this.getData();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });

  }

  filterMoveType() {
    this.filteredList = this.moveTypeList.filter(item =>
      item?.id?.includes(this.searchText) || item?.name?.includes(this.searchText)
    );
  }


  initForm() {
    this.bookingDate.setDate(this.bookingDate.getDate() - 1);
    this.registartionForm = this.fb.group({
      bookingDate: ['', [
        Validators.required,
      ]],
      docDate: ['', [
        Validators.required,
      ]],
      grGislipno:['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      headerTxt:['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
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
      entryQnt:['', [
        Validators.required
      ]],
      uom:['TO', [
        Validators.required
      ]],
      itemText:['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      grRcpt:['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      glAccount:['', Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)],
    });
    this.updateValidation(['uom']);
    this.registartionForm.get('uom').disable();
    this.registartionForm.get('entryQnt').disable();
    this.registartionForm.get('docDate')?.disable();
    this.currentDate = this.datePipe.transform(new Date(),'dd/MM/yyyy')
  }
  resetForm(){
    let bookingDateTemp:Date = this.bookingDate;
    let docDateTemp = this.docDate;
    let moveTypeTemp = this.registartionForm.value.moveType;
    let plantIdTemp = this.registartionForm.value.plantId;
    let dPlantIdTemp = this.registartionForm.value.dPlantId;
    this.registartionForm.reset();
    this.bookingDate = new Date();
    this.docDate = new Date();
    // this.docDate=new Date(Date.now());
    // this.bookingDate.setDate(this.docDate.getDate() - 1);
    this.bookingDate.setDate(bookingDateTemp.getDate())
    this.docDate.setDate(docDateTemp.getDate())
    this.registartionForm.controls['moveType'].setValue(moveTypeTemp)
    this.registartionForm.controls['plantId'].setValue(plantIdTemp)
    this.registartionForm.controls['dPlantId'].setValue(dPlantIdTemp)
    this.hideShowField(moveTypeTemp)
    this.getData();
  }

  updateValidation(controls){
    controls.map(control=>{
      this.registartionForm.get(control).reset();//controls['costCenter'].reset()
      this.registartionForm.get(control).clearValidators();//201,501
      this.registartionForm.get(control).updateValueAndValidity();
    })
  }
  
  hideShowField(mtypeId){
    this.mtypeId = mtypeId;
    console.log('abc',mtypeId)
    // this.registartionForm.get('dPlantId').validator(null)
    switch(this.mtypeId){
      case '201':
        this.updateValidation(['dPlantId','dMaterialId','dStorageLocation']);
        this.registartionForm.get('glAccount').enable();
        break;
      case '501':
        this.updateValidation(['dPlantId','dMaterialId','dStorageLocation','costCenter']);
        this.registartionForm.get('glAccount').enable();
        break;
      case '309':
        this.updateValidation(['glAccount']);
        this.registartionForm.get('glAccount').disable();
        break;
      case '502':
        this.updateValidation(['dPlantId','dMaterialId','dStorageLocation','costCenter']);
        this.registartionForm.get('glAccount').enable();
        break;
      case '512':
        this.updateValidation(['dPlantId','dMaterialId','dStorageLocation']);
        this.registartionForm.get('glAccount').enable();
        break;
    }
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
    this.plantAPI.getAllPlantByParams({ allAssigned: 1, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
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
        this.fromMaterialMasterList = resultData;
        this.destMaterialMasterList = resultData;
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
  getMaterial(plantId,fromOrDestMaterial) {
    let payload = {
      "fk_plant_id": plantId,
      // "materialControl": 2
    }

    this.migoAPI.getSfgRawMaterial(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        if(fromOrDestMaterial=='from'){
          this.fromMaterialMasterList = resultData;
        }else{
          this.destMaterialMasterList = resultData;
        }
        console.log('this.materialMasterList',this.fromMaterialMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }
  getMigoCostCenter(plantId='') {
    let payload = {
      "plantId": plantId?plantId:this.registartionForm.value.plantId,
      "momentType" : this.registartionForm.value.moveType || null,
      "materialId" : this.registartionForm.value.materialId || null
    }

    this.migoAPI.getMigoCostCenter(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        this.costCenterList = resultData?resultData:[{cost_center:'1302178300'},{cost_center:'1302178311'}];
        this.cost_center = resultData?.[0]?.cost_center;
          console.log('this.materialMasterList',this.fromMaterialMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }
  
  getStorageLocation(fromOrDestination){
    try {
        let payload = {
          "materialId": fromOrDestination=='from'?this.registartionForm.value.materialId:this.registartionForm.value.dMaterialId,
          "plantId": fromOrDestination=='from'?this.registartionForm.value.plantId:this.registartionForm.value.dPlantId,
          "createdBy":1
        }
    this.migoAPI.getStorageLocation(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        if(fromOrDestination=='from'){
          this.fromStorageLocationList = resultData;
          this.registartionForm.controls['storageLocation'].setValue(resultData?.[0]?.lgort)
        }
        else{
          this.destStorageLocationList = resultData;
          this.registartionForm.controls['dStorageLocation'].setValue(resultData?.[0]?.lgort)
        }
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }
  catch(e){
    console.log(e)
  }
  }
  moveTypeQtyCall(){
    this.getStorageLocation('from')
    if(this.registartionForm.value.moveType!='201'){
      this.getMigoQuantity();
    }
  }
  addItem(migoDetailsEvent){
    this.migoQuantity=migoDetailsEvent.reduce((total, obj) => parseFloat(obj.quantity) + parseFloat(total),0.0)
    this.migoQuantity = Number.parseFloat(this.migoQuantity).toFixed(3);
  }
  getMigoQuantity(){
    try {
      this.migoDetailsFlag = true;
      let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
        let payload = {
          "bookingDate": bookDate,
          "plantId": this.registartionForm.value.plantId,
          "cost_center":this.registartionForm.value.moveType=='201' || this.registartionForm.value.moveType=='309' || this.registartionForm.value.moveType=='512' ?this.registartionForm.value.costCenter:null,
          "moveType":this.registartionForm.value.moveType,
          "materialId":this.registartionForm.value.materialId,
        }
    this.migoAPI.getMigoQuantity(payload).subscribe({
      next: (res) => {
        this.updateValidation(['entryQnt']);
        let resultData = res['result']['allRecord'];
        this.migoQuantity = res['result']['totalCalculation']
        let plant_code = res['result']['plant_code']

        this.migoDetails = resultData;
        this.uom = resultData?.[0]?.['uom']
        this.migoDetails.map(item=>{
          item['migo_posting_date'] = bookDate
          item['plant_code']=plant_code;
        })
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }
  catch(e){
    console.log(e)
  }
  }



  getData() {
    try {
      // if(!postingDate){
        let postingDate = moment(new Date(this.bookingDate)).format('YYYY-MM-DD')
        // let postingDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
      // }
      this.migoAPI.getAllMigo({postingDate:postingDate}).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
          this.dataSource.map(item=>{
            item.migo_posting_date = moment(new Date(item.migo_posting_date)).format('DD-MM-YYYY')
            item.document_date = moment(new Date(item.document_date)).format('DD-MM-YYYY')
          })
          this.dataSource.filter(item=>item.migo_posting_date == this.bookingDate)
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

  // prepareFormEdit(editRow) {
  //   this.editableId = editRow.material_weighing_elog_id;
  //   console.log('editRow',editRow);
  //   // this.bookingDate = new Date(editRow.posting_date);
  //   this.registartionForm.setValue({
  //     "bookingDate":'',
  //     "plantId": editRow.fk_plant_id,
  //     "cost_center": editRow.fk_section_id,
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
    if (this.migoQuantity > 0) {
      this.addData();
    } else {
      this.dialog.warningDialog('A negative quantity cannot be sent to SAP.');
    }
    // }
    // else {
    //   this.editData(data);
    // }
  }

  addData() {
    try {
      let bookDate = moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD')
      let docuDate = moment(this.registartionForm.value.docDate).format('YYYY-MM-DD')
      console.log('this.registartionForm',this.registartionForm.value)
      this.registartionForm.markAllAsTouched();
      let sectionID = this.registartionForm.value.costCenter;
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
            "entryQnt": this.registartionForm.value.entryQnt?this.registartionForm.value.entryQnt:this.migoQuantity,
            "itemText":this.registartionForm.value.itemText,
            "grRcpt":this.registartionForm.value.grRcpt,
            "moveMat":this.registartionForm.value.dMaterialId?this.registartionForm.value.dMaterialId:0,
            "movePlant":this.registartionForm.value.dPlantId?this.registartionForm.value.dPlantId:0,
            "moveStloc":this.registartionForm.value.dStorageLocation,
            "costcenter":this.registartionForm.value.costCenter?this.registartionForm.value.costCenter:'',
            "glAccount":this.registartionForm.value.glAccount?this.registartionForm.value.glAccount:'',
            "migoDetails":this.migoDetails,
            // "fk_section_id":this.sectionId
          // }]
        }
        console.log(payload)
        
        this.migoAPI.addMigo(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              // this.ngOnInit();
              // this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              // this.resetForm();
              // this.initForm();
              // let postingDate = moment(new Date(this.bookingDate)).format('YYYY-MM-DD')
              // this.getData();
            }
            const sapResponse = res?.result?.['return'];
            this.concatMessage = sapResponse;
            this.showMessageDialog = true;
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
      this.migoDetailsFlag =false;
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
