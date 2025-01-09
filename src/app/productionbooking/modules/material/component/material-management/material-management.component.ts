import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { MaterialApiService } from '../../service/material-api.service';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { DeleteResource } from '../../../resource/model/resource.model';

@Component({
  selector: 'app-material-management',
  templateUrl: './material-management.component.html',
  styleUrl: './material-management.component.scss'
})
export class MaterialManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  plantMasterList: any;
  materialTypeList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Display Name', def: 'display_name' },
    { label: 'Material Code', def: 'material_code' },
    { label: 'Material Type', def: 'material_type_name' },
    { label: 'Material Description', def: 'material_description' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private materialAPI: MaterialApiService,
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
      plantId: ['', [
        Validators.required
      ]],
      materialCode: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      materialDescription: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      materialType: ['', [
        Validators.required,
      ]],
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

  }


  getData() {
    try {
      let payload = {
        isMaster:1
      }
      this.materialAPI.getAllMaterialParams(payload).subscribe({//getAllMaterial
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });

      this.materialAPI.getMaterialType().subscribe({
        next: (res) => {
          let resultData = res['result'];
          this.materialTypeList = resultData;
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
    this.editableId = editRow.material_id;


    this.registartionForm.setValue({
      materialCode: editRow.material_code,
      materialType: editRow.material_type_id,
      materialDescription: editRow.material_description,
      plantId: editRow.fk_plant_id,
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
          "materialCode": this.registartionForm.value.materialCode,
          "materialDescription": this.registartionForm.value.materialDescription,
          "plantId": this.registartionForm.value.plantId,
          "materialTypeId": this.registartionForm.value.materialType,
          "isActive": this.registartionForm.value.isActive,
        }

        this.materialAPI.addMaterial(payload).subscribe({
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
        "materialId": this.editableId,
        "materialCode": this.registartionForm.value.materialCode,
        "materialDescription": this.registartionForm.value.materialDescription,
        "plantId": this.registartionForm.value.plantId,
        "materialTypeId": this.registartionForm.value.materialType,
        "isActive": this.registartionForm.value.isActive,

      }

      this.materialAPI.updateMaterial(payload).subscribe({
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
    this.dialog.confirmDialog("Confirm", "You want to delete Material", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "materialId": item.material_id,
      }

      this.materialAPI.deleteMaterial(payload).subscribe({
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
