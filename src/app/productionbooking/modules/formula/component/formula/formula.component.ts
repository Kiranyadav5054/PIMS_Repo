import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { FormulaApiService } from '../../service/formula-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../formula/service/formula-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';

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
    // { label: 'Plant', def: 'display_name' },
    // { label: 'Line Name', def: 'line_name' },
    // { label: 'Section Name', def: 'section_name' },
    { label: 'Tag Description', def: 'tag_description' },
    { label: 'Tag Formula', def: 'tag_formula' },
    { label: 'Classification', def: 'classification' },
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
    private lineAPI: LineApiService,
    private sectionApi: SectionApiService,
    private resourceAPI: ResourceApiService,
    private materialAPI: MaterialApiService,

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
    });
    // this.bookingDate =new Date(moment(new Date()).subtract(1, 'days').format('DD-MM-YY'));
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
  addEditOperation(){
    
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

  // getLine(plantId) {
  //   let payload = {
  //     fk_plant_id: plantId
  //   }
  //   this.lineAPI.getAllParam(payload).subscribe({
  //     next: (res) => {
  //       let resultData = res['result']['rows'];
  //       this.lineMasterList = resultData;
  //     },
  //     error: (error) => {
  //       console.log(GlobalConstants.apiError, error);
  //       this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
  //     }
  //   });
  // }

  getData() {
    try {
      let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
      let payload = {
        "plantId": this.registartionForm.value.plantId,
        // "fk_line_id": this.registartionForm.value.lineId,
        "sectionId": this.registartionForm.value.sectionId,
        // "elog_date": bookDate,
      }
      this.formulaAPI.getAllFormula(payload).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          let warning = res['message'];
          let warning1 = resultData?.warning;
          let message = resultData?.message;
          this.dataSource = resultData;
          if(warning && warning!='Success'){
            console.log('warning',res['result'],warning)
            this.dialog.warningDialog(warning);
          }else if(warning1){
            this.dialog.warningDialog(message);
          }
          else{
            this.dataSource.map(item=>{
              item.posting_date = moment(new Date(item.elog_date)).format('DD-MM-YYYY')
              if (item['editable']==true) {
                item['isDisabled'] = false;
              }
              else {
                item['isDisabled'] = true;
              }
              item.elog_date = moment(new Date(item.elog_date)).format('DD-MM-YYYY')
              // item['calculated_quantity'] = item.quantity - (item.quantity*item.error/100)
            })
          }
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
    // this.bookingDate = new Date(editRow.posting_date);
    this.registartionForm1.setValue({
      // "bookingDate":'',
      // "plantId": editRow.fk_plant_id,
      "sectionId": editRow.fk_section_id,
      "tagDescription": editRow.tag_description,
      "tagFormula": editRow.tag_formula,
      "isActive": editRow.is_active,
      "classification": editRow.classification,
      "isUtility": editRow.isUtility,
    })

  }
  // addEditOperation(data) {
  //   // if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
  //   //   this.addData();
  //   // }
  //   // else {
  //     this.editData(data);
  //   // }
  // }

  // addData() {
  //   try {
  //     let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
  //     // console.log('this.registartionForm',this.registartionForm)
  //     this.registartionForm.markAllAsTouched();
  //     if (this.registartionForm.valid) {
  //       let payload = {
  //         "plantId": this.registartionForm.value.plantId,
  //         "sectionId": this.registartionForm.value.sectionId,
  //         "resourceId": this.registartionForm.value.resourceId,
  //         "materialId": this.registartionForm.value.materialId,
  //         "quantity": this.registartionForm.value.quantity,
  //         "calculatedQuantity": this.registartionForm.value.cquantity,
  //         "error": this.registartionForm.value.per_error,
  //         "uom": 'TO',
  //         "postingDate":bookDate,
  //       }
  //       // console.log(payload)

  //       this.formulaAPI.addFormula(payload).subscribe({
  //         next: (res: any) => {
  //           if (res?.result?.message) {
  //             this.dialog.warningDialog(res.result.message);
  //           }
  //           else {
  //             this.registartionForm.reset();
  //             this.initForm();
  //             this.dialog.successDialog(GlobalConstants.addSuccess);
  //             this.getData();
  //           }
  //         },
  //         error: (error) => {
  //           // console.log( error?.error?.message);
  //           if(error?.error?.message){
  //             this.dialog.warningDialog(error?.error?.message);
  //           }else{
  //             this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
  //           }
  //         }
  //       });


  //     }
  //     else {
  //       this.dialog.warningDialog(GlobalConstants.formFieldMissing)
  //     }

  //   }
  //   catch (err) {
  //     console.log(GlobalConstants.functionError, err);
  //   }
  // }

  editData(data) {
    this.registartionForm.markAllAsTouched();
    console.log('data--',data)
    // let bookDate = moment(new Date(this.registartionForm.value.bookingDate)).format('YYYY-MM-DD')
    if (this.registartionForm.valid) {
      let payload = data.map(item=>{
        return {
          "siloElogId":item.silo_elog_id,
          "quantity":item.quantity,
          "elogDate":item.elog_date,
          "plantId":item.fk_plant_id,
          "sectionId":item.fk_section_id,
          "updatedBy":1
        }
      })
      console.log('data',payload)
      this.formulaAPI.updateFormula(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          // this.registartionForm.reset();
          // this.initForm();
          // this.getData();
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.dataSource.map(item=>{
            if (item['isDisabled'] == false ) {
              item['isDisabled'] = true;
            }
          })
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
    this.dialog.confirmDialog("Confirm", "You want to delete this Stoppage?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "materialWeighingId": item.materialWeighingId,
      }

      this.formulaAPI.deleteFormula(payload).subscribe({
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
