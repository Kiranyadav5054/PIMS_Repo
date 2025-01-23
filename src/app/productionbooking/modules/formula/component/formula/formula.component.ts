import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { FormulaApiService } from '../../service/formula-api.service';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import * as moment from 'moment';
import { LineApiService } from '../../../line/service/line-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';

@Component({
  selector: 'app-formula',
  templateUrl: './formula.component.html',
  styleUrl: './formula.component.scss'
})
export class FormulaComponent implements OnInit {

  registartionForm: FormGroup;
  registartionForm1: FormGroup;
  registartionForm2: FormGroup;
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
  lineMasterList: any;
  resourceMasterList: any;
  sourceList=[{value:'EMS'},{value:'PROD'}]
  moveTypeList = [{id:'201',name:'201'},{id:'309',name:'309'},{id:'501',name:'501'}];
  formulaTypeList = [{id:'GENERATION',name:'Generation'},{id:'CONSUMPTION',name:'Consumption'},{id:'TRANSFER',name:'Transfer'},{id:'REFERENCE',name:'Reference'}];
  isDisabled: boolean = false;
  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Classification', def: 'classification' },
    { label: 'Formula Type', def: 'formulaType' },
    { label: 'Tag Description', def: 'tag_description' },
    { label: 'Tag Formula', def: 'tag_formula' },
    { label: 'IsActive', def: 'is_active' },
    { label: 'IsUtility', def: 'is_utility' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  saveFormVisible: boolean=false;
  editDataValues: any=[];
updateValues: any=[];


  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private formulaAPI: FormulaApiService,
    private plantAPI: PlantApiService,
    private sectionApi: SectionApiService,
    private lineAPI: LineApiService,
    private materialAPI: MaterialApiService,
    private resourceAPI: ResourceApiService,
  ) {
  }


