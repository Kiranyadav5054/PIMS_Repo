import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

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
  @ViewChild('filter') filter!: ElementRef;
  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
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


  // ----------------------------NetworkCall------------------------

  getUnits() {
    try {
      this.loading = true;
      this.httpService.getCall(APIConstant.getUnits).subscribe(res => {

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
        let payload = {
          "unitName": this.registartionForm.value.unitName,
          "isActive": this.registartionForm.value.isActive
        }

        this.httpService.postMethod(APIConstant.addUnit, payload).subscribe(response => {
          this.registartionForm.reset();
          this.getUnits();
          this.dialog.successDialog("Unit Added Successfully.")
        }, err => {
          console.log("Add Unit API error ", err);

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
      let payload = {
        "unitId": this.editableId,
        "unitName": this.registartionForm.value.unitName,
        "isActive": this.registartionForm.value.isActive
      }

      this.httpService.putMethod(APIConstant.updateUnit, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.getUnits();
        this.dialog.successDialog("Unit Updated Successfully.")

      }, err => {
        console.log("edit Unit API error ", err);

      })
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
      let payload = {
        "unitId": item.unit_id,
      }

      this.httpService.deleteMethod(APIConstant.deleteUnit, payload).subscribe(response => {
        this.getUnits();
        this.dialog.successDialog("Unit Deleted Successfully.")

      }, err => {
        console.log("delete API error ", err);

      })
    }
    catch (err) {
      console.log("delete Error ", err);

    }
  }
}
