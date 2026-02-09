import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { BisNormsService } from '../../service/bis-norms.service';
import { Table } from 'primeng/table';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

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
 loading: boolean=false;
  sfgMasterList: any;
  addMaterialMasterList: any;

  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant  Name', def: 'plant_name' },
    { label: 'Booking Material', def: 'fk_booking_material_id' },
    { label: 'Additives', def: 'fk_additives_material_id' },
    { label: 'Min %', def: 'min_proportion' },
    { label: 'Max %', def: 'max_proportion' },
    { label: 'Add In Component', def: 'fk_add_material_id' },
    { label: 'Status', def: 'is_active' },
    { label: 'Consume In BOM', def: 'consumeInBom' },
    { label: 'Action', def: 'action' }
  ];
  materialListIdNameMap=new Map<string, string>();
     constructor(private fb: FormBuilder,
        private dialog: DialogService,
        private plantAPI: PlantApiService,
        private materialAPI: MaterialApiService,
        private BisNormsService:BisNormsService,
       private globalService : GlobalSharedService
      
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
          isActive: [true, [Validators.nullValidator]],
          consumeInBom: [true, [Validators.nullValidator]]

        
    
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
           this.BisNormsService.getAllBisNorms({ allAssigned:1, userId:this.globalService.getLoggedInUser()?.user_id}).subscribe({
            next: (res) => {
              let resultData = res['result']['rows'];
              this.dataSource = resultData;
            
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
        this.getMaster();
        this.getData();
        this.initForm();
        this.filterColumn = this.displayedColumns.map(item => {
          return item.def
        });
       
      }
      formVisibleState() {
        this.saveFormVisible = this.saveFormVisible == true ? false : true;
         this.initForm();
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
         this.editData();
        }
      }

      addData() {
        try {
          this.registartionForm.markAllAsTouched();
          if (this.registartionForm.valid) {
           let payload = {
              "fk_plant_id":this.registartionForm.value.fkPlantId,
              "fk_booking_material_id": this.registartionForm.value.bookingMaterialId,
              "fk_additives_material_id": this.registartionForm.value.additivesMaterialId ,
              "fk_add_material_id": this.registartionForm.value.addMaterialId ,
              "min": this.registartionForm.value.min ,
              "more": this.registartionForm.value.more ,
              "is_active": this.registartionForm.value.isActive ,
              "consumeInBom": this.registartionForm.value.consumeInBom ,
             
            }
    
            this.BisNormsService.addBisNorms(payload).subscribe({
              next: (res: any) => {
                if (res?.result?.message) {
                  this.dialog.warningDialog(res.result.message);  
                 
                }
                else {
                  this.registartionForm.reset();
                  this.dialog.successDialog(GlobalConstants.addSuccess);
                  this.getData()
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

      prepareFormEdit(editRow) {
        this.saveFormVisible = true;
        console.log('editRow',editRow)
        this.editableId = editRow.bis_norms_id;

         this.registartionForm = new FormGroup({
          fkPlantId: new FormControl({value: editRow.fk_plant_id, disabled: false} ),
          bookingMaterialId: new FormControl({value: editRow.fk_booking_material_id, disabled: false}),
          additivesMaterialId: new FormControl({value: editRow.fk_additives_material_id, disabled: false}),
          min: new FormControl({value: editRow.min_proportion, disabled: false}),
          more: new FormControl({value: editRow.max_proportion, disabled: false}),
          addMaterialId: new FormControl({value: editRow.fk_add_material_id, disabled: false}),
          isActive: new FormControl({value: editRow.is_active == 1 ? true : false, disabled: false}),
          consumeInBom: new FormControl({value: editRow.consumeInBom == 1 ? true : false, disabled: false}),
            
          });
       
       
        this.getLine(editRow.fk_plant_id)
        this.getDetails(editRow.fk_plant_id)
    
      }

      editData() {
        this.registartionForm.markAllAsTouched();
        if (this.registartionForm.valid) {  
          let payload = {
            "bis_norms_id":this.editableId,
            "fk_plant_id":this.registartionForm.value.fkPlantId,
            "fk_booking_material_id": this.registartionForm.value.bookingMaterialId,
            "fk_additives_material_id": this.registartionForm.value.additivesMaterialId ,
            "fk_add_material_id": this.registartionForm.value.addMaterialId ,
            "min": this.registartionForm.value.min ,
            "more": this.registartionForm.value.more ,
            "is_active": this.registartionForm.value.isActive ,
            "consumeInBom": this.registartionForm.value.consumeInBom ,
          }
    
          this.BisNormsService.updateBisNorms(payload).subscribe({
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
            "bis_norms_id": item.bis_norms_id,
          }
    
          this.BisNormsService.deleteBisNorms(payload).subscribe({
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
