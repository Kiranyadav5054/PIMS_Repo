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
  @ViewChildren(OutputDetailsComponent) dataFromOutputDetails: QueryList<OutputDetailsComponent>;
  @ViewChildren(PowerConsumptionDetailsComponent) dataFromPowerConsuption: QueryList<PowerConsumptionDetailsComponent>;
  @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;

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
currentDate: any;
  storageLocation: any;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private plantAPI: PlantApiService,
    private sectionAPI: SectionApiService,
    private resourcenAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private communicationService: CommunicationService,
    private datePipe : DatePipe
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
  this.currentDate = this.datePipe.transform(new Date(),'dd/MM/yyyy');
  this.uom = "TO"

  
  }

  

  getSAPDataFromChild() {
    let materialFeederData = this.dataFromMaterialFeeder.map(data => data.returnDataToBooking());
    let componentConsuptionData = this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
    let outputDetailsData = this.dataFromOutputDetails.map(data => data.returnDataToBooking());
    let powerConsuptionData = this.dataFromPowerConsuption.map(data => data.returnDataToBooking());

    let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());


    let componentDetails = Array();

    const productionVer = this.registartionForm.value.productionVersion;
    const storageLocation = this.registartionForm.value.storageLocation;

    let components = componentConsuptionData?.[0]?.data;
    let bom_and_material_match = componentConsuptionData?.[0]?.componentMatchingWithWeighing;
    for (let i = 0; i < components?.length; i++) {
      const data = components[i];
      componentDetails.push({
        // "material": this.registartionForm.value.materialId?.['material_code'],
        // "storageLocation": this.registartionForm.value.storageLocation,
        // "productionLine": productionDetailsData?.[0]?.workCenter,
        "componentMaterial": data?.material,
        "componentQty": data?.finalQuantity,
        "confirmQty": data?.tobeConsumed,
        "compStorageLocation": data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
        "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
        // "runningHours": productionDetailsData?.[0]?.runHr,
      })
    }

    if(this.isActive==='ADVANCE_BOOKING'){
      let sapPayload = {
        "postingDate": moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
        "documentDate": moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
        "headerDesp": this.registartionForm.value.header,
        "plant": this.registartionForm.value.plantId,
        "planningPlant": this.registartionForm.value.plantId,
        "storageLocation": storageLocation,
        "compPlant": this.registartionForm.value.plantId,
        "productionVersion": productionVer?.production_version_id,
        "backflushType": this.isActive,
        // "details": componentDetails
        "materialId": this.registartionForm.value.materialId?.['material_id'],
        "material" : this.registartionForm.value.materialId?.['material_code'],
        "runningHours" : productionDetailsData?.[0]?.runHr,
        "productionQty" : productionDetailsData?.[0]?.WrittenProduction,
        "workCenter" : productionDetailsData?.[0]?.workCenter,
        "sectionId" : this.section
      }
      console.log("payload send to ", sapPayload);
  
      this.sendDataTOSAP(sapPayload);
    }else if(this.isActive === 'COMPONENT_BLACKFLUSH'){

      if (bom_and_material_match) {
        let sapPayload = {
          "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
          "documentDate": moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
          "headerDesp": this.registartionForm.value.header,
          "plant": this.registartionForm.value.plantId,
          "planningPlant": this.registartionForm.value.plantId,
          "storageLocation": storageLocation,
          "compPlant": this.registartionForm.value.plantId,
          "productionVersion": productionVer?.production_version_id,
          "backflushType": this.isActive,
          // "details": componentDetails
          "materialId": this.registartionForm.value.materialId?.['material_id'],
          "material" : this.registartionForm.value.materialId?.['material_code'],
          "runningHours" : this.componentFlush.runHrs,
          "productionQty" : this.componentFlush.prodQty.dry,
          "workCenter" : this.workCenterCompBckFlush,
          "sectionId" : this.section,
          "dayAdvanceBookQty" :this.componentFlush.totalQuantity,
          "details": componentDetails
        }
        this.sendDataTOSAP(sapPayload);
      }
      else {
        this.dialog.infoDialog("Please check and correct BOM material.");
      }

    }else if(this.isActive === 'ACTIVITY_BLACKFLUSH'){
      let sapPayload = {
        "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        "documentDate": moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
        "headerDesp": this.registartionForm.value.header,
        "plant": this.registartionForm.value.plantId,
        "planningPlant": this.registartionForm.value.plantId,
        "storageLocation": storageLocation,
        "compPlant": this.registartionForm.value.plantId,
        "productionVersion": productionVer?.production_version_id,
        "backflushType": this.isActive,
      // "details": componentDetails
        "materialId": this.registartionForm.value.materialId?.['material_id'],
        "material" : this.registartionForm.value.materialId?.['material_code'],
        "runningHours" : this.activityFlush.runHrsOfDay.toFixed(3),
        "productionQty" : this.activityFlush.prodQty,
        "workCenter" : productionDetailsData?.[0]?.workCenter,
        "sectionId" : this.section
      }
      
      this.sendDataTOSAP(sapPayload);
    }


   
    // console.log("SAP PAYLOAD", sapPayload);
  }


  sendDataTOSAP(payload) {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      if(this.isActive==='ADVANCE_BOOKING'){
        this.httpService.postMethod(APIConstant.sendCementToSAP, payload).subscribe(res => {
          this.getBookingDetails()
          this.dialog.successDialog("Data Send.")
          const sapResponse = res?.['result']?.['return'];
          let arr=[]
          sapResponse.forEach(element => {
           if(this.successMessageNumber.includes(element.number)){
            arr.push(element);
           }
          });

         if(arr.length == 0){
          this.concatMessage = sapResponse;
         }else{
          this.concatMessage = arr;
         }
         
          this.showMessageDialog = true;
          this.reset()
          this.communicationService.clearData();
  
        }, err => {
          this.dialog.warningDialog(GlobalConstants.apiError);
          console.log("sendDataTOSAP", err);
  
        });
      }else if(this.isActive==='ACTIVITY_BLACKFLUSH'){
        if(payload.runningHours > 24){
          this.dialog.warningDialog("The total running hrs is more than 24");
        }else{
          this.httpService.postMethod(APIConstant.sendActDataToSAP, payload).subscribe(res => {
            this.getBookingDetails()
            this.dialog.successDialog("Data Send.")
            const sapResponse = res?.['result']?.['return'];
            let arr=[]
            sapResponse.forEach(element => {
             if(this.successMessageNumber.includes(element.number)){
              arr.push(element);
             }
            });
  
           if(arr.length == 0){
            this.concatMessage = sapResponse;
           }else{
            this.concatMessage = arr;
           }
            this.showMessageDialog = true;
            this.reset();
            this.communicationService.clearData();
    
          }, err => {
            this.dialog.warningDialog(GlobalConstants.apiError);
            console.log("sendDataTOSAP", err);
    
          });
        }
       

      }else if(this.isActive==='COMPONENT_BLACKFLUSH'){
        if(payload.runningHours > 24){
          this.dialog.warningDialog("The total running hrs is more than 24");
        }else{
          this.httpService.postMethod(APIConstant.sendCompDataToSAP, payload).subscribe(res => {
            this.getBookingDetails()
            this.dialog.successDialog("Data Send.")
            const sapResponse = res?.['result']?.['return'];
    
            let arr=[]
            sapResponse.forEach(element => {
             if(this.successMessageNumber.includes(element.number)){
              arr.push(element);
             }
            });
  
           if(arr.length == 0){
            this.concatMessage = sapResponse;
           }else{
            this.concatMessage = arr;
           }
            this.showMessageDialog = true;
            this.reset();
            let result = {}
            this.communicationService.sendbookingDetails(result);
          }, err => {
            this.dialog.warningDialog(GlobalConstants.apiError);
            console.log("sendDataTOSAP", err);
    
          });
        }
        
      }
      
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing);
    }

  }
  reset() {

    if(this.isActive==='ADVANCE_BOOKING'){
      this.registartionForm.controls['header'].reset();
      this.registartionForm.controls['plantId'].reset();
      this.registartionForm.controls['materialId'].reset();
      this.registartionForm.controls['productionVersion'].reset();
      this.registartionForm.controls['storageLocation'].reset();
    }else if(this.isActive==='COMPONENT_BLACKFLUSH'){
      this.registartionForm.controls['header'].reset();
      this.registartionForm.controls['plantId'].reset();
      this.registartionForm.controls['materialId'].reset();
      this.registartionForm.controls['productionVersion'].reset();
      this.registartionForm.controls['storageLocation'].reset();
    }else if(this.isActive==='ACTIVITY_BLACKFLUSH'){
      this.registartionForm.controls['header'].reset();
      this.registartionForm.controls['plantId'].reset();
      this.registartionForm.controls['materialId'].reset();
      this.registartionForm.controls['productionVersion'].reset();
      this.registartionForm.controls['storageLocation'].reset(); 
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
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      plantId: ['', [
        Validators.required
      ]],
      materialId: ['', [
        Validators.required
      ]],
      productionVersion: ['', [
        Validators.required
      ]],
      storageLocation: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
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
    console.log(this.registartionForm.value.bookingDate)
    let productionVersionPayload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      postingDate:  moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD')
    } 

    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionList = res['result']['rows'];
    });
    console.log(this.materialList)
    const data = this.materialList.find(user => user.material_id === this.registartionForm.value.materialId?.['material_id'])
    this.storageLocation=data.storage_location
    this.registartionForm.patchValue({ storageLocation: this.storageLocation.length > 25 ?  this.storageLocation.substring(0, 25) :  this.storageLocation })
  }

  sendWorkCenter(data) {
    this.communicationService.sendWorkCenter(data?.work_ctr)
    this.workCenterCompBckFlush = data?.work_ctr
  }


  getBookingDetails() {

    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      workCenter: this.workCenterCompBckFlush,
      // sectionId: this.registartionForm.value.sectionId,
      sectionId: this.section,
      bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      postingDate: moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
    }

    //this.getProductionVersion();
    this.httpService.getCallByParams(APIConstant.bookingCement, payload).subscribe(res => {

      let result = res['result'];

      if (result?.data?.length == 0) {
        this.dialog.warningDialog(result?.message);
      }
      else {
        //this.uom = result['baseUom']
         result['plantId'] = this.selectedPlant
        result['materialId'] = this.registartionForm.value.materialId?.['material_id']
        this.communicationService.sendbookingDetails(result);
        console.log(result);
      }

    }, err => {
      console.log("Error", err);

    })
  }

  isAllFormSelected(){
    //if(this.registartionForm.valid ){
      console.log("form is valid", )
      if(this.isActive === 'ACTIVITY_BLACKFLUSH'){
        let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
        let payload = {
          plantId: this.selectedPlant,
          materialId: this.registartionForm.value.materialId?.['material_id'],
          sectionId: this.section,
          postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
          documentDate: moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
          workCenter : this.workCenterCompBckFlush
        }
        //console.log('payload for Activity blackflushing', payload);
        if(payload.workCenter!=undefined){
          this.httpService.getCallByParams(APIConstant.getAllProductionData, payload).subscribe(res=>{
            let result = res['result'];
            if (result?.data?.length == 0) {
              this.dialog.warningDialog(result?.message);
            }else{
              //console.log('bdmsccactivity blackflush',result['productionDetails']);
              // let hrs = moment.duration(result?.productionDetails[0]?.itemValue).asHours().toFixed(2);
              // console.log(hrs,'hours in millissceonds');
              //this.communicationService.sendbookingDetails(result);
              // this.activityRunHrs = hrs;
              // this.activityFlush.activityRunHrs = this.activityRunHrs;
              // this.activityFlush.activityProductionQty = result.productionDetails[0].productionQty;
              // this.activityFlush.activityRunHrs = hrs;
              this.activityFlush.activityRunHrs = result?.runningHrs;
              this.activityFlush.prodQty = result?.dayAdvancedBookQty;
              this.activityFlush.componentBackFlushQty = result?.componentBackFlushQty;
              this.activityFlush.runHrsOfDay = ( this.activityFlush?.activityRunHrs / this.activityFlush?.componentBackFlushQty ) * this.activityFlush?.prodQty;
  
              //console.log('activity blackflush', this.runHrs)
            }
          });
        }
      
      }else if(this.isActive === 'COMPONENT_BLACKFLUSH'){
        //console.log(this.registartionForm.value);
        //let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
        let payload = {
          plantId: this.selectedPlant,
          materialId: this.registartionForm.value.materialId?.['material_id'],
          sectionId: this.section,
          postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
          documentDate: moment(this.registartionForm.value.currentDate).format('YYYY-MM-DD'),
          // workCenter : productionDetailsData?.[0]?.workCenter
          workCenter : this.workCenterCompBckFlush
        }
        console.log('payload for Component blackflushing', payload);
        if(payload.workCenter!=undefined){
          this.httpService.getCallByParams(APIConstant.getAllProdData, payload).subscribe(res=>{
            let result = res['result'];
            if (result?.data?.length == 0) {
              this.dialog.warningDialog(result?.message);
            }else{
              let hrs = moment.duration(result?.productionDetails[0]?.itemValue).asHours().toFixed(2);
              this.componentFlush.runHrs = hrs;
                 result['plantId'] = this.selectedPlant
              result['materialId'] = this.registartionForm.value.materialId?.['material_id']
              this.communicationService.sendbookingDetails(result);
              // let dataForBooking =  this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
              // let data = dataForBooking?.[0];
              // for(let i =0; i<= data?.length;i++){
              //   const dat = data[i];
                
              // }
              //this.componentFlush.prodQty = dataForBooking?.[0]
              //console.log('Data for booking ', dataForBooking?.[0]);
              //this.communicationService.sendToProductionQtySubject.subscribe((data)=>)
              this.communicationService.sendToProductionQtySubject.subscribe((productionQty: any) => {
                this.componentFlush.prodQty = productionQty;
              })
              this.componentFlush.totalQuantity = result.dayAdvanceBookQuantity;
              // this.elogComponent = result.eLog;
              // this.powerConsumptionComp = result.powerComponent;
              // this.componentConsumptionDetails = result.componentDetails;

              
       
              console.log('component Flush production qty',this.componentFlush.prodQty);  
              
             
            }
          });
        }
       
      }
      
    // }else{
    //   console.log("invalid form")
    // }
  }

  isSelected(event: any) {
    //throw new Error('Method not implemented.');
    // console.log("event captured",event);
    //this.cementBlackFlushing = event;
    this.isActive = event;

    if(this.isActive=='ACTIVITY_BLACKFLUSH'){

     //this.isAllFormSelected();
     this.registartionForm.patchValue({ header:'', plantId:'', materialId:'', productionVersion:'', storageLocation:'',  })
     this.communicationService.clearData();
     }
    if(this.isActive=='COMPONENT_BLACKFLUSH'){
      this.registartionForm.patchValue({ header:'', plantId:'', materialId:'', productionVersion:'', storageLocation:'',  })

      let result = {}
      this.communicationService.sendbookingDetails(result);
      this.communicationService.clearData();
    }

    if(this.isActive=='ADVANCE_BOOKING'){
      this.registartionForm.patchValue({ header:'', plantId:'', materialId:'', productionVersion:'', storageLocation:'',  })
      //this.isAllFormSelected();
      this.communicationService.clearData();
       
     }
  }
    
  loadHeaderText() {
    let materialCode = this.registartionForm.value.materialId?.['material_code'];
    let bookingDate = '';
    if(this.isActive === 'ADVANCE_BOOKING'){
      bookingDate = moment(this.registartionForm.value.currentDate).format('DD-MM-YYYY');
    }else{
      bookingDate = moment(this.registartionForm.value.bookingDate).format('DD-MM-YYYY');
    }
    if (materialCode && bookingDate) {
      const headerTxt = bookingDate + ' ' + materialCode;
      this.registartionForm.patchValue({ header: headerTxt.length > 25 ? headerTxt.substring(0, 25) : headerTxt })
    }
  }

}
