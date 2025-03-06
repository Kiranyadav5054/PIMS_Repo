import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionMappingService } from '../../service/section-mapping.service';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-section-mapping',
  templateUrl: './section-mapping.component.html',
  styleUrl: './section-mapping.component.scss'
})
export class SectionMappingComponent {
  saveFormVisible: boolean=false;
  registartionForm: FormGroup;
  
  plantMasterList: any;
  sectionMasterList: any;
  materialMasterList: any;
  lineMasterList: any;
  isLoading = false;
  dataSource: any;
  filterColumn: any;
  filter: any;
  editableId: any;
   constructor(private fb: FormBuilder,
      private dialog: DialogService,
      private plantAPI: PlantApiService,
      private sectionApi: SectionApiService,
     private materialAPI: MaterialApiService,
      private lineAPI: LineApiService,
      private SectionMappingService: SectionMappingService,
    
    ) {
    }

    initForm() {
        this.registartionForm = this.fb.group({
          fkPlantId: ['', [
            Validators.required
          ]],
          fkLineId: [''],
          fkSectionId: ['', [
            Validators.required
          ]],
        
          fkMaterialId: ['',
            [
              Validators.required
            ]
          ],
       
    
        });
      }

      ngOnInit(): void {
        this.getMaster();
        this.getData();
        this.initForm();
        this.filterColumn = this.displayedColumns.map(item => {
          return item.def
        });
       
      }

      // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant  Name', def: 'plant_name' },
    { label: 'Section Name', def: 'section_name' },
    { label: 'Material Name', def: 'material_code' },
    { label: 'Action', def: 'action' }
  ];

  onGlobalFilter(table: Table, event: Event) {
      table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    clear(table: Table) {
      table.clear();
      this.filter.nativeElement.value = '';
    }

    prepareFormEdit(editRow) {
      this.saveFormVisible = true;
      this.editableId = editRow.id;
  
  this.getLine(editRow.fk_plant_id)
      // this.registartionForm.setValue({
      //   plant_id: editRow.fkPlantId,
      //   section_id: editRow.section_id,
      //   material_id: editRow.fkMaterialId,
       
      // })

      this.registartionForm = new FormGroup({
            fkPlantId: new FormControl({value: editRow.fk_plant_id, disabled: false} ),
            fkSectionId: new FormControl({value: editRow.section_id, disabled: false}),
            fkMaterialId: new FormControl({value: editRow.fk_material_id, disabled: false}),
           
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
        this.registartionForm.markAllAsTouched();
        if (this.registartionForm.valid) {
          let section = this.dataSource.find((element) => element.section_id === this.registartionForm.value.fkSectionId);
          let payload = {
            "plantId": this.registartionForm.value.fkPlantId,
            "sectionId": this.registartionForm.value.fkSectionId,
            "materialId": this.registartionForm.value.fkMaterialId,
            "sectionName": section.section_name,
          }
  
          this.SectionMappingService.addSectionMapping(payload).subscribe({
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
       

        let section = this.dataSource.find((element) => element.section_id === this.registartionForm.value.fkSectionId);
        let payload = {
          "mappingId":this.editableId,
          "plantId": this.registartionForm.value.fkPlantId,
          "sectionId": this.registartionForm.value.fkSectionId,
          "materialId": this.registartionForm.value.fkMaterialId,
          "sectionName": section.section_name,
        }
  
        this.SectionMappingService.updateSectionMapping(payload).subscribe({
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
          "mappingId": item.id,
        }
  
        this.SectionMappingService.deleteSectionMapping(payload).subscribe({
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
    
      getData() {
        this.SectionMappingService.getAllSectionMapping().subscribe({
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

    formVisibleState() {
      this.saveFormVisible = this.saveFormVisible == true ? false : true;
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

     
      
    handleClose() {
      //this.editableId = null;
      this.registartionForm.reset();
    //  this.resetForm()
    }
}