  ngOnInit(): void {
    this.getMaster();
    this.getData();
    this.initForm();
    this.initSaveForm();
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


  initSaveForm() {
    this.registartionForm2 = this.fb.group({
      fkPlantId: ['', [
        Validators.required
      ]],
      fkLineId: [''],
      fkSectionId: ['', [
        Validators.required
      ]],
      fkResourceId: ['', [
        Validators.required
      ]],
      fkMaterialId: [''],
      source: ['', [
        Validators.required,
      ]],
      classification: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      displayName: ['',Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)],
      costCenter: ['',Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)],
      moveType: [''],
      formulaType:['',[
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      tagFormula: ['', [
        Validators.required,
      ]],
      tagDescription: ['', [
        Validators.required
      ]],
     
      isActive: [true, [Validators.nullValidator]],
      isUtility: [false, [Validators.nullValidator]]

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
    this.registartionForm2.reset();
    this.resetForm()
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

    // this.sectionApi.getAllSectionMaster().subscribe({
    //   next: (res) => {
    //     let resultData = res['result']['rows'];
    //     // this.sectionMasterList = resultData;
    //     this.sectionMasterList = resultData.filter(function (el) {
    //       return el.section_id >= 1 &&
    //              el.section_id <= 5
    //     });
    //   },
    //   error: (error) => {
    //     console.log(GlobalConstants.apiError, error);
    //     this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
    //   }
    // });
    this.sectionApi.getAllSectionMaster().subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.sectionMasterList = resultData;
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
          resultData=resultData.map(item=>{
            if(!item.formula_type){
              return {...item,formulaType : ''}
            }else{
              return {...item,formulaType : item.formula_type}
            }
          })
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
   this.editDataValues=editRow
   console.log(editRow)
     this.editableId = editRow.formula_id;
     this.isDisabled = !this.isDisabled;
    // this.addFormVisible = true;
    // console.log('editRow',editRow);
    // this.registartionForm1.setValue({
    //   "sectionId": editRow.fk_section_id,
    //   "tagDescription": editRow.tag_description,
    //   "tagFormula": editRow.tag_formula,
    //   isActive: editRow.is_active == 1 ? true : false,
    // })
    let plant = this.plantMasterList.find((element) => element.plant_code === editRow.plant_code);
    this.getLine(plant.plant_id)
    this.registartionForm2.value.fkPlantId=plant.plant_id
     this.registartionForm2.value.fkLineId=''
    this.registartionForm2.value.fkSectionId=editRow.fk_section_id
    this.getResource()
  
    this.saveFormVisible=true
    // this.registartionForm2.setValue({
    //   "fkPlantId": plant.plant_id,
    //   "fkLineId": plant.plant_id,
    //   "fkSectionId": editRow.fk_section_id,
    //   "fkResourceId": editRow.fk_resource_id,
    //   "fkMaterialId": editRow.fk_material_id,
    //   "source": editRow.source,
    //   "classification": editRow.classification,
    //   "displayName": editRow.display_name,
    //   "costCenter": editRow.cost_center,
    //   "moveType": editRow.move_type,
    //   "tagFormula": editRow.tag_formula,
    //   "tagDescription": editRow.tag_description,
    //   isUtility: editRow.is_utility == 1 ? true : false,
    //   isActive: editRow.is_active == 1 ? true : false,
    // })
    this.registartionForm2 = new FormGroup({
      fkPlantId: new FormControl({value: plant.plant_id, disabled: true}, Validators.required),
      fkLineId: new FormControl({value: plant.plant_id, disabled: true}),
      fkSectionId: new FormControl({value:editRow.fk_section_id, disabled: true},Validators.required),
      fkResourceId: new FormControl({value: editRow.fk_resource_id, disabled: false},Validators.required),
      fkMaterialId: new FormControl({value: parseFloat(editRow.fk_material_id), disabled: false},Validators.required),
      source: new FormControl({value: editRow.source, disabled: false},Validators.required),
      classification: new FormControl({value: editRow.classification, disabled: false},Validators.required),
      displayName: new FormControl({value:editRow.display_name, disabled: false}),
      costCenter: new FormControl({value: editRow.cost_center, disabled: false}),
      moveType: new FormControl({value: editRow.move_type, disabled: false}),
      formulaType: new FormControl({value: editRow.formulaType, disabled: false}),
      tagFormula: new FormControl({value: editRow.tag_formula, disabled: false},Validators.required),
      tagDescription: new FormControl({value: editRow.tag_description, disabled: false},Validators.required),
      isUtility: new FormControl({value: editRow.is_utility == 1 ? true : false, disabled: false}),
      isActive: new FormControl({value: editRow.is_active == 1 ? true : false, disabled: false}),
    });
   
  }

  editData() {
    this.registartionForm.markAllAsTouched();
    if (this.registartionForm2.valid) {

      if(this.registartionForm2.value.isUtility){
        if( this.registartionForm2.value.costCenter=='' || this.registartionForm2.value.costCenter=='undefined'){
          this.dialog.warningDialog('Please add the Cost Center');
          return false;
        }
       else if(this.registartionForm2.value.displayName=='' || this.registartionForm2.value.displayName=='undefined'){
          this.dialog.warningDialog('Please add the cost center description');
          return false;
        }
        else if(this.registartionForm2.value.moveType=='' || this.registartionForm2.value.moveType=='undefined'){
          this.dialog.warningDialog('Please select movement type');
          return false;
        }
        else if(this.registartionForm2.value.formulaType=='' || this.registartionForm2.value.formulaType=='undefined'){
          this.dialog.warningDialog('Please select formula type');
          return false;
        }
        else if(this.registartionForm2.value.fkMaterialId=='' || this.registartionForm2.value.fkMaterialId=='undefined'){
          this.dialog.warningDialog('Please select material');
          return false;
        }
        else{
          console.log("true")
        }
      }

    let data={
      "fk_resource_id":this.registartionForm2.value.fkResourceId,
      "fk_section_id":this.editDataValues.fk_section_id,
      "source":this.registartionForm2.value.source,
      "tag_description":this.registartionForm2.value.tagDescription,
      "tag_formula":this.registartionForm2.value.tagFormula,
      "is_active":this.registartionForm2.value.isActive,
      "classification":this.registartionForm2.value.classification,
      "is_utility":this.registartionForm2.value.isUtility,
      "cost_center":this.registartionForm2.value.costCenter,
      "move_type":this.registartionForm2.value.moveType,
      "formulaType":this.registartionForm2.value.formulaType,
      "fk_material_id":this.registartionForm2.value.fkMaterialId,
      "display_name":this.registartionForm2.value.displayName}
    

      let payload = {
        "formulaId" : this.editableId,
        "tagFormula":this.registartionForm2.value.tagFormula,
        "tagDescription":this.registartionForm2.value.tagDescription,
        "plantCode":this.editDataValues.plant_code,
        "isActive":this.registartionForm2.value.isActive,
        "updatedBy":1,
        "data": data
      }
      // console.log('payload',payload)
      this.formulaAPI.updateFormula(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.dialog.successDialog(GlobalConstants.editSuccess);
          this.saveFormVisible = false;
          this.resetForm()
         // this.formVisibleStateForSave();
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
    // this.initForm();
  }

  formVisibleStateForSave() {
    this.saveFormVisible = this.saveFormVisible == true ? false : true;
    // this.initForm();
  }

  getLine(plantId) {
    let payload = {
      fk_plant_id: plantId
    }
    this.lineAPI.getAllParam(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });


    this.materialAPI.getAllMaterialParams({ fk_plant_id: plantId }).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.materialMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getResource() {
    let payload = {
      "fkPlantId": this.registartionForm2.value.fkPlantId,
      "fkLineId": this.registartionForm2.value.fkLineId,
      "fkSectionId": this.registartionForm2.value.fkSectionId,
    }
    this.resourceAPI.getAllResourceParams(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.resourceMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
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
      this.registartionForm2.markAllAsTouched();
      if (this.registartionForm2.valid) {

        if(this.registartionForm2.value.isUtility){
          if( this.registartionForm2.value.costCenter=='' || this.registartionForm2.value.costCenter=='undefined'){
            this.dialog.warningDialog('Please add the Cost Center');
            return false;
          }
         else if(this.registartionForm2.value.displayName=='' || this.registartionForm2.value.displayName=='undefined'){
            this.dialog.warningDialog('Please add the cost center description');
            return false;
          }
          else if(this.registartionForm2.value.moveType=='' || this.registartionForm2.value.moveType=='undefined'){
            this.dialog.warningDialog('Please select movement type');
            return false;
          }
          else if(this.registartionForm2.value.formulaType=='' || this.registartionForm2.value.formulaType=='undefined'){
            this.dialog.warningDialog('Please select formula type');
            return false;
          }
          else if(this.registartionForm2.value.fkMaterialId=='' || this.registartionForm2.value.fkMaterialId=='undefined'){
            this.dialog.warningDialog('Please select material');
            return false;
          }
          else{
            console.log("true")
          }
        }


        let plant = this.plantMasterList.find((element) => element.plant_id === this.registartionForm2.value.fkPlantId);
         let payload = {
          "plantCode": plant.plant_code,
          "sectionId": this.registartionForm2.value.fkSectionId,
          "resourceId": this.registartionForm2.value.fkResourceId,
          "materialId": this.registartionForm2.value.fkMaterialId,
          "source": this.registartionForm2.value.source,
          "tagDescription": this.registartionForm2.value.tagDescription,
          "tagFormula": this.registartionForm2.value.tagFormula,
          "classification": this.registartionForm2.value.classification,
          "displayName": this.registartionForm2.value.displayName,
          "costCenter": this.registartionForm2.value.costCenter,
          "moveType": this.registartionForm2.value.moveType,
          "formulaType": this.registartionForm2.value.formulaType,
          "isUtility": this.registartionForm2.value.isUtility,
          "isActive": this.registartionForm2.value.isActive,
        }

        let isValid = this.validateBrackets(this.registartionForm2.value.tagDescription);
        if (!isValid) {
          // Show error message or take other actions
          console.log('Invalid bracket arrangement!');
          this.dialog.warningDialog('Invalid bracket arrangement in Tag Description!');
          return false;
        }

         isValid = this.validateBrackets(this.registartionForm2.value.tagFormula);
        if (!isValid) {
          // Show error message or take other actions
          console.log('Invalid bracket arrangement!');
          this.dialog.warningDialog('Invalid bracket arrangement in Tag Formula!');
          return false;
        }

        this.formulaAPI.addFormula(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.value.plantId=this.registartionForm2.value.fkPlantId
              this.registartionForm.value.sectionId=this.registartionForm2.value.fkSectionId
              this.registartionForm2.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleStateForSave();
          
              this.getData();
             // location.reload();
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

  
   validateBrackets(textarea) {
    const stack = [];
    const brackets = {
      '(': ')',
      '[': ']',
      '{': '}'
    };
  
    for (let char of textarea) {
      if (char in brackets) {
        // Opening bracket, push onto stack
        stack.push(char);
      } else if (Object.values(brackets).includes(char)) {
        // Closing bracket, check if it matches the last opening bracket on the stack
        if (stack.length === 0 || brackets[stack.pop()] !== char) {
          return false;
        }
      }
    }
    return stack.length === 0;
}


resetForm(){
  this.registartionForm2 = new FormGroup({
    fkPlantId: new FormControl({value: '', disabled: false}, Validators.required),
    fkLineId: new FormControl({value:'', disabled: false}),
    fkSectionId: new FormControl({value:'', disabled: false}, Validators.required),
    fkResourceId: new FormControl({value:'', disabled: false}, Validators.required),
    fkMaterialId: new FormControl({value:'', disabled: false}),
    source: new FormControl({value:'', disabled: false}, Validators.required),
    classification: new FormControl({value:'', disabled: false}, Validators.required),
    displayName: new FormControl({value:'', disabled: false}),
    costCenter: new FormControl({value:'', disabled: false}),
    moveType: new FormControl({value:'', disabled: false}),
    formulaType: new FormControl({value:'', disabled: false}),
    tagFormula: new FormControl({value:'', disabled: false}, Validators.required),
    tagDescription: new FormControl({value:'', disabled: false}, Validators.required),
    isUtility: new FormControl({value:  true , disabled: false}, Validators.required),
    isActive: new FormControl({value: true , disabled: false}, Validators.required),
 })
}
}
