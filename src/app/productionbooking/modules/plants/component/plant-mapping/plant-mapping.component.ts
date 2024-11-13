import { HttpParams } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { AddPlantMapping, DeletePlantMapping, GetPlantMapping, UpdatePlantMapping } from '../../model/plant.model';
import { PlantApiService } from '../../service/plant-api.service';
import { RoleApiService } from '../../../roles/service/role-api.service';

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
  userRoleList: any
  selectedRole: any;

  plantIdForMappingList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Name', def: 'plant_name' },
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
    private dialog: DialogService,
    private plantAPI: PlantApiService,
    private roleAPI: RoleApiService
  ) { }


  ngOnInit(): void {
    this.getMaster();
    this.getData();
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

  handleRole(userId) {
    let selectedUser = this.userList.find(user => user.user_id == userId);

    // this.userRoleList = this.roleList.filter(item => {
    //   return item.role_id == selectedUser.role_id
    // })

    // this.selectedRole = this.userRoleList?.[0]?.role_id;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }


  getMaster() {
    try {
      this.roleAPI.getAll().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.roleList = resultData;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
        }
      });

      this.httpService.getCall(APIConstant.getUsers).subscribe(res => {
        let resultData = res['result']['rows'];
        this.userList = resultData;
      }, err => {
      });

      this.plantAPI.getAllPlant().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.plantList = resultData;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
        }
      })
    }
    catch (err) {

    }
  }

  getData() {
    try {

      let payload = {
        // plantId: this.plantIdForMappingList
        plantId: 0
      }

      this.plantAPI.getAllPlantMapping(payload).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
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
    this.addFormVisible = true;
    this.editableId = editRow.plant_user_mapping_id;

    this.handleRole(editRow.fk_user_id);
    
    this.selectedRole = editRow.fk_role_id;

    this.registartionForm.setValue({
      userId: editRow.fk_user_id,
      plantId: editRow.fk_plant_id,
      roleId: editRow.fk_role_id,
    });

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
        let payload: AddPlantMapping = {
          "userId": this.registartionForm.value.userId,
          "plantId": this.registartionForm.value.plantId,
          "roleId": this.registartionForm.value.roleId,
          "isActive": true
        }

        this.plantAPI.addPlantMapping(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
              if (this.plantIdForMappingList != undefined || this.plantIdForMappingList != '' || this.plantIdForMappingList != null) {
                this.getData();
              }
            }
          },
          error: (error) => {
            console.log(GlobalConstants.apiError, error);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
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

    if (this.registartionForm.valid) {
      let payload: UpdatePlantMapping = {
        "plantUserMappingId": this.editableId,
        "userId": this.registartionForm.value.userId,
        "plantId": this.registartionForm.value.plantId,
        "roleId": this.registartionForm.value.roleId,
        "isActive": true

      }

      this.plantAPI.updatePlantMapping(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.formVisibleState();
          this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess)
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing)
    }


  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this mapping", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload: DeletePlantMapping = {
        "plantUserMappingId": item.plant_user_mapping_id,
      }

      this.plantAPI.deletePlantMapping(payload).subscribe({
        next: (res: any) => {
          this.dialog.successDialog(GlobalConstants.deleteSuccess);

          if (this.plantIdForMappingList != undefined || this.plantIdForMappingList != '' || this.plantIdForMappingList != null) {
            this.getData();
          }
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      })
    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);

    }
  }

}

