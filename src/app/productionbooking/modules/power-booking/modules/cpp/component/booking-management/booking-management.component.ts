import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
import { GlobalServiceBookingService } from '../../../../service/global-service-power-booking.service';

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

  uom: any='TO';

  defaultBookingDateMoment = moment().subtract(1, 'days').format();
  defaultDocumentDateMoment = moment().subtract(1, 'days').format();

  defaultBookingDate = new Date(this.defaultBookingDateMoment);
  defaultDocumentDate = new Date(this.defaultDocumentDateMoment);

  maxDate = new Date();

  sectionCrusher = 6;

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
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })

  }

  getResource() {
    let payload = {
      "fkPlantId": this.selectedPlant,
      "fkSectionId": this.sectionCrusher,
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
      materialId: this.registartionForm.value.materialId
    }

    await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
      this.productionList = res['result']['rows'];
    });
  }

  sendWorkCenter(data) {
    this.communicationService.sendWorkCenter(data?.work_ctr)
  }


  async getBookingDetails() {
    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId,
      sectionId: this.sectionCrusher,
      bookingDate: moment(this.registartionForm.value.bookingDate).format('YYYY-MM-DD'),
      postingDate: moment(this.registartionForm.value.documentDate).format('YYYY-MM-DD'),
    }

    this.getProductionVersion();

    this.httpService.getCallByParams(APIConstant.powerBooking, payload).subscribe(res => {

      let result = res['result'];
      console.log('result',result)

      if (result?.data?.length == 0) {
        this.dialog.warningDialog(result?.message);
      }
      else {
        this.uom = result?.powerComponent?.uom
        this.communicationService.sendbookingDetails(result);
      }

    }, err => {
      console.log("Error", err);

    })
  }

  async getPowerBookingDetails() {
    let payload = {
      plantId: this.selectedPlant,
      materialId: this.registartionForm.value.materialId,
      sectionId: this.sectionCrusher,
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

}
