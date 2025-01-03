import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../service/plant-api.service';

@Component({
  selector: 'app-plant-management',
  templateUrl: './plant-management.component.html',
  styleUrl: './plant-management.component.scss'
})
export class PlantManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  locationList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Name', def: 'plant_name' },
    { label: 'Display Name', def: 'display_name' },
    // { label: 'Business Unit Code', def: 'business_unit_code' },
    { label: 'Region', def: 'location_name' },
    { label: 'Latitude', def: 'latitude' },
    { label: 'Longitude', def: 'longitude' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,public plantAPI:PlantApiService
  ) { }


  ngOnInit(): void {
    this.getData();
    this.getLocations();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      plantName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        UsernameValidator.noSpecialCharactersValidator,
        UsernameValidator.noNumbersValidator
      ]],
      plantCode: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
      ]],
      displayName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        UsernameValidator.noSpecialCharactersValidator,
        UsernameValidator.noNumbersValidator
      ]],
      locationId: ['', [
        Validators.required,

      ]],
      latitude: ['', [
        this.latitudeValidator
      ]],
      longitude: ['', [
        this.longitudeValidator
      ]],
      isActive: [true, [Validators.nullValidator]]
    });
  }

  get f() {
    return this.registartionForm.controls;
  }
  latitudeValidator(control: any) { 
    const value = control.value; 
    if(value === '' || value==null) { 
      return null; // Return null if the field is empty (optional)
    }
    const regex = /^-?([1-8]?[0-9](\.\d{1,6})?|90(\.0{1,6})?)$/; // Validates latitude with up to 6 decimal places 
    if (!regex.test(value)) { 
    return { 'invalidLatitude': true };
    }
    return null;
  }
  longitudeValidator(control: any) { 
    const value = control.value; 
    if(value === '' || value==null) { 
      return null; // Return null if the field is empty (optional)
    }
    const regex = /^-?((1[0-7][0-9]|[1-9]?[0-9])(\.\d{1,6})?|180(\.0{1,6})?)$/; // Validates longitude with up to 6 decimal places 
    if (!regex.test(value)) { 
    return { 'invalidLongitude': true }; 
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }

  getLocations() {
    try {
      this.httpService.getCall(APIConstant.getLocation).subscribe(res => {

        let resultData = res['result']['rows'];
        this.locationList = resultData;

      }, err => {
      });
    }
    catch (err) {

    }
  }

  getData() {
    //changes for active inactive only for master
    //getAllPlant to getAllPlantByParamsUser
    this.plantAPI.getAllPlantByParamsUser().subscribe({//getAllPlant
      next: (res) => {
        let resultData = res['result']['rows'];
        this.dataSource = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })
  }

  prepareFormEdit(editRow) {
    this.addFormVisible = true;
    this.editableId = editRow.plant_id;


    this.registartionForm.setValue({
      plantName: editRow.plant_name,
      plantCode: editRow.plant_code,
      displayName: editRow.display_name,
      // businessUnitCode: editRow.business_unit_code,
      locationId: editRow.fk_location_id,
      latitude: editRow.latitude,
      longitude: editRow.longitude,
      isActive: editRow.is_active == 1 ? true : false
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
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "plantName": this.registartionForm.value.plantName,
          "plantCode": this.registartionForm.value.plantCode,
          "displayName": this.registartionForm.value.displayName,
          // "businessUnitCode": this.registartionForm.value.businessUnitCode,
          "locationId": this.registartionForm.value.locationId,
          "latitude": this.registartionForm.value.latitude,
          "longitude": this.registartionForm.value.longitude,
          "isActive": this.registartionForm.value.isActive,
        }

        this.httpService.postMethod(APIConstant.addPlant, payload).subscribe(response => {

          if (response?.result?.message) {
            this.dialog.warningDialog(response?.result?.message);
            if (response?.result?.rowDeleted == 1) {
              this.reviewuserFromDelete(response?.result?.rowId);
            }
          }
          else {
            this.registartionForm.reset();
            this.getData();
            this.formVisibleState();
            this.dialog.successDialog(GlobalConstants.addSuccess);
          }

        }, err => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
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
    if (this.registartionForm.valid) {
      let payload = {
        "plantId": this.editableId,
        "plantName": this.registartionForm.value.plantName,
        "plantCode": this.registartionForm.value.plantCode,
        "displayName": this.registartionForm.value.displayName,
        // "businessUnitCode": this.registartionForm.value.businessUnitCode,
        "locationId": this.registartionForm.value.locationId,
        "latitude": this.registartionForm.value.latitude,
        "longitude": this.registartionForm.value.longitude,
        "isActive": this.registartionForm.value.isActive,

      }

      this.httpService.putMethod(APIConstant.updatePlant, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.getData();
        this.formVisibleState();
        this.dialog.successDialog(GlobalConstants.editSuccess)
      }, err => {
        this.dialog.warningDialog("Oops! Something went wrong.")
        console.log(GlobalConstants.apiError, err);

      })
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing)
    }

  }

  reviewuserFromDelete(item) {
    this.dialog.confirmDialog("Confirm", "Plant is already deleted from the system, Do you want to continue", () => {
      this.editableId = item;
      this.editData();
    });
  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this plant", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "plantId": item.plant_id,
      }

      this.httpService.deleteMethod(APIConstant.deletePlant, payload).subscribe(response => {
        this.getData();
        this.dialog.successDialog(GlobalConstants.deleteSuccess);

      }, err => {
        this.dialog.successDialog(GlobalConstants.somethingWentWrong);
        console.log(GlobalConstants.apiError, err);

      })
    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);

    }
  }

}
