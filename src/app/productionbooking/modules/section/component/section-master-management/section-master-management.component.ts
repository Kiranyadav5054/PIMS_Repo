import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { SectionApiService } from '../../service/section-api.service';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';

@Component({
  selector: 'app-section-master-management',
  templateUrl: './section-master-management.component.html',
  styleUrl: './section-master-management.component.scss'
})
export class SectionMasterManagementComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  locationList: any;

  plantList: any;
  sectionTypeList: any;


  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Section Master Name', def: 'section_name' },
    { label: 'Section Master Description', def: 'section_desc' },
    { label: 'Section Type Name', def: 'section_type_name' },
    { label: 'Status', def: 'status' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private sectionApi: SectionApiService,
    private plantAPI: PlantApiService,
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
      sectionName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator,
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ]],
      sectionDescription: ['', [
        Validators.required,
        Validators.maxLength(64),
        Validators.minLength(2),
        Validators.pattern(/^[a-zA-Z0-9\s]+$/),
      ]],
      fkSectionTypeId: ['', [
        Validators.required
      ]],
      // fkPlantId: ['', [
      //   Validators.required
      // ]],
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
        this.plantList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    })

    this.sectionApi.getAllSectionType().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.sectionTypeList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getData() {
    try {
      let payload = {
        isMaster:1
      }
      this.sectionApi.getAllSectionMasterParams(payload).subscribe({//getAllSectionMaster
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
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
    this.editableId = editRow.section_id;


    this.registartionForm.setValue({
      sectionName: editRow.section_name,
      sectionDescription: editRow.section_desc,
      fkSectionTypeId: editRow.fk_section_type_id,
      // fkPlantId: editRow.fk_plant_id,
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
          "sectionName": this.registartionForm.value.sectionName,
          "sectionDesc": this.registartionForm.value.sectionDescription,
          "fkSectionTypeId": this.registartionForm.value.fkSectionTypeId,
          // "fkPlantId": this.registartionForm.value.fkPlantId,
          "isActive": this.registartionForm.value.isActive,
        }

        this.sectionApi.addSectionMaster(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.getData();
              this.formVisibleState();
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
        "sectionId": this.editableId,
        "sectionName": this.registartionForm.value.sectionName,
        "sectionDesc": this.registartionForm.value.sectionDescription,
        "fkSectionTypeId": this.registartionForm.value.fkSectionTypeId,
        // "fkPlantId": this.registartionForm.value.fkPlantId,
        "isActive": this.registartionForm.value.isActive,

      }

      this.sectionApi.updateSectionMaster(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          this.formVisibleState();
          this.dialog.successDialog(GlobalConstants.editSuccess)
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Section.", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "sectionId": item.section_id,
      }

      this.sectionApi.deleteSectionMaster(payload).subscribe({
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

