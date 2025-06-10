import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { ReverseApiService } from '../../service/reverse-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../plants/service/plant-api.service';
import { LineApiService } from '../../../line/service/line-api.service';
import { SectionApiService } from '../../../section/service/section-api.service';
import { ResourceApiService } from '../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../reverse/service/reverse-api.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../material/service/material-api.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-reverse',
  templateUrl: './reverse.component.html',
  styleUrl: './reverse.component.scss'
})
export class ReverseComponent implements OnInit {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;
  plantMasterList: any;

  bookingDate:Date = new Date(); //= moment(new Date()).format('DD-MM-YY');
  defaultDocumentDateMoment = moment().format();
  docDate = new Date(this.defaultDocumentDateMoment);
  maxDate = new Date();
  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'CheckBox Column', def: 'checkbox' },
    { label: 'Posting Date', def: 'postingDate' },
    { label: 'Document No', def: 'DocumentNumber' },
    { label: 'Material', def: 'material' },
    { label: 'WorkCenter/Production Line', def: 'workCenter' },
    { label: 'Production Qty', def: 'productionQuantity' },
    { label: 'Type of Booking', def: 'typeOfBooking' },
    // { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  showMessageDialog = false;
  concatMessage: any;
  successMessageNumber: any = [0,132,186,188,191,193,195,17];

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private reverseAPI: ReverseApiService,
    private plantAPI: PlantApiService,
    private datePipe:DatePipe,
    private globalService:GlobalSharedService
  ) {
  }


  ngOnInit(): void {
    this.getMaster();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });

  }

  initForm() {
    this.bookingDate.setDate(this.bookingDate.getDate() - 1);
    this.registartionForm = this.fb.group({
      bookingDate: ['', [
        Validators.required,
      ]],
      plantId: ['', [
        Validators.required
      ]],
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

  
  // ----------------------------NetworkCall------------------------

  getMaster() {
    this.plantAPI.getAllPlantByParams({ allAssigned: 1, userId: this.globalService.getLoggedInUser()?.user_id }).subscribe({
      next: (res) => {
        let resultData = res['result']['rows'];
        this.plantMasterList = resultData;
        console.log('plantMasterList',this.plantMasterList)
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
      }
    });
  }

  getData() {
    try {
      let payload = {
        "postingDate":moment(new Date(this.bookingDate)).format('YYYY-MM-DD'),
        "plantId":this.registartionForm.value.plantId,
      }
      this.reverseAPI.getAllReverseDoc(payload).subscribe({
        next: (res) => {
          let resultData = res['result'];
          this.dataSource = resultData;
          this.dataSource.map(item=>{
            item.postingDate = moment(new Date(item.postingDate)).format('DD-MM-YYYY')
            item.checkbox = false
            if(item.workCenter){
              item.workCenter = item.workCenter+'/'+item.productionLine
            }else{
              item.workCenter = item.productionLine
            }
          })
          console.log("append",this.dataSource)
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
  onStatusChange(transcation_id){
    
    const transactionIndex = this.dataSource.findIndex(transaction => transaction.transcation_id === transcation_id);
    
    console.log("transactionIndex", transactionIndex);
    console.log("transcation_id", transcation_id);

    this.dataSource[transactionIndex]['checkbox']=!this.dataSource[transactionIndex]['checkbox'];
    console.log('checked',this.dataSource)
  }

  // prepareFormEdit(editRow) {
  //   this.editableId = editRow.material_weighing_elog_id;
  //   console.log('editRow',editRow);
  //   // this.bookingDate = new Date(editRow.posting_date);
  //   this.registartionForm.setValue({
  //     "bookingDate":'',
  //     "plantId": editRow.fk_plant_id,
  //     "cost_center": editRow.fk_section_id,
  //     "resourceId": editRow.fk_resource_id,
  //     "materialId": editRow.fk_material_id,
  //     "uom": editRow.uom,
  //     "quantity": editRow.quantity,
  //     "per_error": editRow.error,
  //     "cquantity": editRow.calculated_quantity,
  //   })

  // }
  addEditOperation() {
    console.log('add/edit ',this.dataSource)
    try {

      let filterPlant = this.plantMasterList.filter(item=> item.plant_id == this.registartionForm.value.plantId);
      

      let response = this.dataSource.filter(option=>option.checkbox===true).map((item)=>{
        return { 
          responseNumber: item.DocumentNumber, 
          date: moment(new Date(this.bookingDate)).format('YYYY-MM-DD'),
          typeOfBooking:item.typeOfBooking,
          material:item.material,
          productionLine:item.productionLine,
          transcationId:item.transcation_id,
          workCenter:item.workCenter,
          plant:filterPlant?.[0]?.['plant_code'],
          productionVersion:item.productionVersion
         }
      })
      const payload = Object.keys(response).map(key => response[key]);
      console.log(payload)
      this.reverseAPI.postReverseDoc(payload).subscribe({
        next: (res: any) => {
          if (res?.message!='Success') {
            this.dialog.warningDialog(res.message);
          }
          else {
            this.dialog.successDialog(GlobalConstants.addSuccess);
          }
          if(res?.result?.length>0){
            this.concatMessage=[];
            for(let i=0;i<res?.result?.length;i++){
              let sapResponse = res?.result?.[i]?.['return']?.[0];
              this.concatMessage.push(sapResponse);
              this.showMessageDialog = true;
            }
          }
          console.log('response ',this.concatMessage)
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
}
