import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
import { EmsTagMasterService } from '../../service/ems-tag-master.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-ems-tag-master',
  templateUrl: './ems-tag-master.component.html',
  styleUrl: './ems-tag-master.component.scss'
})
export class EmsTagMasterComponent {

  registartionForm: FormGroup;
  saveFormVisible: boolean;
  plantMasterList: any;
  sectionMasterList: any;
  loading=false;
  dataSource: any;
  isLoading = false;
  filterColumn: any;
 
  filter: any;
  editableId: null;
  resourceMasterList: any;
   constructor(
            private fb: FormBuilder,
            private dialog: DialogService,
            private plantAPI: PlantApiService,
            private sectionApi: SectionApiService,
            private materialAPI: MaterialApiService,
            private lineAPI: LineApiService,
            private resourceAPI: ResourceApiService,
            private EmsTagMasterService: EmsTagMasterService
  
    ){}


    displayedColumns = [
      { label: 'No', def: 'no' },
      { label: 'Plant  Name', def: 'plant_name' },
      { label: 'Section Name', def: 'section_name' },
      { label: 'Resource Name', def: 'resource_name' },
      { label: 'Tag Name', def: 'ems_tag_name' },
      { label: 'Tag Description', def: 'ems_tag_description' },
      { label: 'Tag Formula Key', def: 'ems_tag_formula_key' },
      { label: 'Tag Path', def: 'ems_tag_path' },
      { label: 'Tag UOM', def: 'ems_tag_uom' },
      { label: 'Action', def: 'action' }
    ];
    

    initForm() {
          this.registartionForm = this.fb.group({
            fkPlantId: ['', [
              Validators.required
            ]],
         
            fkSectionId: ['', [
              Validators.required
            ]],
            fkResourceId: ['', [
              Validators.required
            ]],
            tagName: ['', [
              Validators.required
            ]],
          
            tagDescription: ['', [
              Validators.required
            ]],
            tagPath: [''],
            tagUom: [''],
            tagFormulaKey: [''],
          
          });
        }
 ngOnInit(): void {
    this.getMaster();
    // this.getData();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
   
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

      formVisibleState() {
        this.saveFormVisible = this.saveFormVisible == true ? false : true;
      }

      onGlobalFilter(table: Table, event: Event) {
          table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
        }
    
        clear(table: Table) {
          table.clear();
          this.filter.nativeElement.value = '';
        }

        handleClose() {
          this.editableId = null;
          this.registartionForm.reset();
          this.resetForm()
        }

        resetForm(){

        }
        
      getDetails(plantId){
        try {
          this.loading = true;
          this.EmsTagMasterService.getEmsTagMaster({plantId:plantId}).subscribe({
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

      getResource() {
        let payload = {
          "fkPlantId": this.registartionForm.value.fkPlantId,
       
          "fkSectionId": this.registartionForm.value.fkSectionId,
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

      prepareFormEdit(editRow) {
          this.saveFormVisible = true;
          this.editableId = editRow.ems_tag_id;
          let plant = this.plantMasterList.find((element) => element.plant_id === editRow.plant_id);
          this.registartionForm = new FormGroup({
          fkPlantId: new FormControl({value: editRow.plant_id, disabled: false} ),
          fkSectionId: new FormControl({value: editRow.section_id, disabled: false}),
          fkResourceId: new FormControl({value: editRow.fk_resource_id, disabled: false}),
          tagName: new FormControl({value: editRow.ems_tag_name, disabled: false} ),
          tagDescription: new FormControl({value: editRow.ems_tag_description, disabled: false}),
          tagPath: new FormControl({value: editRow.ems_tag_path, disabled: false} ),
          tagUom: new FormControl({value: editRow.ems_tag_uom, disabled: false}),
          tagFormulaKey: new FormControl({value: editRow.ems_tag_formula_key, disabled: false}),
                
                
           });

          this.getResource()
              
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
              let plant = this.plantMasterList.find((element) => element.plant_id === this.registartionForm.value.fkPlantId);
              let payload = {
                "plant_code": plant.plant_code,
                "fk_section_id": this.registartionForm.value.fkSectionId,
                "fk_resource_id": this.registartionForm.value.fkResourceId ,
                "ems_tag_name": this.registartionForm.value.tagName ,
                "ems_tag_description": this.registartionForm.value.tagDescription ,
                "ems_tag_path": this.registartionForm.value.tagPath ,
                "ems_tag_uom": this.registartionForm.value.tagUom ,
                "ems_tag_formula_key": this.registartionForm.value.tagFormulaKey ,
              }
      
              this.EmsTagMasterService.addEmsTagMaster(payload).subscribe({
                next: (res: any) => {
                  if (res?.result?.message) {
                    this.dialog.warningDialog(res.result.message);
                  }
                  else {
                    this.registartionForm.reset();
                    this.dialog.successDialog(GlobalConstants.addSuccess);
                  this.getDetails(plant.plant_code);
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
            
    
            let plant = this.plantMasterList.find((element) => element.plant_id === this.registartionForm.value.fkPlantId);
              let payload = {
                "ems_tag_id": this.editableId,
                "plant_code": plant.plant_code,
                "fk_section_id": this.registartionForm.value.fkSectionId,
                "fk_resource_id": this.registartionForm.value.fkResourceId ,
                "ems_tag_name": this.registartionForm.value.tagName ,
                "ems_tag_description": this.registartionForm.value.tagDescription ,
                "ems_tag_path": this.registartionForm.value.tagPath ,
                "ems_tag_uom": this.registartionForm.value.tagUom ,
                "ems_tag_formula_key": this.registartionForm.value.tagFormulaKey ,
              }
      
            this.EmsTagMasterService.updateEmsTagMaster(payload).subscribe({
              next: (res: any) => {
                this.editableId = null;
                this.registartionForm.reset();
                this.getDetails(plant.plant_code);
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
          this.dialog.confirmDialog("Confirm", "Do you want to delete this line", () => {
            this.delete(item);
          });
        }
      
        delete(item) {
          try {
            let payload  = {
              "ems_tag_id": item.ems_tag_id,
              "plant_code":item.plant_code
            }
            this.EmsTagMasterService.deleteEmsTagMaster(payload).subscribe({
              next: (res: any) => {
                this.getDetails(item.plant_code);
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
