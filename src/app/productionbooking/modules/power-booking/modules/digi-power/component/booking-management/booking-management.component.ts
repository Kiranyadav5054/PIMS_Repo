// import { Component } from '@angular/core';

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
import { Subject } from 'rxjs';
// import { CommunicationService } from '../../service/communication.service';
import { CommunicationService } from '../../service/communication.service';
import * as moment from 'moment';
import { GlobalServiceBookingService } from '../../../../service/global-service-power-booking.service';
import { ELogsComponent } from '../e-logs/e-logs.component';
import { ComponentConsumptionDetailsComponent } from '../component-consumption-details/component-consumption-details.component';
import { PowerConsumptionDetailsComponent } from '../power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from '../production-details/production-details.component';
import { DatePipe } from '@angular/common';
import { LabelConstant } from 'src/app/productionbooking/modules/booking/service/label.constant';


@Component({
  selector: 'app-booking-management',
  templateUrl: './booking-management.component.html',
  styleUrl: './booking-management.component.scss'
})
export class BookingManagementComponent {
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
    productionList: any;
    selectedRole: any;
    dataSource: any;
    workCenter:any;
    loading = false;
    @ViewChild('filter') filter!: ElementRef;
    @ViewChildren(ELogsComponent) dataFromMaterialFeeder: QueryList<ELogsComponent>;
    @ViewChildren(ComponentConsumptionDetailsComponent) dataFromComponentConsuption: QueryList<ComponentConsumptionDetailsComponent>;
    @ViewChildren(PowerConsumptionDetailsComponent) dataFromPowerConsuption: QueryList<PowerConsumptionDetailsComponent>;
    @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;
  
  
    addFormVisible = false;
  
    selectedPlant: any;
    selectedSection: any;
  
    private destroy$ = new Subject<void>();
  
    uom: any='TO';
  
    defaultBookingDateMoment = moment().subtract(1, 'days').format();
    defaultDocumentDateMoment = moment().format();
  
    defaultBookingDate = new Date(this.defaultBookingDateMoment);
    defaultDocumentDate = new Date(this.defaultDocumentDateMoment);
    currentDate:any;
  
    maxDate = new Date();
  
    sectionDG = 18;
    showMessageDialog = false;
    concatMessage: any;
    successMessageNumber: any = [0,186,188,191,193,190];
    sendToSAPDisable:boolean = false;
  
