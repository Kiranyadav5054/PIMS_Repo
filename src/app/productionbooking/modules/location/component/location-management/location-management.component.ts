import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { LocationApiService } from '../../service/location-api.service';
import { AddLocation, DeleteLocation, UpdateLocation } from '../../model/location.model';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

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
  displayedColumns = [{label:'No',def:'no'},{label:'Region Name',def:'location_name'}, {label:'Region Description',def:'description'}, {label:'Status',def:'is_active'},{label:'Action',def:'action'} ];
  filterColumn:any;
  dataSource: any
  loading = false;
  addFormVisible = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private locationAPI: LocationApiService
  ) { }


  ngOnInit(): void {
    this.getLocation();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      locationName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z\s-]+$/),
      ]],
      locationDescription: ['', [
        Validators.required,
        Validators.maxLength(64),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z\s-]+$/),
      ]],
      isActive: [false, [Validators.nullValidator]]
    });
  }

  regionValidator(control: any) { 
    const value = control.value; 
    const regex = /^[a-zA-Z\s-]+$/; // Only letters, spaces, and hyphens 
    if (value && !regex.test(value)) { 
     return { 'invalidRegion': true }; 
    } 
    return null; 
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }
  getLocation() {
    try {
      this.loading = true;
      this.locationAPI.getAll().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.loading = false;

          resultData.map((item) => {
            item.status = item.is_active == 1 ? 'Active' : 'In Active';
          });
          this.dataSource = resultData;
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
    // console.log('editRow',editRow)
    this.addFormVisible = true;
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
        let payload:AddLocation = {
          "locationName": this.registartionForm.value.locationName,
          "description": this.registartionForm.value.locationDescription,
          "isActive": this.registartionForm.value.isActive
        }
        this.locationAPI.add(payload).subscribe({
          next: (res: any) => {
            this.registartionForm.reset();
            this.getLocation();
            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.dialog.successDialog(GlobalConstants.addSuccess);
            }
            this.formVisibleState();
          },
          error: (err) => {
            console.log(GlobalConstants.apiError, err);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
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
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
      let payload: UpdateLocation= {
        "locationId": this.editableId,
        "locationName": this.registartionForm.value.locationName,
        "description": this.registartionForm.value.locationDescription,
        "isActive": this.registartionForm.value.isActive
      }
      this.locationAPI.update(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getLocation();
          if (res?.result?.message) {
            this.dialog.warningDialog(res?.result?.message)
          }
          else {
            this.dialog.successDialog(GlobalConstants.editSuccess)
          }
          this.formVisibleState();
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      })
      }
    }
    catch (err) {
      console.log("edit Location Error ", err);
    }
  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "Do you want to delete this location", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload: DeleteLocation = {
        "locationId": item.location_id,
      }

      this.locationAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getLocation();
          this.dialog.successDialog(GlobalConstants.deleteSuccess)
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      });
    }
    catch (err) {
      console.log("delete Error ", err);
    }
  }

}
