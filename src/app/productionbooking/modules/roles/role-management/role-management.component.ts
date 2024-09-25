import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-role-management',
  templateUrl: './role-management.component.html',
  styleUrl: './role-management.component.scss'
})
export class RoleManagementComponent implements OnInit{

  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Role Name',def:''}, {label:'Role Description',def:''}, {label:'Status',def:'isActive'},{label:'Action',def:'action'} ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getRoles();
    this.initForm();
  }

  initForm() {
    this.registartionForm = this.fb.group({
      roleName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      roleDescription: ['', [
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

  clear(table: Table){
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }


  // ----------------------------NetworkCall------------------------

  getRoles() {
    try {
      this.loading = true;
      this.httpService.getCall("").subscribe(res => {

        let resultData = res['result'];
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
    this.editableId = editRow.id;

    this.registartionForm.setValue({
      // firstName: editRow.firstname,
      // lastName: editRow.lastname,
      // phoneNumber: editRow.contact,
      //email: editRow.emailid,
      // password: ""
    })

  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addRole();
    }
    else {
      this.editRole();
    }
  }

  addRole()
  {
    try
    {
      let payload = {
        // Add Data
      }

      this.httpService.postMethod(APIConstant,payload).subscribe(response=>{

      },err=>{
        console.log("Add role API error " , err);
        
      })
    }
    catch(err){
      console.log("Add Role Error " , err);
      
    }
  }

  editRole()
  {
    try
    {
      let payload = {
        // Add Data
      }

      this.httpService.postMethod(APIConstant,payload).subscribe(response=>{

      },err=>{
        console.log("edit role API error " , err);
        
      })
    }
    catch(err){
      console.log("edit Role Error " , err);
      
    }
  }

}
