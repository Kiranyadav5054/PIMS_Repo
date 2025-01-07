import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss'
})
export class UserManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  roleList: any;


  // ---------Table Content---------------
  displayedColumns = [{ label: 'No', def: 'no' }, { label: 'Name', def: 'first_name' }, { label: 'Email', def: 'email_id' }, { label: 'Status', def: '' }, { label: 'Action', def: 'action' }];
  // { label: 'Role', def: 'role_name' },
  filterColumn: any;
  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  addFormVisible = false;
  // dialogVisiblity


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getUsers();
    this.getRoles();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      fullname: ['', [
        Validators.required,
        // Validators.maxLength(32),
        // Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      // lastName: ['', [
      //   Validators.required,
      //   Validators.maxLength(32),
      //   Validators.minLength(2),
      //   UsernameValidator.noWhitespaceValidator
      // ]],
      email: ['', [
        Validators.required,
        Validators.email,
        // Validators.maxLength(32),
        // Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      // role: ['', [
      //   Validators.required
      // ]],
      isActive: [true, [Validators.nullValidator]]

    });

    this.registartionForm.get('fullname')?.disable();
    this.registartionForm.get('email')?.disable();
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

  getRoles() {
    try {
      this.httpService.getCall(APIConstant.getRole).subscribe(res => {

        let resultData = res['result']['rows'];
        this.roleList = resultData;

      }, err => {
      });
    }
    catch (err) {

    }
  }

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }

  getUsers() {
    try {
      this.httpService.getCall(APIConstant.getUsers).subscribe(res => {

        let resultData = res['result']['rows'];

        resultData.map((item) => {
          item.status = item.isActive == true ? 'Active' : 'In Active';
        });

        this.dataSource = resultData;

      }, err => {
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.addFormVisible = true;
    this.editableId = editRow.user_id;

    // this.registartionForm.get('role')?.disable(); //This restrict Role to be updated
    this.registartionForm.setValue({
      fullname: editRow.fullname,
      // lastName: editRow.last_name,
      email: editRow.email_id,
      // role: editRow.role_id,
      isActive: editRow.is_active == 1 ? true : false
    })

  }

  addEditOperation() {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addUser();
    }
    else {
      this.editUser();
    }
  }

  addUser() {
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload = {
          "fullname": this.registartionForm.value.fullname,
          // "lastName": this.registartionForm.value.lastName,
          "userName": this.registartionForm.value.fullname,
          "emailId": this.registartionForm.value.email,
          "contactNo": this.registartionForm.value.roleDescription,
          "address": this.registartionForm.value.roleDescription,
          "isActive": this.registartionForm.value.isActive,
          // "roleId": this.registartionForm.value.role,

        }

        this.httpService.postMethod(APIConstant.addUsers, payload).subscribe(response => {
          if (response?.result?.message) {
            this.dialog.warningDialog(response?.result?.message)
            if (response?.result?.rowDeleted == 1) {
              this.reviewuserFromDelete(response?.result?.rowId);
            }
          }
          else {
            this.registartionForm.reset();
            this.getUsers();
            this.formVisibleState();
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

  editUser() {

    this.registartionForm.markAllAsTouched();
    if (this.registartionForm.valid) {
      let payload = {
        "userId": this.editableId,
        "fullname": this.registartionForm.value.fullname,
        // "lastName": this.registartionForm.value.lastName,
        "userName": this.registartionForm.value.fullname,
        "emailId": this.registartionForm.value.email,
        "contactNo": this.registartionForm.value.roleDescription,
        "address": this.registartionForm.value.roleDescription,
        "isActive": this.registartionForm.value.isActive,
        // "roleId": this.registartionForm.value.role,

      }

      this.httpService.putMethod(APIConstant.updateUsers, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.formVisibleState();
        this.getUsers();
        this.dialog.successDialog(GlobalConstants.editSuccess);
        this.registartionForm.get('role')?.enable();  //This Enable the Role Filed
      }, err => {
        this.dialog.warningDialog("Oops! Something went wrong.")
        console.log(GlobalConstants.apiError, err);

      })
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing)
    }

  }

  reviewuserFromDelete(item) {
    this.dialog.confirmDialog("Confirm", "User is already deleted from the system, Do you want to continue", () => {
      // this.delete(item);
      this.editableId = item;
      this.editUser();
    });
  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this user", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "userId": item.user_id,
      }

      this.httpService.deleteMethod(APIConstant.deleteUser, payload).subscribe(response => {
        this.getUsers();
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
