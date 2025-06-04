import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { StoppageMaterialApiService } from '../../service/stoppage-material-api.service';
import { AddStoppageMaterial, DeleteStoppageMaterial, UpdateStoppageMaterial, GetStoppageMaterial } from '../../model/stoppage-material.model';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { SectionConstant } from '../../../booking/service/section.constant';

@Component({
  selector: 'app-stoppage-material-management',
  templateUrl: './stoppage-material-management.component.html',
  styleUrl: './stoppage-material-management.component.scss'
})
export class StoppageMaterialManagementComponent {
  registartionForm: FormGroup;

  editableId: any;

  isLoading = false;
  buttonDisable = false;
  plantId:any;
  plantList: any;
  plantDetails: any;
  plantName:any;
  plantDisplayName:any;
  materialMasterList:any;
  section = SectionConstant.CEMENTMILL;

  // ---------Table Content---------------
  displayedColumns = [{label:'No',def:'id'},
    {label:'Plant',def:'plant_name'},
    {label:'Material Name',def:'material_name'},
    {label:'Material Value',def:'material_value'}, 
    {label:'Work Center',def:'work_center'},
    {label:'Action',def:'action'} ];

  filterColumn :any;
  dataSource: any
  loading = false;
  addFormVisible = false;
  @ViewChild('filter') filter!: ElementRef;
  plantMasterList: any;
  sectionMasterList: any;
  fk_plantId: any;
  workCenterList: any;
  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService,
    private stoppageMaterialAPI: StoppageMaterialApiService,
    private plantAPI: PlantApiService,
    private materialAPI:MaterialApiService,
    private sectionApi: SectionApiService,
  ) { }


  ngOnInit(): void {
    this.getStoppageMaterials();
    this.getPlants();
    this.initForm();
    this.getMaster()
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }
  initForm() {
    this.registartionForm = this.fb.group({
      fkPlantId: ['', [
        Validators.required
      ]],
      // fkSectionId:['',[
      //   Validators.required
      // ]],
      sap_work_center:['',[
        Validators.required
      ]],
      materialName: ['', [
        Validators.required
      ]],
      materialValue:['',[
        Validators.required
      ]]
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
    // console.log(this.plantName)
  }
  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }
  getStoppageMaterials() {
    try {
      this.loading = true;
      this.stoppageMaterialAPI.getAllMaterialParams({}).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          this.dataSource = resultData;
          this.loading = false;
        },
        error: (error) => {
          this.loading = false;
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
        this.sectionMasterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
  }

  getLine(plantId) {
      
    this.fk_plantId=plantId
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

  getWorkCenter() {
      console.log( this.fk_plantId)
    let payload={
      plantId:this.fk_plantId,
      sectionId:this.section
    }
    this.stoppageMaterialAPI.getWorkCenter(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];
        this.workCenterList = resultData;
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });

  }

  prepareFormEdit(editRow) {
   
    console.log('editRow',editRow)
    this.plantId= editRow.plant_id;
    this.fk_plantId= editRow.plant_id;
    this.plantName = editRow.plant_name;
    this.plantDisplayName= editRow.display_name;
    this.addFormVisible = true;
    this.getWorkCenter();
    this.editableId = editRow.id;
    this.getLine(editRow.plant_id)
    
    this.registartionForm = new FormGroup({
      fkPlantId: new FormControl({value: editRow.plant_id, disabled: false} ),
     // fkSectionId: new FormControl({value: 5, disabled: false}),
      sap_work_center: new FormControl({value: editRow.work_center, disabled: false}),
      materialName: new FormControl({value: editRow.material_name, disabled: false}),
      materialValue: new FormControl({value: editRow.material_value, disabled: false}),   
    });

             
  }
  addEditOperation()
  {
    if (this.editableId == undefined || this.editableId == '' || this.editableId == null) {
      this.addStoppageMaterial();
    }
    else {
      this.editStoppageMaterial();
    }
  }


  addStoppageMaterial(){
    console.log('Addline called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let plant = this.plantList.find((element) => element.plant_id === this.registartionForm.value.fkPlantId);
        let payload= {
          "plant_code": plant.plant_code,
          "material_name": this.registartionForm.value.materialName,
          "material_value": this.registartionForm.value.materialValue,
          "work_center": this.registartionForm.value.sap_work_center
        }

        this.stoppageMaterialAPI.add(payload).subscribe({
          next: (res: any) => {
            this.registartionForm.reset();
            this.getStoppageMaterials();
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
      console.log("Add StoppageMaterial Error ", err);
    }
  }
  editStoppageMaterial(){
    console.log('editline called')
    try {
      this.registartionForm.markAllAsTouched();
      if (this.registartionForm.valid) {
        let plant = this.plantList.find((element) => element.plant_id === this.registartionForm.value.fkPlantId);
      let payload = {
        "id":this.editableId,
        "plant_code": plant.plant_code,
        "material_name": this.registartionForm.value.materialName,
        "material_value": this.registartionForm.value.materialValue,
        "work_center": this.registartionForm.value.sap_work_center
      }
      this.stoppageMaterialAPI.update(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getStoppageMaterials();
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
      console.log("edit StoppageMaterial Error ", err);

    }
  }
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "Do you want to delete this line", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload  = {
        "id": item.id,
      }
      this.stoppageMaterialAPI.delete(payload).subscribe({
        next: (res: any) => {
          this.getStoppageMaterials();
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
