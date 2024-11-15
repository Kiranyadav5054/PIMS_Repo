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


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private plantAPI: PlantApiService,
    private sectionAPI: SectionApiService,
    private resourcenAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private communicationService: CommunicationService
  ) { 
    this.isActive = "ADVANCE_BOOKING"
  }


  ngOnInit(): void {
    this.initForm();

    this.getMaster();
  //   this.form.statusChanges
  //     .pipe(
  //       filter((status: string) => {console.log(status); return this.form.valid}))
  //     .subscribe(() => this.onFormValid());
  // }

  
  }

  

  getSAPDataFromChild() {
    let materialFeederData = this.dataFromMaterialFeeder.map(data => data.returnDataToBooking());
    let componentConsuptionData = this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
    let componentConsumptionToData = this.dataFromComponentConsumptionToMaterial.map(data => data.returnDataToBooking())
    let outputDetailsData = this.dataFromOutputDetails.map(data => data.returnDataToBooking());
    let powerConsuptionData = this.dataFromPowerConsuption.map(data => data.returnDataToBooking());

    let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
    let productionDetailsToData: any = this.dataFromProductionToMaterialDetails.map(data => data.returnDataToBooking());


    let cementFlushFromMaterial = Array();
    let cementFlushToMaterial = Array();

    const productionVer = this.registartionForm.value.productionVersion;
    const storageLocation = this.registartionForm.value.storageLocation;

    let components = componentConsuptionData?.[0];
    for (let i = 0; i < components?.length; i++) {
      const data = components[i];
      cementFlushFromMaterial.push({
        "material": this.registartionForm.value.materialId?.['material_code'],
        "storageLocation": this.registartionForm.value.storageLocation,
        "productionLine": productionDetailsData?.[0]?.workCenter,
        "componentMaterial": data?.material,
        "componentQty": data?.finalQuantity,
        "confirmQty": data?.tobeConsumed,
        "compStorageLocation": data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
        "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
        "runningHours": productionDetailsData?.[0]?.runHr,
      })
    }

    let componentsTo = componentConsumptionToData?.[0];
    for(let i =0;i < componentsTo?.length;i++){
      const data = componentsTo[i];
      cementFlushToMaterial.push({
        "material":this.registartionForm.value.materiaTolId?.['material_code'],
        "storageLocation": this.registartionForm.value.storageLocation,
        "productionLine":productionDetailsToData?.[0]?.workCenter,
        "componentMaterial":data?.material,
        "componentQty": data?.finalQuantity,
        "confirmQty": data?.tobeConsumed,
        "compStorageLocation":data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
        "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
        "runningHours": productionDetailsToData?.[0]?.runHr
      })
    }
    

    //if(this.isActive==='ADVANCE_BOOKING'){
      let sapPayload = {
        "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        "documentDate": moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        "headerDesp": this.registartionForm.value.header,
        "plant": this.registartionForm.value.plantId,
        "planningPlant": this.registartionForm.value.plantId,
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
        "workCenter" : productionDetailsData?.[0]?.workCenter,
        "sectionId" : this.section,
        "flushingQuantity":this.flushingQty,
        "uom":this.uom,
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
        this.httpService.postMethod(APIConstant.sendAllDataToSAP, payload).subscribe(res => {
          this.dialog.successDialog("Data Send.")
          const sapResponse = res?.['result']?.['return'];
  
          this.concatMessage = sapResponse;
          this.showMessageDialog = true;
          this.registartionForm.reset();
  
        }, err => {
          this.dialog.warningDialog(GlobalConstants.apiError);
          console.log("sendDataTOSAP", err);
  
        });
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
      "materialControl": 2
    }


    this.materialAPI.getAllMaterialParams(payload).subscribe({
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
      materialId: this.registartionForm.value.materialId?.['material_id']
    }

    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionList = res['result']['rows'];
    });
  }
  
  async getProductionVersionToMaterial(){
    let productionVersionPayload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialToId?.['material_id']
    }
    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionToMaterialList = res['result']['rows'];
    });
    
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


  getBookingDetails(data) {

    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      workCenter: data?.work_ctr,
      // sectionId: this.registartionForm.value.sectionId,
      sectionId: this.section,
      bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      postingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
    }

    //this.getProductionVersion();
    this.httpService.getCallByParams(APIConstant.bookingCement, payload).subscribe(res => {

      let result = res['result'];

      if (result?.data?.length == 0) {
        this.dialog.warningDialog(result?.message);
      }
      else {
        this.uom = result['baseUom']
        this.communicationService.sendbookingDetails(result);
        console.log(result);
      }

    }, err => {
      console.log("Error", err);

    })
  }


  isAllFormSelected(){
    let materialData = [];
    materialData.push(this.registartionForm.value.materialId?.['material_id']);
    materialData.push(this.registartionForm.value.materialToId?.['material_id']);
    if(this.registartionForm.controls['materialId'].valid && this.registartionForm.controls['materialToId'].valid){
      this.payloadtoFromMaterial = {
        plantId: this.selectedPlant,
        materialId:JSON.stringify(materialData),
        sectionId: this.section,
        postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        bookingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        workCenter : this.workCenterFromMaterial
      }
    }
    //if(this.registartionForm.controls['materialId'].valid && this.registartionForm.controls['materialToId'].valid){

    if(this.registartionForm.controls['materialId'].valid && this.registartionForm.controls['materialToId'].valid && this.registartionForm.controls['productionVersionToMaterial'].valid && this.registartionForm.controls['flushingQty'].valid) {
      this.httpService.postMethod(APIConstant.getDataFromMaterial, this.payloadtoFromMaterial).subscribe(res=>{
        let result = res['result'];
            if (result?.data?.length == 0) {
              this.dialog.warningDialog(result?.message);
            }else{
              this.uom = result.cementFlushFromMaterial[0].baseUom;
              this.communicationService.sendbookingDetailsFromMaterial( result.cementFlushFromMaterial[0]);
              this.communicationService.sendBookingDetailsToMaterial( result.cementFlushToMaterial[0]);
              this.communicationService.sendbookingDetails(result);
          }
      })
    }
  }
  // isAllFormSelected(){
  //   if(this.registartionForm.valid ){
  //     console.log("form is valid", )
  //     if(this.isActive === 'ACTIVITY_BLACKFLUSH'){
  //       let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
  //       let payload = {
  //         plantId: this.selectedPlant,
  //         materialId: this.registartionForm.value.materialId?.['material_id'],
  //         sectionId: this.section,
  //         postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
  //         documentDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
  //         workCenter : this.workCenterCompBckFlush
  //       }
  //       console.log('payload for Activity blackflushing', payload);
  //       if(payload.workCenter!=undefined){
  //         this.httpService.getCallByParams(APIConstant.getAllProductionData, payload).subscribe(res=>{
  //           let result = res['result'];
  //           if (result?.data?.length == 0) {
  //             this.dialog.warningDialog(result?.message);
  //           }else{
  //             console.log('bdmsccactivity blackflush',result['productionDetails']);
  //             let hrs = moment.duration(result.productionDetails[0].itemValue).hours();
  //             console.log(hrs,'hours in millissceonds');
  //             this.communicationService.sendbookingDetails(result);
  //             this.activityRunHrs = hrs;
  //             this.activityFlush.activityRunHrs = this.activityRunHrs;
  //             this.activityFlush.activityProductionQty = result.productionDetails[0].productionQty;
  //             this.activityFlush.activityRunHrs = hrs;
  //             this.activityFlush.prodQty = result.dayAdvancedBookQty
  //             this.activityFlush.componentBackFlushQty = result.componentBackFlushQty;
  //             this.activityFlush.runHrsOfDay = ( this.activityFlush?.activityRunHrs / this.activityFlush?.componentBackFlushQty ) * this.activityFlush?.prodQty;
  
  //             console.log('activity blackflush', this.runHrs)
  //           }
  //         });
  //       }
      
  //     }else if(this.isActive === 'COMPONENT_BLACKFLUSH'){
  //       console.log(this.registartionForm.value);
  //       let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
  //       let payload = {
  //         plantId: this.selectedPlant,
  //         materialId: this.registartionForm.value.materialId?.['material_id'],
  //         sectionId: this.section,
  //         postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
  //         documentDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
  //         workCenter : productionDetailsData?.[0]?.workCenter
  //         workCenter : this.workCenterCompBckFlush
  //       }
  //       console.log('payload for Component blackflushing', payload);
  //       if(payload.workCenter!=undefined){
  //         this.httpService.getCallByParams(APIConstant.getAllProdData, payload).subscribe(res=>{
  //           let result = res['result'];
  //           if (result?.data?.length == 0) {
  //             this.dialog.warningDialog(result?.message);
  //           }else{
  //             let hrs = moment.duration(result.productionDetails[0].itemValue).hours();
  //             this.componentFlush.runHrs = hrs;
  //             this.communicationService.sendbookingDetails(result);
  //             let dataForBooking =  this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
  //             let data = dataForBooking?.[0];
  //             for(let i =0; i<= data?.length;i++){
  //               const dat = data[i];
                
  //             }
  //             this.componentFlush.prodQty = dataForBooking?.[0]
  //             console.log('Data for booking ', dataForBooking?.[0]);
  //             this.communicationService.sendToProductionQtySubject.subscribe((data)=>)
  //             this.communicationService.sendToProductionQtySubject.subscribe((productionQty: any) => {
  //               this.componentFlush.prodQty = productionQty;
  //             })
  //             this.componentFlush.totalQuantity = result.dayAdvanceBookQuantity;
  //             this.elogComponent = result.eLog;
  //             this.powerConsumptionComp = result.powerComponent;
  //             this.componentConsumptionDetails = result.componentDetails;

              
       
  //             console.log('component Flush production qty',this.componentFlush.prodQty);  
              
             
  //           }
  //         });
  //       }
       
  //     }
      
  //   }else{
  //     console.log("invalid form")
  //   }
  // }

  isSelected(event: any) {
    //throw new Error('Method not implemented.');
    // console.log("event captured",event);
    //this.cementBlackFlushing = event;
    this.isActive = event;

    if(this.isActive=='ACTIVITY_BLACKFLUSH'){

     this.isAllFormSelected();
      
    }
  }
    

}
