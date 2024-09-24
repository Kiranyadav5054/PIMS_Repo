import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-location-management',
  templateUrl: './location-management.component.html',
  styleUrl: './location-management.component.scss'
})
export class LocationManagementComponent implements OnInit{

  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Location Name',def:''}, {label:'Location Description',def:''}, {label:'Status',def:'isActive'},{label:'Action',def:'action'} ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getLocation();
    this.initForm();
  }

  initForm() {
    this.registartionForm = this.fb.group({
      locationName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      locationDescription: ['', [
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

  getLocation() {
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
      this.addLocation();
    }
    else {
      this.editLocation();
    }
  }

  addLocation()
  {

  }

  editLocation()
  {

  }

}
