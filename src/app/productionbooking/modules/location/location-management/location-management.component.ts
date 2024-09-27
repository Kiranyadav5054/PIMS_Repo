import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-location-management',
  templateUrl: './location-management.component.html',
  styleUrl: './location-management.component.scss'
})
export class LocationManagementComponent implements OnInit{

  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Location Name',def:''}, {label:'Location Description',def:''}, {label:'Status',def:'is_active'},{label:'Action',def:'action'} ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getLocation();
    this.initForm();
  }

  initForm() {
    this.registartionForm = this.fb.group({
      locationName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      locationDescription: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      isActive: [false, [Validators.nullValidator]]
    });
  }

  get f() {
    return this.registartionForm.controls;
  }

  clear(table: Table){
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }


  // ----------------------------NetworkCall------------------------

  getLocation() {
    try {
      this.loading = true;
      this.httpService.getCall(APIConstant.getLocation).subscribe(res => {

        let resultData = res['result']['rows'];
        this.loading = false;

        resultData.map((item) => {
          item.status = item.isActive == true ? 'Active' : 'In Active';
        });

        this.dataSource = resultData;

      }, err => {
        this.loading=false;
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    // console.log('editRow',editRow)
    this.editableId = editRow.location_id;

    this.registartionForm.setValue({
      locationName: editRow.location_name,
      locationDescription: editRow.description,
      isActive: editRow.is_active == 1 ? true : false
    })

  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addLocation();
    }
    else {
      this.editLocation();
    }
  }

  addLocation()
  {
    console.log('add location called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "locationName": this.registartionForm.value.locationName,
          "description": this.registartionForm.value.locationDescription,
          "isActive": this.registartionForm.value.isActive
        }

        this.httpService.postMethod(APIConstant.addLocation, payload).subscribe(response => {
          this.registartionForm.reset();
          this.getLocation();
          this.dialog.successDialog("Location Added Successfully.")
        }, err => {
          console.log("Add Location API error ", err);

        })
      }

    }
    catch (err) {
      console.log("Add Location Error ", err);
    }

  }

  editLocation()
  {
    try {
      let payload = {
        "locationId": this.editableId,
        "locationName": this.registartionForm.value.locationName,
        "description": this.registartionForm.value.locationDescription,
        "isActive": this.registartionForm.value.isActive
      }

      this.httpService.putMethod(APIConstant.updateLocation, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.getLocation();
        this.dialog.successDialog("Location Updated Successfully.")

      }, err => {
        console.log("edit Location API error ", err);

      })
    }
    catch (err) {
      console.log("edit Location Error ", err);

    }
  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this location", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "locationId": item.location_id,
      }

      this.httpService.deleteMethod(APIConstant.deleteLocation, payload).subscribe(response => {
        this.getLocation();
        this.dialog.successDialog("Location Deleted Successfully.")

      }, err => {
        console.log("delete API error ", err);

      })
    }
    catch (err) {
      console.log("delete Error ", err);

    }
  }

}
