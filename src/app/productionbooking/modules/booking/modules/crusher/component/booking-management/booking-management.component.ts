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
import { CommunicationService } from '../../service/communication.service';
import * as moment from 'moment';
import { GlobalServiceBookingService } from '../../../../service/global-service-booking.service';
import { SectionConstant } from '../../../../service/section.constant';
import { ELogsComponent } from '../e-logs/e-logs.component';
import { ComponentConsumptionDetailsComponent } from '../component-consumption-details/component-consumption-details.component';
import { OutputDetailsComponent } from '../output-details/output-details.component';
import { PowerConsumptionDetailsComponent } from '../power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from '../production-details/production-details.component';
import { LabelConstant } from '../../../../service/label.constant';

@Component({
  selector: 'app-booking-management-crusher',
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

  productionList: any;

  selectedRole: any;

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  selectedPlant: any;
  selectedSection: any;

  private destroy$ = new Subject<void>();

  uom = '';

  defaultBookingDateMoment = moment().subtract(1, 'days').format();
  defaultDocumentDateMoment = moment().format();

  defaultBookingDate = new Date(this.defaultBookingDateMoment);
  defaultDocumentDate = new Date(this.defaultDocumentDateMoment);

  maxDate = new Date();

  section = SectionConstant.CRUSHER;

  @ViewChildren(ELogsComponent) dataFromMaterialFeeder: QueryList<ELogsComponent>;
  @ViewChildren(ComponentConsumptionDetailsComponent) dataFromComponentConsuption: QueryList<ComponentConsumptionDetailsComponent>;
  @ViewChildren(OutputDetailsComponent) dataFromOutputDetails: QueryList<OutputDetailsComponent>;
  @ViewChildren(PowerConsumptionDetailsComponent) dataFromPowerConsuption: QueryList<PowerConsumptionDetailsComponent>;
  @ViewChildren(ProductionDetailsComponent) dataFromProductionDetails: QueryList<ProductionDetailsComponent>;

  showMessageDialog = false;
  concatMessage: any;
  successMessageNumber: any = [0, 186, 188, 191, 193];

  bookingData: any;
  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private plantAPI: PlantApiService,
    private sectionAPI: SectionApiService,
    private resourcenAPI: ResourceApiService,
    private materialAPI: MaterialApiService,
    private communicationService: CommunicationService,
    private globalBookingService: GlobalServiceBookingService
  ) {
    console.log(this.defaultBookingDateMoment);
    console.log(this.defaultBookingDate);
  }


  ngOnInit(): void {
    this.initForm();

    this.getMaster();
    // this.getBookingDetails();
  }

  async getSAPDataFromChild() {
    let materialFeederData = this.dataFromMaterialFeeder.map(data => data.returnDataToBooking());
    let componentConsuptionData = this.dataFromComponentConsuption.map(data => data.returnDataToBooking());
    let outputDetailsData = this.dataFromOutputDetails.map(data => data.returnDataToBooking());
    let powerConsuptionData = this.dataFromPowerConsuption.map(data => data.returnDataToBooking());
    let productionDetailsData: any = this.dataFromProductionDetails.map(data => data.returnDataToBooking());


    let componentDetails = Array();

    const productionVer = this.registartionForm.value.productionVersion;

    let components = componentConsuptionData?.[0]?.data;
    let bom_and_material_match = componentConsuptionData?.[0]?.componentMatchingWithWeighing;

    let isMixVaildated = componentConsuptionData?.[0]?.isMixVaildated;

    const runHrValidate = productionDetailsData?.[0]?.runHrValidate

    if (this.bookingData?.['isMoistureUploaded'] && this.bookingData?.['isSiloUploaded'] && isMixVaildated && runHrValidate) {
      if (bom_and_material_match) {
        for (let i = 0; i < components?.length; i++) {
          const data = components[i];
          componentDetails.push({
            "material": this.registartionForm.value.materialId?.['material_code'],
            "storageLocation": this.registartionForm.value.storageLocation,
            "productionLine": productionDetailsData?.[0]?.workCenter,
            "componentMaterial": data?.material,
            "componentQty": Number(data?.tobeConsumed),
            "confirmQty": productionDetailsData?.[0]?.calculatedProduction,
            "compStorageLocation": data?.selectedStorage?.lgort ? data?.selectedStorage?.lgort : '',
            "batch": data?.selectedStorage?.charg ? data?.selectedStorage?.charg : '',
            "runningHours": productionDetailsData?.[0]?.runHr > 23.98 && productionDetailsData?.[0]?.runHr <= 24 ? 24 : productionDetailsData?.[0]?.runHr
          })
        }

        let sapPayload = {
          "postingDate": moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
          "documentDate": moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
          "headerDesp": this.registartionForm.value.header,
          "plant": this.registartionForm.value.plantId,
          "planningPlant": this.registartionForm.value.plantId,
          "compPlant": this.registartionForm.value.plantId,
          "productionVersion": productionVer?.production_version_id,
          "deviationPercentage": outputDetailsData?.[0]?.deviation,
          "details": componentDetails
        }

        let checkAnyNegative = await this.checkAnyNegative(sapPayload?.details, components);

        if (checkAnyNegative) {
          this.sendDataTOSAP(sapPayload);
        }
      }
      else {
        this.dialog.infoDialog("Please check and correct BOM material.");
      }
    }
    else {
      const message =
        this.bookingData?.['isMoistureUploaded'] == false ? 'Please upload Moisture Data' :
          this.bookingData?.['isSiloUploaded'] == false ? 'Please upload Silo Data' :
            isMixVaildated == false ? 'Please check the Mix Proportion' :
            runHrValidate == false ? 'Please add value in Run Hrs' :
              'Please check data is missing.';
      this.dialog.infoDialog(message);
    }

    // console.log("SAP PAYLOAD", sapPayload);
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

    return true;
  }


  sendDataTOSAP(payload) {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      this.httpService.postMethod(APIConstant.sendtoSAP, payload).subscribe(res => {
        this.getBookingDetails()
        this.dialog.successDialog("Data Send.")
        const sapResponse = res?.['result']?.['return'];

        this.concatMessage = sapResponse;
        this.showMessageDialog = true;


      }, err => {
        this.dialog.warningDialog(GlobalConstants.apiError);
        console.log("sendDataTOSAP", err);

      });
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
      // resourceId: ['', [
      //   Validators.required
      // ]],
      productionVersion: ['', [
        Validators.required
      ]],
      storageLocation: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]]
    });

    this.registartionForm.get('documentDate')?.disable();

  }

  loadHeaderText() {
    let materialCode = this.registartionForm.value.materialId?.['material_code'];
    let bookingDate = moment(this.registartionForm.value.bookingDate).format('DD-MM-YYYY');
    if (materialCode && bookingDate) {
      const headerTxt = bookingDate + ' ' + materialCode;
      this.registartionForm.patchValue({ header: headerTxt.length > 25 ? headerTxt.substring(0, 25) : headerTxt })
    }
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
      "section_id": this.section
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
    this.communicationService.sendWorkCenter(data?.work_ctr)
  }


  async getBookingDetails() {

    //Set The Storage Location
    this.registartionForm.patchValue({ storageLocation: this.registartionForm.value.materialId?.['storage_location'] })

    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId?.['material_id'],
      workCenter: this.registartionForm.value.productionVersion?.work_ctr,
      sectionId: this.section,
      bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      postingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
    }

    // let payload = {
    //   plantId: 29,
    //   materialId: 51,
    //   sectionId: 1,
    //   bookingDate:"2024-11-01",
    //   postingDate: '2024-11-01',
    // }

    this.bookingData = [];
    if (this.registartionForm.value.materialId?.['material_id'] && this.selectedPlant) {
      this.httpService.getCallByParams(APIConstant.booking, payload).subscribe(res => {

        let result = res['result'];

        if (result?.data?.length == 0) {
          this.dialog.warningDialog(result?.message);
        }
        else {
          this.uom = result['baseUom']
          this.communicationService.sendbookingDetails(result);
          this.bookingData = result;
        }

      }, err => {
        console.log("Error", err);

      })
    }
    else {
      this.dialog.warningDialog("Please select Plant and Material")
    }

  }

}
