import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';

@Component({
  selector: 'app-plant-management',
  templateUrl: './plant-management.component.html',
  styleUrl: './plant-management.component.scss'
})
export class PlantManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' }, { label: 'Plant Code', def: '' }, 
    { label: 'Plant Name', def: '' }, { label: 'Location', def: '' }, { label: 'Latitude', def: '' }, 
    { label: 'Longitude', def: '' },{ label: 'Action', def: 'action' }];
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
      plantCode: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      plantName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      plantLocation: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      latitude: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      longitude: ['', [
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
        this.loading = false;
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.editableId = editRow.id;

    this.registartionForm.setValue({
     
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
