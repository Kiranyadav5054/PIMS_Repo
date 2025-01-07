import { Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { PlantApiService } from '../../../../../plants/service/plant-api.service';
import { RoleApiService } from '../../../../../roles/service/role-api.service';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { SectionApiService } from '../../../../../section/service/section-api.service';
import { ResourceApiService } from '../../../../../resource/service/resource-api.service';
import { MaterialApiService } from '../../../../../material/service/material-api.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { every, filter, Subject } from 'rxjs';
import * as moment from 'moment';
import { CommunicationService } from '../../service/communication.service';
//import { SectionConstant } from '../../../../service/section.constant';

import { ELogsComponent } from '../e-logs/e-logs.component';
import { ComponentConsumptionDetailsComponent } from '../component-consumption-details/component-consumption-details.component';
import { OutputDetailsComponent } from '../output-details/output-details.component';
import { PowerConsumptionDetailsComponent } from '../power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from '../production-details/production-details.component';
import { SectionConstant } from 'src/app/productionbooking/modules/booking/service/section.constant';
import { ComponentConsumptionDetailsToMaterialComponent } from '../component-consumption-details-to-material/component-consumption-details-to-material.component';
import { ProductionToMaterialComponent } from '../production-to-material/production-to-material.component';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-booking-management-cement-mill',
  templateUrl: './booking-management.component.html',
  styleUrl: './booking-management.component.scss'
})
export class BookingManagementComponent implements OnInit {


  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;


  plantList: any;
  sectionList: any;
  materialList: any;
  resourceList: any;
  bomVerison: any;
  locationList: any;

  plantIdForMappingList: any;

  selectedRole: any;
  toselectedRole:any

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  selectedPlant: any;
  selectedSection: any;

  private destroy$ = new Subject<void>();

  section = SectionConstant.CEMENTMILL;

  uom: any;

  defaultBookingDateMoment = moment().subtract(1, 'days').format();
  defaultDocumentDateMoment = moment().subtract(1, 'days').format();

  defaultBookingDate = new Date(this.defaultBookingDateMoment);
  defaultDocumentDate = new Date(this.defaultDocumentDateMoment);

  maxDate = new Date();

  productionList: any;

  @ViewChildren(ELogsComponent) dataFromMaterialFeeder: QueryList<ELogsComponent>;
  @ViewChildren(ComponentConsumptionDetailsComponent) dataFromComponentConsuption: QueryList<ComponentConsumptionDetailsComponent>;
  @ViewChildren(ComponentConsumptionDetailsToMaterialComponent) dataFromComponentConsumptionToMaterial: QueryList<ComponentConsumptionDetailsToMaterialComponent>;
  @ViewChildren(OutputDetailsComponent) dataFromOutputDetails: QueryList<OutputDetailsComponent>;
  @ViewChildren(PowerConsumptionDetailsComponent) dataFromPowerConsuption: QueryList<PowerConsumptionDetailsComponent>;
  @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;
  @ViewChildren(ProductionToMaterialComponent) dataFromProductionToMaterialDetails : QueryList<ProductionToMaterialComponent>

