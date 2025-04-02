import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MaterialMixApiService } from '../../service/material-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { MaterialApiService } from '../../../material/service/material-api.service';
import * as moment from 'moment';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-material-mix',
  templateUrl: './material-mix.component.html',
  styleUrl: './material-mix.component.scss'
})
export class MaterialMixComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;

  plantMasterList: any;
  lineMasterList: any;
  resourceMasterList: any;
  materialMasterList: any;
  materialListIdNameMap=new Map<string, string>();

  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'Plant Display Name', def: 'display_name' },
    { label: 'Line Name', def: 'line_name' },
    { label: 'Consumption Material', def: 'consumption_material_id' },
     { label: 'CM Work Center', def: 'consumption_work_ctr' },
    { label: 'Booking Material', def: 'booking_material_id' },
     { label: 'BM Work Center', def: 'booking_work_ctr' },
    { label: 'Mix Name', def: 'mix_name' },
    { label: 'Material Code', def: 'material_id' },
    { label: 'Proportion %', def: 'proportion' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;
  productionList: any;
  plantId: any;
  productionListConsumption: any;

  //From Date :- 01/01/1990 12:00:00
  //To Date :- 31/12/2100 12:00:00

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private materialMixAPI: MaterialMixApiService,
    private plantAPI: PlantApiService,
    private lineAPI: LineApiService,
    private materialAPI: MaterialApiService,
    private httpService: HttpServiceService,
     private globalService : GlobalSharedService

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
      plantId: ['', [
        Validators.required
      ]],
      lineId: ['', [
        Validators.required,
        Validators.nullValidator
      ]],
      consumptionMaterialId: ['', [
        Validators.required
      ]],
      bookingMaterialId: ['', [
        Validators.required
      ]],
      materialId: ['', [
        Validators.required
      ]],
      mixName: ['', [
        Validators.required,
        Validators.maxLength(128),
        Validators.minLength(2),
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      proportion: ['', [
        Validators.required,
        Validators.min(0), 
        Validators.max(100),
        Validators.pattern(/^\d+(\.\d{1,2})?$/)
      ]],
      consumption_work_ctr:[''],
      booking_work_ctr:[''],
    });
  }

  get f() {
    return this.registartionForm.controls;
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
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
    this.lineAPI.getAllParam({}).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
        console.log('lineMasterList',this.lineMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    });
    this.materialAPI.getAllMaterialParams({}).subscribe({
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


  getLine(plantId) {
    this.plantId=plantId
    let payload = {
      fk_plant_id: plantId
    }
    this.lineAPI.getAllParam(payload).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.lineMasterList = resultData;
        console.log('lineMasterList',this.lineMasterList)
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


  getData() {
    try {
      this.materialMixAPI.getAllMaterialMixByParam({ allAssigned:1, userId:this.globalService.getLoggedInUser()?.user_id}).subscribe({
        next: (res) => {
          let resultData = res['result']['rows'];
          resultData.map(item => {
            item['from_date_time'] = moment(item['from_date_time']).format('DD-MMM-YY HH:mm:ss')
            return item['to_date_time'] = moment(item['to_date_time']).format('DD-MMM-YY HH:mm:ss')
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
    this.addFormVisible = true;
    console.log('editRow',editRow)
    this.editableId = editRow.material_mix_id;

    this.registartionForm.setValue({
      "plantId": editRow.fk_plant_id,
      "lineId": editRow.fk_line_id,
      "consumptionMaterialId": editRow.consumption_material_id,
      "bookingMaterialId": editRow.booking_material_id,
      "mixName": editRow.mix_name,
      "materialId": editRow.material_id,
      "proportion": editRow.proportion,
      "consumption_work_ctr": editRow.consumption_work_ctr,
      "booking_work_ctr": editRow.booking_work_ctr,
    })
    this.plantId=editRow.fk_plant_id,
   
    this.getLine(editRow.fk_plant_id)
    this.getProductionVersionForBooking(editRow.booking_material_id);
    this.getProductionVersionForConsumption(editRow.consumption_material_id)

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
          "plantId": this.registartionForm.value.plantId,
          "lineId": this.registartionForm.value.lineId,
          "consumptionMaterialId": this.registartionForm.value.consumptionMaterialId,
          "bookingMaterialId": this.registartionForm.value.bookingMaterialId,
          "mixName": this.registartionForm.value.mixName,
          "materialId": this.registartionForm.value.materialId,
          "proportion": this.registartionForm.value.proportion,
          "consumption_work_ctr": this.registartionForm.value.consumption_work_ctr,
          "booking_work_ctr": this.registartionForm.value.booking_work_ctr,
        }

        this.materialMixAPI.addMaterialMix(payload).subscribe({
          next: (res: any) => {
            if (res?.result?.message) {
              this.dialog.warningDialog(res.result.message);
            }
            else {
              this.registartionForm.reset();
              this.dialog.successDialog(GlobalConstants.addSuccess);
              this.formVisibleState();
              this.getData();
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
      let payload = {
        "materialMixId": this.editableId,
        "plantId": this.registartionForm.value.plantId,
        "lineId": this.registartionForm.value.lineId,
        "consumptionMaterialId": this.registartionForm.value.consumptionMaterialId,
        "bookingMaterialId": this.registartionForm.value.bookingMaterialId,
        "mixName": this.registartionForm.value.mixName,
        "materialId": this.registartionForm.value.materialId,
        "proportion": this.registartionForm.value.proportion,
        "consumption_work_ctr": this.registartionForm.value.consumption_work_ctr,
        "booking_work_ctr": this.registartionForm.value.booking_work_ctr,
      }

      this.materialMixAPI.updateMaterialMix(payload).subscribe({
        next: (res: any) => {
          this.editableId = null;
          this.registartionForm.reset();
          this.getData();
          if (res?.result?.message) {
            this.dialog.warningDialog(res.result.message);
          }else{
            this.dialog.successDialog(GlobalConstants.editSuccess);
          }
          this.formVisibleState();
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
    this.dialog.confirmDialog("Confirm", "Do you want to delete this Material Mix?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    console.log(item)
    try {
      let payload = {
        "materialMixId": item.material_mix_id,
        "deletedBy":1
      }

      this.materialMixAPI.deleteMaterialMix(payload).subscribe({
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

  async getProductionVersionForBooking(materialId) {
      //Get Production Version
      let date = new Date();
      let productionVersionPayload = {
        plantId: this.plantId,
        materialId: materialId,
        postingDate: moment(date).format('YYYY-MM-DD')
      }
  
      await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
        //this.productionList = res['result']['rows'];
        const arr = res['result']['rows'];
        var result = arr.reduce((unique, o) => {				
          if(!unique.some(obj => obj.work_ctr === o.work_ctr && obj.work_ctr === o.work_ctr)) {				
          unique.push(o);				
          }				
          return unique;				
          },[]);				      
          this.productionList=result
      });
    }

    async getProductionVersionForConsumption(materialId) {
      //Get Production Version
      let date = new Date();
      let productionVersionPayload = {
        plantId: this.plantId,
        materialId: materialId,
        postingDate: moment(date).format('YYYY-MM-DD')
      }
  
      await this.httpService.getCallByParams(APIConstant.getProductionVersion, productionVersionPayload).subscribe(res => {
        //this.productionListConsumption = res['result']['rows'];
        const arr = res['result']['rows'];
        var result = arr.reduce((unique, o) => {				
          if(!unique.some(obj => obj.work_ctr === o.work_ctr && obj.work_ctr === o.work_ctr)) {				
          unique.push(o);				
          }				
          return unique;				
          },[]);				      
          this.productionListConsumption=result
      });
    }

}
