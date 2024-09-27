import { HttpParams } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-plant-mapping',
  templateUrl: './plant-mapping.component.html',
  styleUrl: './plant-mapping.component.scss'
})
export class PlantMappingComponent implements OnInit {
  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  locationList: any;

  userList: any;
  plantList: any;
  roleList: any;


  plantIdForMappingList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Name', def: 'plant_name' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'User Email', def: 'email_id' },
    { label: 'User Plant Role', def: 'role_name' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getMaster();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({

      userId: ['', [
        Validators.required
      ]],
      plantId: ['', [
        Validators.required
      ]],
      roleId: ['', [
        Validators.required
      ]]
    });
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  getMaster() {
    try {
      this.httpService.getCall(APIConstant.getRole).subscribe(res => {
        let resultData = res['result']['rows'];
        this.roleList = resultData;
      }, err => {
      });

      this.httpService.getCall(APIConstant.getUsers).subscribe(res => {
        let resultData = res['result']['rows'];
        this.userList = resultData;
      }, err => {
      });

      this.httpService.getCall(APIConstant.getPlants).subscribe(res => {
        let resultData = res['result']['rows'];
        this.plantList = resultData;
      }, err => {
      });
    }
    catch (err) {

    }
  }

  getData() {
    try {

      this.httpService.getCallByParams(APIConstant.getPlantsMapping, { plantId: this.plantIdForMappingList }).subscribe(res => {
        let resultData = res['result']['rows'];
        this.dataSource = resultData;
      }, err => {
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.addFormVisible = true;
    this.editableId = editRow.plant_user_mapping_id;


    this.registartionForm.setValue({
      userId: editRow.fk_user_id,
      plantId: editRow.fk_plant_id,
      roleId: editRow.fk_role_id,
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
          "userId": this.registartionForm.value.userId,
          "plantId": this.registartionForm.value.plantId,
          "roleId": this.registartionForm.value.roleId,
          "isActive": true
        }

        this.httpService.postMethod(APIConstant.addPlantMapping, payload).subscribe(response => {
          if (response.result.message) {
            this.dialog.warningDialog(response.result.message);
          }
          else {
            this.registartionForm.reset();
            this.dialog.successDialog(GlobalConstants.addSuccess);

            if (this.plantIdForMappingList != undefined || this.plantIdForMappingList != '' || this.plantIdForMappingList != null) {
              this.getData();
            }
          }

        }, err => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        });
      }

    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);
    }
  }

  editData() {
    let payload = {
      "plantUserMappingId": this.editableId,
      "userId": this.registartionForm.value.userId,
      "plantId": this.registartionForm.value.plantId,
      "roleId": this.registartionForm.value.roleId,
      "isActive": true

    }

    this.httpService.putMethod(APIConstant.updatePlantMapping, payload).subscribe(response => {
      this.editableId = null;
      this.registartionForm.reset();
      this.getData();
      this.dialog.successDialog(GlobalConstants.editSuccess)
    }, err => {
      this.dialog.warningDialog("Oops! Something went wrong.")
      console.log(GlobalConstants.apiError, err);

    })
  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this plant", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "plantUserMappingId": item.plant_user_mapping_id,
      }

      this.httpService.deleteMethod(APIConstant.deletePlantMapping, payload).subscribe(response => {
        this.dialog.successDialog(GlobalConstants.deleteSuccess);

        if (this.plantIdForMappingList != undefined || this.plantIdForMappingList != '' || this.plantIdForMappingList != null) {
          this.getData();
        }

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

