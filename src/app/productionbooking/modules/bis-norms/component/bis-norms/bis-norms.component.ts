import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { BisNormsService } from '../../service/bis-norms.service';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-bis-norms',
  templateUrl: './bis-norms.component.html',
  styleUrl: './bis-norms.component.scss'
})
export class BisNormsComponent {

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
  displayedColumns: any;
  loading: boolean;
  sfgMasterList: any;
  addMaterialMasterList: any;
  materialListIdNameMap=new Map<string, string>();
     constructor(private fb: FormBuilder,
        private dialog: DialogService,
        private plantAPI: PlantApiService,
        private materialAPI: MaterialApiService,
        private BisNormsService:BisNormsService
      
      ) {
      }

      initForm() {
        this.registartionForm = this.fb.group({
          fkPlantId: ['', [
            Validators.required
          ]],
        
          bookingMaterialId: ['', [
            Validators.required
          ]],
        
          additivesMaterialId: ['',
            [Validators.required
            ]],
          min: ['',
           [Validators.required
           ]],
          more: ['',
            [Validators.required
            ]],
          addMaterialId: ['',
            [Validators.required
            ]],
          isActive: [true, [Validators.nullValidator]]

        
    
        });
      }

      onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
      }

      clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
      }

      getDetails(plantId){
        try {
          this.loading = true;
          this.BisNormsService.getSfgMaterial({plantId:plantId}).subscribe({
            next: (res) => {
              let resultData = res['result'];
              this.sfgMasterList = resultData;
            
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

      getData(){
        try {
          this.loading = true;
          this.BisNormsService.getAllBisNorms().subscribe({
            next: (res) => {
              let resultData = res['result'];
              this.sfgMasterList = resultData;
            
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

      ngOnInit(): void {
        this.getData();
        this.getMaster();
        this.initForm();
        this.filterColumn = this.displayedColumns.map(item => {
          return item.def
        });
       
      }
      formVisibleState() {
        this.saveFormVisible = this.saveFormVisible == true ? false : true;
      }

      handleClose() {
        //this.editableId = null;
        this.registartionForm.reset();
      //  this.resetForm()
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

        this.materialAPI.getAllMaterialParams({}).subscribe({
          next: (res) => {
            let mat_code = '';
            let resultData = res['result']['rows'];
            resultData.map(row=>{
              this.materialListIdNameMap.set(row.material_id,row.material_code);
            });
            console.log('resultData--',resultData)
            console.log('this.materialListIdNameMap--',this.materialListIdNameMap)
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
            this.addMaterialMasterList = resultData;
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
         // this.editData();
        }
      }

      addData() {
        try {
          this.registartionForm.markAllAsTouched();
          if (this.registartionForm.valid) {
            let plant = this.plantMasterList.find((element) => element.plant_id === this.registartionForm.value.fkPlantId);
            let payload = {
              "fk_plant_id":this.registartionForm.value.fkPlantId,
              "fk_booking_material_id": this.registartionForm.value.bookingMaterialId,
              "fk_additives_material_id": this.registartionForm.value.additivesMaterialId ,
              "fk_add_material_id": this.registartionForm.value.addMaterialId ,
              "min": this.registartionForm.value.min ,
              "more": this.registartionForm.value.more ,
              "is_active": this.registartionForm.value.isActive ,
             
            }
    
            this.BisNormsService.addBisNorms(payload).subscribe({
              next: (res: any) => {
                if (res?.result?.message) {
                  this.dialog.warningDialog(res.result.message);  
                }
                else {
                  this.registartionForm.reset();
                  this.dialog.successDialog(GlobalConstants.addSuccess);
                this.getDetails(this.registartionForm.value.fkPlantId);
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

      prepareFormEdit(s){}

      deleteConfirm(sd){}
}