    constructor(private fb: FormBuilder,
      private httpService: HttpServiceService,
      private dialog: DialogService,
      private plantAPI: PlantApiService,
      private sectionAPI: SectionApiService,
      private resourcenAPI: ResourceApiService,
      private materialAPI: MaterialApiService,
      private communicationService: CommunicationService,
      private datePipe:DatePipe,
      private globalBookingService: GlobalServiceBookingService
    ) {
      console.log(this.defaultBookingDateMoment);
      console.log(this.defaultBookingDate);
    }
  
  
    ngOnInit(): void {
      this.initForm();
  
      this.getMaster();
  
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
      // this.currentDate = this.datePipe.transform(new Date(),'dd/MM/yyyy')
      this.registartionForm.get('documentDate').disable();
      this.updateValidation(['documentDate'])
      // this.getBookingDetails();
  
    }
    updateValidation(controls){
      controls.map(control=>{
        // this.registartionForm.get(control).reset();//controls['costCenter'].reset()
        this.registartionForm.get(control).clearValidators();//201,501
        this.registartionForm.get(control).updateValueAndValidity();
      })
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
      }
  
  
      this.materialAPI.getAllMaterialParams(payload).subscribe({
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
        "fkSectionId": this.sectionDG,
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
        postingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD')
      }
  
      await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
        this.productionList = res['result']['rows'];
      });
    }
  
    sendWorkCenter(data) {
      console.log('workcenter cpp',data)
      this.communicationService.sendWorkCenter(data?.work_ctr)
      this.workCenter = data?.work_ctr;
      //this.getBookingDetails();
    }
  
    loadHeaderText() {
      let materialCode = this.registartionForm.value.materialId?.['material_code'];
      let bookingDate = moment(this.registartionForm.value.bookingDate).format('DD-MM-YYYY');
      if (materialCode && bookingDate) {
        const headerTxt = bookingDate + ' ' + materialCode;
        this.registartionForm.patchValue({ header: headerTxt.length > 25 ? headerTxt.substring(0, 25) : headerTxt })
      }
    }
  
    async getBookingDetails() {
      //Set The Storage Location
      this.registartionForm.patchValue({ storageLocation: this.registartionForm.value.materialId?.['storage_location'] })
      this.loadHeaderText();
      // const date =  moment(this.registartionForm.value.documentDate,'dd/mm/yyyy').format('MM-DD-YYYY');
      let payload = {
        plantId: this.selectedPlant,
        materialId: this.registartionForm.value.materialId?.['material_id'],
        sectionId: this.sectionDG,
        bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        postingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        workCenter:this.workCenter?this.workCenter:''
      } 
      //console.log("--",this.registartionForm.value.documentDate)
      // this.getProductionVersion();
  
      this.httpService.getCallByParams(APIConstant.powerBookingDg, payload).subscribe(res => {
  
        let result = res['result'];
        console.log('result',result)
  
        if (result?.data?.length == 0) {
          this.dialog.warningDialog(result?.message);
        }
        else {
          this.uom = result?.powerComponent?.[0]?.uom
          if(result?.productionDetails?.[0]?.productionQuantity<0 || result?.componentDetails?.[0]?.quantity<0
          || result?.componentDetails?.[0]?.quantity<0||result?.powerComponent?.[0]?.quantity<0 ){
            this.sendToSAPDisable  = true;
          }
          this.communicationService.sendbookingDetails(result);
        }
  
      }, err => {
        console.log("Error", err);
      })
    }
  
    async getPowerBookingDetails() {
      let payload = {
        plantId: this.selectedPlant,
        materialId: this.registartionForm.value.materialId?.['material_id'],
        sectionId: this.sectionDG,
        bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        postingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        productionVersion:this.registartionForm.value.productionVersion,
      } 
  
      // this.getProductionVersion();
  
      this.httpService.getCallByParams(APIConstant.powerBooking, payload).subscribe(res => {
  
        let result = res['result'];
        console.log('result',result)
  
        if (result?.data?.length == 0) {
          this.dialog.warningDialog(result?.message);
        }
        else {
          this.uom = result['baseUom']
          this.communicationService.sendbookingDetails(result);
        }
  
      }, err => {
        console.log("Error", err);
      })
    }
  
    async getSAPDataFromChild() {
      let materialFeederData = this.dataFromMaterialFeeder.map(data => data.returnDataToBooking());
      let componentConsuptionData = this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
      let powerConsuptionData = this.dataFromPowerConsuption.map(data => data.returnDataToBooking());
      let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());
  
  
      // console.log("materialFeederData", materialFeederData);
      console.log("componentConsuptionData", componentConsuptionData);
      // console.log("outputDetailsData", outputDetailsData);
      // console.log("powerConsuptionData", powerConsuptionData);
      console.log("productionDetailsData", productionDetailsData);
  
      let componentDetails = Array();
  
      const productionVer = this.registartionForm.value.productionVersion;
  
      // let components = componentConsuptionData?.[0];
      let components = componentConsuptionData?.[0]?.data;
      let bom_and_material_match = componentConsuptionData?.[0]?.componentMatchingWithWeighing;
  
      // if(bom_and_material_match){
      for (let i = 0; i < components?.length; i++) {
        const data = components[i];
        this.workCenter = productionDetailsData?.[0]?.workCenter;
        componentDetails.push({
          "material": this.registartionForm.value.materialId?.['material_code'],
          "storageLocation": this.registartionForm.value.storageLocation,
          "productionLine": productionDetailsData?.[0]?.workCenter,
          "componentMaterial": data?.material,
          "componentQty": data?.tobeConsumed,//finalqty
          "confirmQty": productionDetailsData?.[0]?.calculatedProduction,
          "compStorageLocation": data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
          "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
          "runningHours": productionDetailsData?.[0]?.runHr > 23.98 && productionDetailsData?.[0]?.runHr <= 24 ? 24 : productionDetailsData?.[0]?.runHr,
        })
      }
  
      let sapPayload = {
        "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
        "documentDate": moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
        "headerDesp": this.registartionForm.value.header,
        "plant":this.registartionForm.value.plantId,
        "planningPlant": this.registartionForm.value.plantId,
        "compPlant": this.registartionForm.value.plantId,
        "productionVersion": productionVer?.production_version_id,
        "details": componentDetails,
        // "runningHours":productionDetailsData?.[0]?.runHr?productionDetailsData?.[0]?.runHr:0,
        "runningHours": productionDetailsData?.[0]?.runHr > 23.98 && productionDetailsData?.[0]?.runHr <= 24 ? 24 : productionDetailsData?.[0]?.runHr
        // "productionLine": productionDetailsData?.[0]?.workCenter?productionDetailsData?.[0]?.workCenter:null,
      }
  
      let checkAnyNegative = await this.checkAnyNegative(sapPayload?.details, components);
  
        if (checkAnyNegative) {
          this.sendDataTOSAP(sapPayload);
        }
      // this.sendDataTOSAP(sapPayload);
      // console.log("SAP PAYLOAD", sapPayload);
    // }
    // else {
    //   this.dialog.infoDialog("Please check and correct BOM material.");
    // }
    }
  
    async checkAnyNegative(data, componentData) {
  
      // return false;
      for (const item of data) {
        if (item.componentQty < 0 && item.confirmQty < 0) {
          await this.dialog.infoDialog(LabelConstant.COMPONENT_AND_PRODUCTION_QTY_NEGATIVE);
          return false;
        } else if (item.componentQty < 0) {
          await this.dialog.infoDialog(LabelConstant.COMPONENT_NEGATIVE);
          return false;
        } else if (item.confirmQty < 0) {
          await this.dialog.infoDialog(LabelConstant.PRODUCTION_NEGATIVE);
          return false;
        }
        else if (item.runningHours > 24) {
          await this.dialog.infoDialog(LabelConstant.RUNNING_HRS_IS_GREATER);
          return false;
        }
        else {
          console.log(`${item.componentMaterial}: Both qty and prodqty are non-negative.`);
        }
      }
      if(componentData){
        for (const item of componentData) {
          // if (item?.material != 'POWER-COMMON') {
          const storage = item?.selectedStorage?.clabs;
          const qty = item?.tobeConsumed
          // console.log(storage, " ", qty, "storage < qty", storage < qty);
          if (storage < qty) {
            await this.dialog.infoDialog(LabelConstant.COMP_LESS_STOARGE);
            return false;
          }
          // }
    
        }
      }
      return true;
    }
    sendDataTOSAP(payload) {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        if(payload.runningHours > 24){
          this.dialog.warningDialog("The total running hrs is more than 24");
        }else{
          this.httpService.postMethod(APIConstant.powerBookingDgToSAP, payload).subscribe(res => {
            // if(res?.['result']?.['message']){
            //   this.dialog.warningDialog(res?.['result']?.['message']);
            // }else{
              this.getBookingDetails()
              this.dialog.successDialog("Data Send.")
              const sapResponse = res?.['result']?.['return'];
              // this.concatMessage = sapResponse;
              let arr=[]
              sapResponse.forEach(element => {
                if(this.successMessageNumber.includes(element.number)){arr.push(element);}
              });
              if(arr.length == 0){
                this.concatMessage = sapResponse;
              }else{
                this.concatMessage = arr;
              }
              this.showMessageDialog = true;
            // }
          }, err => {
            this.dialog.warningDialog(GlobalConstants.apiError);
            console.log("sendDataTOSAP", err);
          });
        }
      }
      else {
        console.log('data ,missing')
        this.dialog.warningDialog(GlobalConstants.formFieldMissing);
      }
  
    }
}
