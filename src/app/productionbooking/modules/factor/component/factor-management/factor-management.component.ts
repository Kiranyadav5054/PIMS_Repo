import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { FactorApiService } from '../../service/factor-api.service';
import { AddFactor, DeleteFactor, UpdateFactor, GetFactor } from '../../model/factor.model';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { LineApiService } from '../../../line/service/line-api.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';

@Component({
  selector: 'app-factor-management',
  templateUrl: './factor-management.component.html',
  styleUrl: './factor-management.component.scss'
})
export class FactorManagementComponent {
  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;
  plantId:any;
  plantList: any;
  lineList:any;
  plantDetails: any;
  plantName:any;
  factorName:any;
  factorValue:any;
  uom:any;
  lineId:any;
  lineName:any;
  factorValueList:any;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Factor Name',def:'factor_name'},{label:'Factor Value',def:'factor_value'},{label:'UOM',def:'uom'},{label:'Plant Code',def:'plant_code'},{label:'Plant Name',def:'plant_name'},{label:'Line Name',def:'line_name'}, {label:'Action',def:'action'} ];

  filterColumn :any;
  dataSource: any
  loading = false;
  addFormVisible = false;
  @ViewChild('filter') filter!: ElementRef;
  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private factorAPI: FactorApiService,
    private lineAPI: LineApiService,
    private plantAPI: PlantApiService
  ) { }


  ngOnInit(): void {
    this.getFactors();
    this.getFactorValue();
    this.getPlants();
    this.getLines();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }
  initForm() {
    this.registartionForm = this.fb.group({
      factorName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      factorValue:['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(1), 
        Validators.max(100000),
        UsernameValidator.noWhitespaceValidator
      ]],
      uom: ['', [
        Validators.required
      ]],
      plantId: ['', [
        Validators.required
      ]],
      plantName: ['',[
        Validators.required
      ]],
      lineId:['',[
        Validators.required
      ]],
    });
    this.registartionForm.get('plantName')?.disable();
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  onChange(event){
    console.log('plantCode',event.value)
    this.plantDetails= this.plantList.filter((plant)=>{
      return parseInt(plant.plant_id) == parseInt(event.value)
    });
    this.plantName = this.plantDetails[0]?.plant_name;
    this.getLine(event.value);
    // console.log(this.plantName)
  }
  // ----------------------------NetworkCall------------------------


  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }
  getFactorValue() {
    try {
      this.loading = true;
      this.factorAPI.getFactorValue().subscribe({
        next: (res) => {
          let resultData = res['result'];
          this.loading = false;
          this.factorValueList = resultData;
      }, 
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
    }
    catch (err) {
      console.log('Error ',err)
    }
  }
  getFactors() {
    try {
      this.loading = true;
      this.factorAPI.getAll().subscribe({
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
    });
    }
    catch (err) {
      console.log('Error ',err)
    }
  }
  getPlants() {
    try {
      this.plantAPI.getAllPlant().subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.plantList = resultData;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
        }
      })
    }
    catch (err) {
      console.log(err)
    }
  }
  getLines() {
    try {
      this.httpService.getCall(APIConstant.getLines).subscribe(res => {
        let resultData = res['result']['rows'];
        console.log('resultData',resultData)
        this.lineList = resultData;
      }, err => {
        console.log(err)
      });
    }
    catch (err) {
      console.log(err)
    }
  }
  getLine(plantId) {
    let payload = {
      fk_plant_id: plantId
    }
    this.lineAPI.getAllParam(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  prepareFormEdit(editRow) {
    console.log('editRow',editRow)
    this.addFormVisible = true;
    this.editableId = editRow.factor_id;
    this.factorName = editRow.factor_name;
    this.factorValue = editRow.factor_value;
    this.plantId= editRow.fk_plant_id;
    this.plantName = editRow.plant_name;
    this.uom= editRow.uom;
    this.lineId= editRow.fk_line_id;

    this.registartionForm.setValue({
      factorName: editRow.factor_name,
      factorValue: editRow.factor_value,
      plantId: editRow.fk_plant_id,
      uom:editRow.uom,
      plantName: editRow.plant_name,
      lineId: editRow.fk_line_id,
    })

  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addFactor();
    }
    else {
      this.editFactor();
    }
  }


  addFactor(){
    console.log('Addfactor called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload:AddFactor = {
          "factorName": this.registartionForm.value.factorName,
          "factorValue": this.registartionForm.value.factorValue,
          "uom": this.registartionForm.value.uom,
          "plantId": this.registartionForm.value.plantId,
          "lineId": this.registartionForm.value.lineId,
        }
        this.factorAPI.add(payload).subscribe({
          next: (res: any) => {
            this.registartionForm.reset();
            this.getFactors();
            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.dialog.successDialog(GlobalConstants.addSuccess);
              location.reload();
            }
            this.formVisibleState();
          },
          error: (err) => {
            console.log(GlobalConstants.apiError, err);
            this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          }
        })
      }
    }
    catch (err) {
      console.log("Add Factor Error ", err);
    }
  }
  editFactor(){
    console.log('editfactor called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
      let payload:UpdateFactor = {
        "factorId": this.editableId,
        "factorName": this.registartionForm.value.factorName,
        "factorValue": this.registartionForm.value.factorValue,
        "uom": this.registartionForm.value.uom,
        "plantId": this.registartionForm.value.plantId,
        "lineId": this.registartionForm.value.lineId,
      }
      this.factorAPI.update(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getFactors();
          if (res?.result?.message) {
            this.dialog.warningDialog(res?.result?.message)
          }
          else {
            this.dialog.successDialog(GlobalConstants.editSuccess)
            location.reload();
          }
          this.formVisibleState();
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      })
    }
    }
    catch (err) {
      console.log("edit Factor Error ", err);

    }
  }
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "Do you want to delete this factor", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload :DeleteFactor = {
        "factorId": item.factor_id,
      }
      this.factorAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getFactors();
          this.dialog.successDialog(GlobalConstants.deleteSuccess)
        },
        error: (err) => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        },
      })
    }
    catch (err) {
      console.log("delete Error ", err);

    }
  }
}
