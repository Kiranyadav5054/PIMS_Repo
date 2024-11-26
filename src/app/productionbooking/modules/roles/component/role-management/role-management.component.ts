import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuItem } from 'primeng/api';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { RoleApiService } from '../../service/role-api.service';
import { AddRole, DeleteRole, UpdateRole } from '../../model/role.model';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

@Component({
  selector: 'app-role-management',
  templateUrl: './role-management.component.html',
  styleUrl: './role-management.component.scss'
})
export class RoleManagementComponent implements OnInit {

  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [{ label: 'No', def: 'no' }, { label: 'Role Name', def: 'role_name' }, { label: 'Role Description', def: 'description' }, { label: 'Status', def: 'is_active' }, { label: 'Action', def: 'action' }];
  filterColumn: any;
  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  actionMenu !: MenuItem[];

  addFormVisible = false;

  showAccess = false;

  selectedRole:number;

  constructor(private fb: FormBuilder,
    // private httpService: HttpServiceService,
    private dialog: DialogService,
    private roleAPI: RoleApiService
  ) { }


  ngOnInit(): void {
    this.getRoles();
    this.initForm();

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });

    console.log("Filter Column", this.filterColumn);

  }

  initForm() {
    this.registartionForm = this.fb.group({
      roleName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        UsernameValidator.noSpecialCharactersValidator,
        UsernameValidator.noNumbersValidator
      ]],
      roleDescription: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        UsernameValidator.noSpecialCharactersValidator,
        UsernameValidator.noNumbersValidator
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

  getMenu(itemData) {
    this.actionMenu = [{ label: 'Edit', icon: 'fa-plus', command: e => this.prepareFormEdit(itemData) }];
  }

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }

  closeAccessDialog() {
    this.showAccess = false;
  }

  openAccess(data){
    this.showAccess = !this.showAccess
    this.selectedRole = data.role_id;
  }


  // ----------------------------NetworkCall------------------------

 

  getRoles() {
    try {
      this.loading = true;

      this.roleAPI.getAll().subscribe({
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
      })
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.addFormVisible = true;
    this.editableId = editRow.role_id;


    this.registartionForm.setValue({
      roleName: editRow.role_name,
      roleDescription: editRow.description,
      isActive: editRow.is_active == 1 ? true : false
    })

  }

  addEditOperation() {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addRole();
    }
    else {
      this.editRole();
    }
  }

  addRole() {
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload: AddRole = {
          "roleName": this.registartionForm.value.roleName,
          "description": this.registartionForm.value.roleDescription,
          "isActive": this.registartionForm.value.isActive
        }

        this.roleAPI.add(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.registartionForm.reset();
              this.getRoles();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
            }
          },
          error: (err) => {
            console.log(GlobalConstants.apiError, err);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          },
        })
      }
      else {
        this.dialog.warningDialog(GlobalConstants.formFieldMissing)
      }

    }
    catch (err) {
      console.log("Add Role Error ", err);

    }
  }

  editRole() {
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload: UpdateRole = {
          "roleId": this.editableId,
          "roleName": this.registartionForm.value.roleName,
          "description": this.registartionForm.value.roleDescription,
          "isActive": this.registartionForm.value.isActive
        }

        this.roleAPI.update(payload).subscribe({
          next: (res: any) => {

            this.editableId = null;
            this.registartionForm.reset();
            this.getRoles();

            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.dialog.successDialog(GlobalConstants.editSuccess);
              this.formVisibleState();
            }
          },
          error: (err) => {
            console.log(GlobalConstants.apiError, err);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          },
        })
      }
      else {
        this.dialog.warningDialog(GlobalConstants.formFieldMissing)
      }
    }
    catch (err) {
      console.log("edit Role Error ", err);

    }
  }


  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this role", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload: DeleteRole = {
        "roleId": item.role_id,
      }

      this.roleAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getRoles();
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
