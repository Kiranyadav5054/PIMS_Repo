import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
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

  roleList:any;


  // ---------Table Content---------------
  displayedColumns = [{ label: 'No', def: 'no' }, { label: 'Name', def: '' }, { label: 'Email', def: '' }, { label: 'Role', def: '' }, { label: 'Status', def: '' }, { label: 'Action', def: 'action' }];
  filterColumn: any;
  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  addFormVisible = true;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getUsers();
    this.initForm();
  }

  initForm() {
    this.registartionForm = this.fb.group({
      firstname: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      lastname: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      email: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      role: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],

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


  // ----------------------------NetworkCall------------------------

  getUsers() {
    try {
      this.loading = true;
      this.httpService.getCall(APIConstant.getUsers).subscribe(res => {

        let resultData = res['result'];
        this.loading = false;

        resultData.map((item) => {
          item.status = item.isActive == true ? 'Active' : 'In Active';
        });

        this.dataSource = resultData;

      }, err => {
        this.loading = false;
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.editableId = editRow.id;

    this.registartionForm.setValue({
      // firstName: editRow.firstname,
      // lastName: editRow.lastname,
      // phoneNumber: editRow.contact,
      //email: editRow.emailid,
      // password: ""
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

  }

  editUser() {

  }

}
