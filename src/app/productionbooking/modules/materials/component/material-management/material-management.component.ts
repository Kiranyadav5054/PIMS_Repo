import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { DialogService } from 'primeng/dynamicdialog';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-material-management',
  templateUrl: './material-management.component.html',
  styleUrl: './material-management.component.scss'
})
export class MaterialsManagementComponent {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;



  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Material Code', def: 'material_code' },
    { label: 'Material Description', def: 'description' },
    { label: 'Display Name', def: 'display_name' },
    // { label: 'Business Unit Code', def: 'business_unit_code' },
    { label: 'Location', def: 'location_name' },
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
    this.getData();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      materialDescription: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      materialCode: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
      ]],
      plantCode: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
      ]],
      plantDisplayName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      // businessUnitCode: ['', [
      //   Validators.required,
      //   Validators.maxLength(32),
      //   Validators.minLength(2),
      //   UsernameValidator.noWhitespaceValidator
      // ]],
      materialType: ['', [
        Validators.required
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

  getData() {
    try {
      this.httpService.getCall(APIConstant.getMaterials).subscribe(res => {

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
    this.editableId = editRow.material_id;


    this.registartionForm.setValue({
      materialDescription: editRow.material_description,
      materialCode: editRow.material_code,
      plantCode: editRow.plant_code,
      plantDisplayName: editRow.display_name,
      // businessUnitCode: editRow.business_unit_code,
      materialType: editRow.material_type,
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
          "materialDescription": this.registartionForm.value.materialDescription,
          "materialCode": this.registartionForm.value.materialCode,
          "plantCode": this.registartionForm.value.plantCode,
          "plantDisplayName": this.registartionForm.value.plantDisplayName,
          // "businessUnitCode": this.registartionForm.value.businessUnitCode,
          "materialType": this.registartionForm.value.materialType,
          "isActive": this.registartionForm.value.isActive,

        }

        this.httpService.postMethod(APIConstant.addMaterial, payload).subscribe(response => {

          if (response?.result?.message) {
            this.dialog.warningDialog(response?.result?.message)
          }
          else {
            this.registartionForm.reset();
            this.getData();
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
        "materialId": this.editableId,
        "materialDescription": this.registartionForm.value.materialDescription,
        "materialCode": this.registartionForm.value.materialCode,
        "plantCode": this.registartionForm.value.plantCode,
        "plantDisplayName": this.registartionForm.value.plantDisplayName,
        // "businessUnitCode": this.registartionForm.value.businessUnitCode,
        "materialType": this.registartionForm.value.materialType,
        "isActive": this.registartionForm.value.isActive,

      }

      this.httpService.putMethod(APIConstant.updateMaterial, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.getData();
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

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this material", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "materialId": item.material_id,
      }

      this.httpService.deleteMethod(APIConstant.deleteMaterial, payload).subscribe(response => {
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
