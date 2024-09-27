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
    { label: 'User Name', def: 'display_name' },
    { label: 'User Email', def: 'business_unit_code' },
    { label: 'User Plant Role', def: 'location_id' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = true;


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
      this.httpService.getCall(APIConstant.getPlantsMapping).subscribe(res => {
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
    this.editableId = editRow.plant_id;


    this.registartionForm.setValue({
      userId: editRow.plant_name,
      plantId: editRow.plant_code,
      roleId: editRow.display_name,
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
          this.registartionForm.reset();
          this.getData();
          this.dialog.successDialog(GlobalConstants.addSuccess);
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
        "plantUserMappingId": item.plant_id,
      }

      this.httpService.deleteMethod(APIConstant.deletePlantMapping, payload).subscribe(response => {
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

