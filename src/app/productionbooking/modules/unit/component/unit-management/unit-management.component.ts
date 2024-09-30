import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { UnitApiService } from '../../service/unit-api.service';
import { AddUnit, DeleteUnit, UpdateUnit, GetUnit } from '../../model/unit.model';

@Component({
  selector: 'app-unit-management',
  templateUrl: './unit-management.component.html',
  styleUrl: './unit-management.component.scss'
})
export class UnitManagementComponent {
  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Unit Name',def:''}, {label:'Status',def:'is_active'},{label:'Action',def:'action'} ];

  dataSource: any
  loading = false;
  addFormVisible = false;
  @ViewChild('filter') filter!: ElementRef;
  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private unitAPI: UnitApiService
  ) { }


  ngOnInit(): void {
    this.getUnits();
    this.initForm();
  }
  initForm() {
    this.registartionForm = this.fb.group({
      unitName: ['', [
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }
  getUnits() {
    try {
      this.loading = true;
      this.unitAPI.getAll().subscribe({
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
      console.log('Error ',err)
    }
  }

  prepareFormEdit(editRow) {
    // console.log('editRow',editRow)
    this.addFormVisible = true;
    this.editableId = editRow.unit_id;

    this.registartionForm.setValue({
      unitName: editRow.unit_name,
      isActive: editRow.is_active == 1 ? true : false
    })

  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addUnit();
    }
    else {
      this.editUnit();
    }
  }

  addUnit(){
    console.log('Addunit called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload:AddUnit = {
          "unitName": this.registartionForm.value.unitName,
          "isActive": this.registartionForm.value.isActive
        }
        this.unitAPI.add(payload).subscribe({
          next: (res: any) => {
            this.registartionForm.reset();
            this.getUnits();
            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.dialog.successDialog(GlobalConstants.addSuccess);
            }
          },
          error: (err) => {
            console.log(GlobalConstants.apiError, err);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
        })
      }
    }
    catch (err) {
      console.log("Add Unit Error ", err);
    }
  }
  editUnit(){
    console.log('editunit called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
      let payload:UpdateUnit = {
        "unitId": this.editableId,
        "unitName": this.registartionForm.value.unitName,
        "isActive": this.registartionForm.value.isActive
      }
      this.unitAPI.update(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getUnits();
          if (res?.result?.message) {
            this.dialog.warningDialog(res?.result?.message)
          }
          else {
            this.dialog.successDialog(GlobalConstants.editSuccess)
          }
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      })
    }
    }
    catch (err) {
      console.log("edit Unit Error ", err);

    }
  }
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this unit", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload :DeleteUnit = {
        "unitId": item.unit_id,
      }
      this.unitAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getUnits();
          this.dialog.successDialog(GlobalConstants.deleteSuccess)
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      })
    }
    catch (err) {
      console.log("delete Error ", err);

    }
  }
}
