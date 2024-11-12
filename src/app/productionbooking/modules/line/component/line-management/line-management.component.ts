import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { LineApiService } from '../../service/line-api.service';
import { AddLine, DeleteLine, UpdateLine, GetLine } from '../../model/line.model';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';

@Component({
  selector: 'app-line-management',
  templateUrl: './line-management.component.html',
  styleUrl: './line-management.component.scss'
})
export class LineManagementComponent {
  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;
  plantId:any;
  plantList: any;
  plantDetails: any;
  plantName:any;
  plantDisplayName:any;
  locationName:any;


  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'no'},{label:'Line Name',def:'line_name'},{label:'Plant Code',def:'plant_code'},{label:'Plant Name',def:'plant_name'},{label:'Plant Display Name',def:'display_name'},{label:'Region Name',def:'location_name'}, {label:'Status',def:'is_active'},{label:'Action',def:'action'} ];

  filterColumn :any;
  dataSource: any
  loading = false;
  addFormVisible = false;
  @ViewChild('filter') filter!: ElementRef;
  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private lineAPI: LineApiService,
    private plantAPI: PlantApiService
  ) { }


  ngOnInit(): void {
    this.getLines();
    this.getPlants();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }
  initForm() {
    this.registartionForm = this.fb.group({
      lineName: ['', [
        Validators.required,
        Validators.maxLength(32),
        Validators.minLength(2),
        UsernameValidator.noWhitespaceValidator
      ]],
      plantId: ['', [
        Validators.required
      ]],
      plantName: ['',[
        Validators.required
      ]],
      plantDisplayName:['',[
        Validators.required
      ]],
      locationName:['',[
        Validators.required
      ]],
      isActive: [false, [Validators.nullValidator]]
    });
    this.registartionForm.get('plantName')?.disable();
    this.registartionForm.get('plantDisplayName')?.disable();
    this.registartionForm.get('locationName')?.disable();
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
    this.plantDisplayName = this.plantDetails[0]?.display_name;
    this.locationName = this.plantDetails[0]?.location_name;
    // console.log(this.plantName)
  }
  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }
  getLines() {
    try {
      this.loading = true;
      this.lineAPI.getAll().subscribe({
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
      // this.httpService.getCall(APIConstant.getPlants).subscribe(res => {
      //   let resultData = res['result']['rows'];
      //   console.log('resultData',resultData)
      //   this.plantList = resultData;
      // }, err => {
      //   console.log(err)
      // });
    }
    catch (err) {
      console.log(err)
    }
  }

  prepareFormEdit(editRow) {
    console.log('editRow',editRow)
    this.plantId= editRow.fk_plant_id;
    this.plantName = editRow.plant_name;
    this.plantDisplayName= editRow.display_name;
    this.locationName= editRow.location_name;
    this.addFormVisible = true;
    this.editableId = editRow.line_id;

    this.registartionForm.setValue({
      lineName: editRow.line_name,
      plantId: editRow.fk_plant_id,
      plantName: editRow.plant_name,
      plantDisplayName: editRow.display_name,
      locationName: editRow.location_name,
      isActive: editRow.is_active == 1 ? true : false
    })

  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addLine();
    }
    else {
      this.editLine();
    }
  }


  addLine(){
    console.log('Addline called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let payload:AddLine = {
          "lineName": this.registartionForm.value.lineName,
          "plantId": this.registartionForm.value.plantId,
          "isActive": this.registartionForm.value.isActive
        }
        this.lineAPI.add(payload).subscribe({
          next: (res: any) => {
            this.registartionForm.reset();
            this.getLines();
            if (res?.result?.message) {
              this.dialog.warningDialog(res?.result?.message)
            }
            else {
              this.dialog.successDialog(GlobalConstants.addSuccess);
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
      console.log("Add Line Error ", err);
    }
  }
  editLine(){
    console.log('editline called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
      let payload:UpdateLine = {
        "lineId": this.editableId,
        "lineName": this.registartionForm.value.lineName,
        "plantId": this.registartionForm.value.plantId,
        "isActive": this.registartionForm.value.isActive
      }
      this.lineAPI.update(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getLines();
          if (res?.result?.message) {
            this.dialog.warningDialog(res?.result?.message)
          }
          else {
            this.dialog.successDialog(GlobalConstants.editSuccess)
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
      console.log("edit Line Error ", err);

    }
  }
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "Do you want to delete this line", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload :DeleteLine = {
        "lineId": item.line_id,
      }
      this.lineAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getLines();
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
