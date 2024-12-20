import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { FormulaApiService } from '../../service/formula-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import * as moment from 'moment';

@Component({
  selector: 'app-formula',
  templateUrl: './formula.component.html',
  styleUrl: './formula.component.scss'
})
export class FormulaComponent implements OnInit {

  registartionForm: FormGroup;
  registartionForm1: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  addFormVisible = false;
  filterColumn: any;
  sectionMasterList: any;
  plantMasterList: any;
  defaultFromDateMoment = moment().format();
  bookingDate = new Date(this.defaultFromDateMoment)
  maxDate = new Date();
  materialMasterList: any;
  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Classification', def: 'classification' },
    { label: 'Tag Description', def: 'tag_description' },
    { label: 'Tag Formula', def: 'tag_formula' },
    { label: 'IsActive', def: 'is_active' },
    { label: 'IsUtility', def: 'is_utility' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private formulaAPI: FormulaApiService,
    private plantAPI: PlantApiService,
    private sectionApi: SectionApiService,
  ) {
  }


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
      bookingDate: ['', [
        Validators.required,
      ]],
      plantId: ['', [
        Validators.required
      ]],
      // lineId: ['', [
      //   Validators.nullValidator
      // ]],
      sectionId: ['', [
        Validators.required
      ]],
    });
    this.registartionForm1 = this.fb.group({
      sectionId:['', [
        Validators.required,
      ]],
      tagFormula: ['', [
        Validators.required,
      ]],
      tagDescription: ['', [
        Validators.required
      ]],
      isActive: [false, [Validators.nullValidator]]
    });
  }

  get f() {
    return this.registartionForm.controls;
  }

  get f1() {
    return this.registartionForm1.controls;
  }

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  
  // ----------------------------NetworkCall------------------------

  getMaster() {
    this.plantAPI.getAllPlant().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
        console.log('plantMasterList',this.plantMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    });

    this.sectionApi.getAllSectionMaster().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        // this.sectionMasterList = resultData;
        this.sectionMasterList = resultData.filter(function (el) {
          return el.section_id >= 1 &&
                 el.section_id <= 5
        });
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
        "plantId": this.registartionForm.value.plantId,
        "sectionId": this.registartionForm.value.sectionId,
      }
      this.formulaAPI.getAllFormula(payload).subscribe({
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
    this.editableId = editRow.formula_id;
    this.addFormVisible = true;
    console.log('editRow',editRow);
    this.registartionForm1.setValue({
      "sectionId": editRow.fk_section_id,
      "tagDescription": editRow.tag_description,
      "tagFormula": editRow.tag_formula,
      isActive: editRow.is_active == 1 ? true : false,
    })

  }

  editData() {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm1.valid) {
      let payload = {
        "formulaId" : this.editableId,
        "tagFormula":this.registartionForm1.value.tagFormula,
        "tagDescription":this.registartionForm1.value.tagDescription,
        "isActive":this.registartionForm1.value.isActive,
        "updatedBy":1
      }
      this.formulaAPI.updateFormula(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.addFormVisible = false;
          this.getData();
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

}
