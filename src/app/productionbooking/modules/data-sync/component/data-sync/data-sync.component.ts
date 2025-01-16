import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { DataSyncApiService } from '../../service/data-sync-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

@Component({
  selector: 'app-data-sync',
  templateUrl: './data-sync.component.html',
  styleUrl: './data-sync.component.scss'
})
export class DataSyncComponent  {
  // registartionForm: FormGroup;
  isLoading = false;
  dataSync = [{label:'Material Sync',type:'MaterialSync',disabled:false,status:'pending'},
    {label:'BOM Sync',type:'BomSync',disabled:true,status:'pending'},
    {label:'Rate Routing Sync',type:'RateRoutingSync',disabled:true,status:'pending'},
    {label:'Production Version Sync',type:'ProductionVersionSync',disabled:true,status:'pending'},
    {label:'Delete',type:'Delete',disabled:true,status:'pending'}];
  filteredDataSync:any;
  // ---------Table Content---------------
  
  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private dataSyncAPI: DataSyncApiService,
  ) {
    this.filteredProducts();
  }
  filteredProducts() { 
    this.filteredDataSync=this.dataSync.filter(item => item.status === 'completed'); 
  }

  findAndUpdateStatus(type){
    let index = this.dataSync.findIndex(value => value.type === type);
    Object.assign(this.dataSync[index], {status: 'completed', disabled:true })
    if(index<this.dataSync.length){
      Object.assign(this.dataSync[index+1], { disabled:false })
    }
    this.filteredProducts();
  }
  
  // ----------------------------NetworkCall------------------------

  getDataSync(type=''){
    if (this.isLoading) { return; // Prevent multiple submissions 
      }
      this.isLoading = true;
    try {
      this.isLoading = true;
      this.dataSyncAPI.getDataSync(type).subscribe({
        next: (res) => {
          if(res?.['message'] =='Success'){
            this.findAndUpdateStatus(type);
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          this.isLoading = false;
          this.findAndUpdateStatus(type);
        }
      });
    }
    catch(e){  console.log(e)}
  }
  
  
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this DataSync?", () => {
      // this.delete(item);
    });
  }
}
