import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../service/resource-api.service';
// import { UnitApiService } from '../../../unit/service/unit-api.service';
import { AddResource, DeleteResource, UpdateResource } from '../../model/resource.model';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';

@Component({
  selector: 'app-resource-management',
  templateUrl: './resource-management.component.html',
  styleUrl: './resource-management.component.scss'
})
export class ResourceManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  locationList: any;

  sectionMasterList: any;
  resourceTypeList:any;
  plantMasterList: any;
  lineMasterList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Resource Name', def: 'resource_name' },
    { label: 'Work Center', def: 'sap_work_center' },
    { label: 'Cost Center', def: 'sap_cost_center' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant', def: 'display_name' },
    { label: 'Section Master', def: 'section_name' },
    // { label: 'Section Type', def: 'section_type_name' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Resource Type', def: 'resource_type_name' },
    { label: 'Manual/Auto', def: 'is_manual' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private lineAPI: LineApiService,
    private plantAPI: PlantApiService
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
      resourceName: ['', [
        Validators.required,
        Validators.maxLength(100),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ]],
      sapWorkCenter: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ]],
      sapCostCenter: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ]],
      fkSectionId: ['', [
        Validators.required
      ]],
      fkPlantId: ['', [
        Validators.required
      ]],
      fkLineId: ['', [
        Validators.required,
        Validators.nullValidator
      ]],
      resourceTypeId:['', [
        Validators.required
      ]],
      isManual: [true, [Validators.nullValidator]],
      isActive: [true, [Validators.nullValidator]]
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

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }


  getMaster() {

    this.plantAPI.getAllPlant().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    });

    this.sectionApi.getAllSectionMaster().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.sectionMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });

    this.resourceAPI.getAllResourceType().subscribe({
      next: (res) => {
        let resultData = res['result'];
        this.resourceTypeList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getLine(plantId) {
    let payload = {
      fk_plant_id: plantId
    }
    this.lineAPI.getAllParam(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }


  getData() {
    try {
      let payload = {
        isMaster:1
      }
      this.resourceAPI.getAllResourceParams(payload).subscribe({ //getAllResource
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
    this.editableId = editRow.resource_id;

    this.getLine(editRow.fk_plant_id)
    this.registartionForm.setValue({
      resourceName: editRow.resource_name,
      sapWorkCenter: editRow.sap_work_center,
      sapCostCenter: editRow.sap_cost_center,
      fkSectionId: editRow.fk_section_id,
      fkPlantId: editRow.fk_plant_id,
      fkLineId: editRow.fk_line_id,
      resourceTypeId:editRow.resource_type_id,
      isManual: editRow.is_manual == 1 ? true : false,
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
          "resourceName": this.registartionForm.value.resourceName,
          "sapWorkCenter": this.registartionForm.value.sapWorkCenter,
          "sapCostCenter": this.registartionForm.value.sapCostCenter,
          "fkSectionId": this.registartionForm.value.fkSectionId,
          "fkPlantId": this.registartionForm.value.fkPlantId,
          "fkLineId": this.registartionForm.value.fkLineId,
          "ResourceType": this.registartionForm.value.resourceTypeId,
          "isManual": this.registartionForm.value.isManual,
          "isActive": this.registartionForm.value.isActive,
        }

        this.resourceAPI.addResource(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
              this.getData();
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
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      let payload = {
        "resourceId": this.editableId,
        "resourceName": this.registartionForm.value.resourceName,
        "sapWorkCenter": this.registartionForm.value.sapWorkCenter,
        "sapCostCenter": this.registartionForm.value.sapCostCenter,
        "fkSectionId": this.registartionForm.value.fkSectionId,
        "fkPlantId": this.registartionForm.value.fkPlantId,
        "fkLineId": this.registartionForm.value.fkLineId,
        "ResourceType": this.registartionForm.value.resourceTypeId,
        "isManual": this.registartionForm.value.isManual,
        "isActive": this.registartionForm.value.isActive,

      }

      this.resourceAPI.updateResource(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.formVisibleState();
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Resource", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload: DeleteResource = {
        "resourceId": item.resource_id,
      }

      this.resourceAPI.deleteResource(payload).subscribe({
        next: (res: any) => {
          this.dialog.successDialog(GlobalConstants.deleteSuccess);
          this.getData();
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

