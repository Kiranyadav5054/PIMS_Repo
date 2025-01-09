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
export class DataSyncComponent implements OnInit {

  registartionForm: FormGroup;

  isLoading = false;
  buttonDisable = false;
  dataSync = [{label:'Material Sync',type:'MaterialSync'},
    {label:'BOM Sync',type:'BomSync'},
    {label:'Rate Routing Sync',type:'RateRoutingSync'},
    {label:'Production Version Sync',type:'ProductionVersionSync'}]
  // ---------Table Content---------------
  
  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  showMessageDialog = false;
  concatMessage: any;
  successMessageNumber: any = [0,186,188,191,193];

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private dataSyncAPI: DataSyncApiService,
  ) {
  }

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.registartionForm = this.fb.group({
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

  enableAllButton(){
//this.registartionForm.get('entryQnt').disable();
  }
  disableAllButton(){
    //disable
  }
  // ----------------------------NetworkCall------------------------

  getDataSync(type=''){
    try {
      this.dataSyncAPI.getDataSync(type).subscribe({
        next: (res) => {
          res['result']?this.enableAllButton():this.disableAllButton();
        },
        error: (error) => {
          console.log(GlobalConstants.apiError, error);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
        }
      });
    }
    catch(e){  console.log(e)}
  }
  
  
  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "You want to delete this DataSync?", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      // let payload = {
      //   "dataSyncId": item.dataSyncId,
      // }

      // this.dataSyncAPI.deleteDataSync(payload).subscribe({
      //   next: (res: any) => {
      //     this.dialog.successDialog(GlobalConstants.deleteSuccess);
      //   },
      //   error: (error) => {
      //     console.log(GlobalConstants.apiError, error);
      //     this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      //   }
      // })
    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);

    }
  }

}
