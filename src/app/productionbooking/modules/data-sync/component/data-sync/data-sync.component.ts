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
  isSubmitting = false;
  dataSync = [{label:'Material Sync',type:'MaterialSync'},
    {label:'BOM Sync',type:'BomSync'},
    {label:'Rate Routing Sync',type:'RateRoutingSync'},
    {label:'Production Version Sync',type:'ProductionVersionSync'}]
  // ---------Table Content---------------
  
  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private dataSyncAPI: DataSyncApiService,
  ) {
  }

  enableAllButton(){
//this.registartionForm.get('entryQnt').disable();
  }
  disableAllButton(){
    //disable
  }
  // ----------------------------NetworkCall------------------------

  getDataSync(type=''){
    if (this.isSubmitting) { return; // Prevent multiple submissions 
      }
      this.isSubmitting = true;
    try {
      this.isLoading = true;
      this.dataSyncAPI.getDataSync(type).subscribe({
        next: (res) => {
          res['result']?this.enableAllButton():this.disableAllButton();
          this.isLoading = false;
          this.isSubmitting = false;
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
          this.isSubmitting = false;
          this.isLoading = false;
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