  showMessageDialog = false;
  concatMessage: any;
  successMessageNumber: any = [0,186,188,191,193,190];
compBlackflush: any;
actBlackflush: any;
advBooking: any;
isActive: any;
cementBlackFlushing:any;

//rrunHrs in case of activity blackflushing

activityFlush:any = {}
componentFlush:any = {};
elogComponent:any = {};
powerConsumptionComp:any = {};
componentConsumptionDetails:any = {};


activityRunHrs:any;
workCenterCompBckFlush:any;
  productionToMaterialList: any;
  materialToList: any;
flushing_qty: any;
flushingQty: any;
  workCenterFromMaterial: any;
  workCenterTomaterial: any;
  cementFromMaterial: any;
  cementToMaterial: any;
  payloadtoFromMaterial: { plantId: any; materialId: string; sectionId: SectionConstant; postingDate: string; bookingDate: string; workCenter: any; };
//minDate: Date= new Date();
currentDate: any;
  showMessageToDialog: boolean;
  concatToMessage: any;
  fromStorageLocation: any;
  storageToLocation: any;

  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private plantAPI: PlantApiService,
    private sectionAPI: SectionApiService,
    private resourcenAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private communicationService: CommunicationService,
    private datePipe: DatePipe 
  ) { 
    this.isActive = "ADVANCE_BOOKING"
  }


  ngOnInit(): void {
    this.initForm();
    this.uom = "TO"

    this.getMaster();
  //   this.form.statusChanges
  //     .pipe(
  //       filter((status: string) => {console.log(status); return this.form.valid}))
  //     .subscribe(() => this.onFormValid());
  // }
  this.currentDate = this.datePipe.transform(new Date(),'dd/MM/yyyy')

  
  }

  

  getSAPDataFromChild() {
    let materialFeederData = this.dataFromMaterialFeeder.map(data => data.returnDataToBooking());
    let componentConsuptionData = this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
    let componentConsumptionToData = this.dataFromComponentConsumptionToMaterial.map(data => data.returnDataToBooking())
    let outputDetailsData = this.dataFromOutputDetails.map(data => data.returnDataToBooking());
    let powerConsuptionData = this.dataFromPowerConsuption.map(data => data.returnDataToBooking());

    let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
    let productionDetailsToData: any = this.dataFromProductionToMaterialDetails.map(data => data.returnDataToBooking());


    let cementFlushFromMaterial = {
      details:[]
    };
    let details = Array();
    let cementFlushToMaterial = {
      details:[]
    };

    const productionVer = this.registartionForm.value.productionVersion;
    const storageLocation = this.registartionForm.value.storageLocation;

    let components = componentConsuptionData?.[0]?.data;
    let isMixVaildated = componentConsuptionData?.[0]?.isMixVaildated;

    for (let i = 0; i < components?.length; i++) {
      const data = components[i];
      //let details = {};
      cementFlushFromMaterial.details.push({
        "material": this.registartionForm.value.materialId?.['material_code'],
        "storageLocation": this.registartionForm.value.storageLocation,
        "productionLine": productionDetailsData?.[0]?.workCenter,
        "componentMaterial": data?.material,
        //"componentQty": data?.finalQuantity,
        //"confirmQty": data?.tobeConsumed,
        "componentQty": data?.tobeConsumed,
        "confirmQty":productionDetailsData?.[0]?.fromProdQtyPostFlush,
        "compStorageLocation": data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
        "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
        "runningHours": productionDetailsData?.[0]?.runHr,
      })
    }
    
    

    let componentsTo = componentConsumptionToData?.[0];
    for(let i =0;i < componentsTo?.length;i++){
      const data = componentsTo[i];
      cementFlushToMaterial.details.push({
        "material":this.registartionForm.value.materialToId?.['material_code'],
        "storageLocation": this.registartionForm.value.storageLocation,
        "productionLine":productionDetailsToData?.[0]?.workCenter,
        "componentMaterial":data?.material,
        //"componentQty": data?.finalQuantity,
        // "confirmQty": data?.tobeConsumed,
        "componentQty":data?.tobeConsumed,
        "confirmQty":productionDetailsToData?.[0]?.toProdQtyPostFlush,
        "compStorageLocation":data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
        "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
        "runningHours": productionDetailsToData?.[0]?.runHr
      })
    }
    

    //if(this.isActive==='ADVANCE_BOOKING'){
      let sapPayload = {
        "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        "documentDate": moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
        "headerDesp": this.registartionForm.value.header,
        "plant": this.registartionForm.value.plantId,
        "planningPlant": this.registartionForm.value.plantId,
        "materialSlip": "mat",
        //"storageLocation": storageLocation,
        "compPlant": this.registartionForm.value.plantId,
        //"productionVersion": productionVer?.production_version_id,
        //"backflushType": this.isActive,
        // "details": componentDetails
        "fromMaterialId": this.registartionForm.value.materialId?.['material_id'],
        "fromMaterial" : this.registartionForm.value.materialId?.['material_code'],
        "toMaterialId" :  this.registartionForm.value.materialToId?.['material_id'],
        "toMaterial":this.registartionForm.value.materialToId?.['material_code'],
        //"runningHours" : productionDetailsData?.[0]?.runHr,
        //"productionQty" : productionDetailsData?.[0]?.WrittenProduction,
        "fromWorkCenter" : productionDetailsData?.[0]?.workCenter,
        "toWorkCenter":productionDetailsToData?.[0]?.workCenter,
        "fromProdQtyPostFlush":productionDetailsData?.[0]?.fromProdQtyPostFlush,
        "toProdQtyPostFlush": productionDetailsToData?.[0]?.toProdQtyPostFlush,
        "sectionId" : this.section,
        "flushingQuantity":this.flushingQty,
        "uom":this.uom,
        //"cementFlushFromMaterial":Object.assign({},details),
        "cementFlushFromMaterial":Object.assign({},cementFlushFromMaterial),
        "cementFlushToMaterial":Object.assign({},cementFlushToMaterial)
      }
      //console.log("payload send to ", sapPayload);
  
      this.sendDataTOSAP(sapPayload);
    // }else if(this.isActive === 'COMPONENT_BLACKFLUSH'){
    //   let sapPayload = {
    //     "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
    //     "documentDate": moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
    //     "headerDesp": this.registartionForm.value.header,
    //     "plant": this.registartionForm.value.plantId,
    //     "planningPlant": this.registartionForm.value.plantId,
    //     "storageLocation": storageLocation,
    //     "compPlant": this.registartionForm.value.plantId,
    //     "productionVersion": productionVer?.production_version_id,
    //     "backflushType": this.isActive,
    //     // "details": componentDetails
    //     "materialId": this.registartionForm.value.materialId?.['material_id'],
    //     "material" : this.registartionForm.value.materialId?.['material_code'],
    //     "runningHours" : this.componentFlush.runHrs,
    //     "productionQty" : this.componentFlush.prodQty,
    //     "workCenter" : this.workCenterCompBckFlush,
    //     "sectionId" : this.section,
    //     "dayAdvanceBookQty" :this.componentFlush.totalQuantity,
    //     "details": componentDetails
    //   }
    //   this.sendDataTOSAP(sapPayload);

    // }else if(this.isActive === 'ACTIVITY_BLACKFLUSH'){
    //   let sapPayload = {
    //     "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
    //     "documentDate": moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
    //     "headerDesp": this.registartionForm.value.header,
    //     "plant": this.registartionForm.value.plantId,
    //     "planningPlant": this.registartionForm.value.plantId,
    //     "storageLocation": storageLocation,
    //     "compPlant": this.registartionForm.value.plantId,
    //     "productionVersion": productionVer?.production_version_id,
    //     "backflushType": this.isActive,
    //   // "details": componentDetails
    //     "materialId": this.registartionForm.value.materialId?.['material_id'],
    //     "material" : this.registartionForm.value.materialId?.['material_code'],
    //     "runningHours" : this.activityFlush.runHrsOfDay.toFixed(3),
    //     "productionQty" : this.activityFlush.prodQty,
    //     "workCenter" : productionDetailsData?.[0]?.workCenter,
    //     "sectionId" : this.section
    //   }
      
    //   this.sendDataTOSAP(sapPayload);
    // }


   
    // console.log("SAP PAYLOAD", sapPayload);
  }

  sendDataTOSAP(payload) {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      //if(this.isActive==='ADVANCE_BOOKING'){
      if(payload.fromWorkCenter === payload.toWorkCenter){
        this.httpService.postMethod(APIConstant.sendAllDataToSAP, payload).subscribe(res => {
          this.dialog.successDialog("Data Send.")
          const sapResponse = res?.['result']?.['fromMaterialData']?.['return'];
          console.log('sap response ',sapResponse);
          const sapResponse2 = res?.['result']?.['toMaterialData']?.['return'];
          console.log('sapresonse1',sapResponse,'  sapresonse2 ',sapResponse2);

          const response = [...sapResponse, ...sapResponse2  ];
          console.log('combine response',response);
          //this.concatMessage = response;
          let arr=[]
          response.forEach(element => {
           if(this.successMessageNumber.includes(element.number)){
            arr.push(element);
           }
          });

         if(arr.length == 0){
          this.concatMessage = response;
         }else{
          this.concatMessage = arr;
         }
          this.showMessageDialog = true;

          //const concatToMaterialMessage = sapResponse2;
          //this.showMessageToDialog = true;
          this.concatToMessage = sapResponse2
         
          this.reset();

          let result = {};
          this.communicationService.sendBookingDetailsToMaterial(result);
          this.communicationService.sendbookingDetailsFromMaterial(result);
  
        }, err => {
          this.dialog.warningDialog(GlobalConstants.apiError);
          console.log("sendDataTOSAP", err);
  
        });
      }else{
        this.dialog.warningDialog(GlobalConstants.notSameWorkCenter);
      }
       
      // }else if(this.isActive==='ACTIVITY_BLACKFLUSH'){
      //   this.httpService.postMethod(APIConstant.sendActDataToSAP, payload).subscribe(res => {
      //     this.dialog.successDialog("Data Send.")
      //     const sapResponse = res?.['result']?.['return'];
  
      //     this.concatMessage = sapResponse;
      //     this.showMessageDialog = true;
      //     this.registartionForm.reset();
  
      //   }, err => {
      //     this.dialog.warningDialog(GlobalConstants.apiError);
      //     console.log("sendDataTOSAP", err);
  
      //   });

      // }else if(this.isActive==='COMPONENT_BLACKFLUSH'){
      //   this.httpService.postMethod(APIConstant.sendCompDataToSAP, payload).subscribe(res => {
      //     this.dialog.successDialog("Data Send.")
      //     const sapResponse = res?.['result']?.['return'];
  
      //     this.concatMessage = sapResponse;
      //     this.showMessageDialog = true;
      //     this.registartionForm.reset();
  
      //   }, err => {
      //     this.dialog.warningDialog(GlobalConstants.apiError);
      //     console.log("sendDataTOSAP", err);
  
      //   });
      // } 
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing);
    }

  }
  reset() {
    this.registartionForm.controls['header'].reset();
      this.registartionForm.controls['plantId'].reset();
      this.registartionForm.controls['materialId'].reset();
      this.registartionForm.controls['productionVersion'].reset();
      this.registartionForm.controls['materialToId'].reset();
      this.registartionForm.controls['storageToLocation'].reset();
      this.registartionForm.controls['productionToVersion'].reset();
      this.registartionForm.controls['storageLocation'].reset();
      this.registartionForm.controls['flushingQty'].reset();
  }

  initForm() {


    this.registartionForm = this.fb.group({

      bookingDate: ['', [
        Validators.required
      ]],
      documentDate: ['', [
        Validators.required
      ]],
      header: ['', [
        Validators.required
      ]],
      plantId: ['', [
        Validators.required
      ]],
      // lineId: ['', [
      //   Validators.required
      // ]],
      // sectionId: ['', [
      //   Validators.required
      // ]],
      materialId: ['', [
        Validators.required
      ]],
      materialToId: ['', [
        Validators.required
      ]],
      // resourceId: ['', [
      //   Validators.required
      // ]],
      productionVersion: ['', [
        Validators.required
      ]],
      productionVersionToMaterial:['',[
        Validators.required
      ]],
      storageLocation: ['', [
        Validators.required
      ]],
      flushingQty:['',[
        Validators.required
      ]],
      storageToLocation:['',[
        Validators.required
      ]]
    });

    // this.getBookingDetails();

  }

  get f() {
    return this.registartionForm.controls;
  }

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  getMaster() {
    this.plantAPI.getAllPlant().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })


    this.sectionAPI.getAllSectionMaster().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.sectionList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })

  }

  getMaterial() {
    let payload = {
      "fk_plant_id": this.selectedPlant,
      "materialControl": 2,
      "section_id": this.section,
    }


    this.materialAPI.getAllMaterialBySectionParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.materialList = resultData;
        this.materialToList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }

  getResource() {
    let payload = {
      "fkPlantId": this.selectedPlant,
      "fkSectionId": this.section,
    }
    this.resourcenAPI.getAllResourceParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.resourceList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }

  async getProductionVersion() {
    //Get Production Version
    let productionVersionPayload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      postingDate:  moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD')
    }

    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionList = res['result']['rows'];
    });

    const data = this.materialList.find(user => user.material_id === this.registartionForm.value.materialId?.['material_id'])
    this.fromStorageLocation=data.storage_location
    this.registartionForm.patchValue({ storageLocation: this.fromStorageLocation.length > 25 ?  this.fromStorageLocation.substring(0, 25) :  this.fromStorageLocation })
  }
  
  async getProductionVersionToMaterial(){
    let productionVersionPayload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialToId?.['material_id'],
      postingDate:  moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD')
    }
    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionToMaterialList = res['result']['rows'];
    });

    const data = this.materialToList.find(user => user.material_id === this.registartionForm.value.materialToId?.['material_id'])
    this.storageToLocation=data.storage_location
    this.registartionForm.patchValue({ storageToLocation: this.storageToLocation.length > 25 ?  this.storageToLocation.substring(0, 25) :  this.storageToLocation })
    
  }

  

  sendWorkCenter(data) {
    this.communicationService.sendWorkCenter(data?.work_ctr);
    //this.workCenterCompBckFlush = data?.work_ctr
    this.workCenterFromMaterial = data?.work_ctr;
  }

  sendWorkCenterToMaterial(data) {
    this.communicationService.sendWorkCenterToMaterial(data?.work_ctr);
    //this.workCenterCompBckFlush = data?.work_ctr
    this.workCenterTomaterial = data?.work_ctr;
  }


  getBookingDetails() {

    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      workCenter: this.workCenterTomaterial,
      // sectionId: this.registartionForm.value.sectionId,
      sectionId: this.section,
      bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      postingDate: moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
    }

    this.isAllFormSelected()
    this.isSelectedTo()
  }


  isAllFormSelected(){
    // let materialData = [];
    // materialData.push(this.registartionForm.value.materialId?.['material_id']);
    // materialData.push(this.registartionForm.value.materialToId?.['material_id']);
    //if(this.registartionForm.controls['materialId'].valid && this.registartionForm.controls['materialToId'].valid){
      let payload = {
        plantId: this.selectedPlant,
        materialId:this.registartionForm.value.materialId?.['material_id'],
        sectionId: this.section,
        postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        //documentDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        workCenter : this.workCenterFromMaterial
        
      }
    //}
    //if(this.registartionForm.controls['materialId'].valid && this.registartionForm.controls['materialToId'].valid){

    if(this.registartionForm.controls['materialId'].valid  && this.registartionForm.controls['flushingQty'].valid && this.registartionForm.controls['productionVersion'].valid) {
      this.httpService.getCallByParams(APIConstant.getDataFromMaterial, payload).subscribe(res=>{
        let result = res['result'];
            if (result?.data?.length == 0) {
              this.dialog.warningDialog(result?.message);
            }else{
              //this.communicationService.sendbookingDetails(result);
              this.communicationService.sendbookingDetailsFromMaterial(result);
              //sendBookingDetailsToMaterial
          }
      })
    }
  }

  isSelectedTo() {
    let payload = {
      plantId: this.selectedPlant,
      materialId:this.registartionForm.value.materialToId?.['material_id'],
      sectionId: this.section,
      postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      //documentDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
      workCenter:this.workCenterTomaterial
      
    }
    let dataFromMaterial = this.dataFromProductionDetails.map(data => data.returnDataToBooking());

      if(this.registartionForm.controls['materialToId'].valid  && this.registartionForm.controls['flushingQty'].valid && this.registartionForm.controls['productionVersionToMaterial'].valid){
        if(this.registartionForm.value.materialId?.['material_code']!=this.registartionForm.value.materialToId?.['material_code']){
          this.httpService.getCallByParams(APIConstant.getDataFromMaterial, payload).subscribe(res=>{
            let result = res['result'];
                if (result?.data?.length == 0) {
                  this.dialog.warningDialog(result?.message);
                }else{
                  
                  // console.log("data From material runHrs",dataFromMaterial[0].runHr,"result from api",result);
                  // let runHrsPostFlushing = parseFloat(dataFromMaterial[0]?.runHr);
                  //  //let runHrsToPostFlushing = parseFloat(moment.duration(result?.productionDetails[0]?.itemValue).asHours().toFixed(2));
                  // let runHrsToPostFlushing = 25;

                  // let totalRunHrs = runHrsPostFlushing + runHrsToPostFlushing;
                  // if(totalRunHrs > 24){
                  //   let toTotalRunHrs = 24 - runHrsPostFlushing;
                  //   result.productionDetails[0].itemValue = toTotalRunHrs;
                  // }
                  result.dataFromMaterial = dataFromMaterial;
                  this.communicationService.sendBookingDetailsToMaterial(result);
                  //this.communicationService.sendbookingDetailsFromMaterial(result);
                  //sendBookingDetailsToMaterial
              }
          })
        }else{
          this.dialog.warningDialog('Same Material is not allowed');
        }
       
      }
    }
  

  isSelected(event: any) {
    //throw new Error('Method not implemented.');
    // console.log("event captured",event);
    //this.cementBlackFlushing = event;
    this.isActive = event;

    if(this.isActive=='ACTIVITY_BLACKFLUSH'){

     this.isAllFormSelected();
      
    }
  }

  // loadHeaderText() {
  //   let materialCode = this.registartionForm.value.materialId?.['material_code'];
  //   let bookingDate = moment(this.registartionForm.value.bookingDate).format('DD-MM-YYYY');
  //   if (materialCode && bookingDate) {
  //     const headerTxt = bookingDate + ' ' + materialCode;
  //     this.registartionForm.patchValue({ header: headerTxt.length > 25 ? headerTxt.substring(0, 25) : headerTxt })
  //   }
  // }
  loadHeaderText() {
    let materialCode = this.registartionForm.value.materialId?.['material_code'];
    let bookingDate = moment(this.registartionForm.value.bookingDate).format('DD-MM-YYYY');
    let toMaterialCode = this.registartionForm.value.materialToId?.['material_code'];
    let headerTxt;
    if (materialCode && toMaterialCode) {
       headerTxt =  materialCode+ ' - '+ toMaterialCode;
    }else{
      headerTxt =  materialCode;
    }
 
    this.registartionForm.patchValue({ header: headerTxt.length > 25 ? headerTxt.substring(0, 25) : headerTxt })
  }

 

}
