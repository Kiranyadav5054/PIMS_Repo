import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { MigoApiService } from '../../../service/migo-api.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { PlantApiService } from '../../../../plants/service/plant-api.service';
import { LineApiService } from '../../../../line/service/line-api.service';
import { SectionApiService } from '../../../../section/service/section-api.service';
import { ResourceApiService } from '../../../../resource/service/resource-api.service';
// import { MaterialApiService } from '../../../migo/service/migo-api.service';
import { CommunicationService } from '../../../service/communication.service';
import * as moment from 'moment';
import { MaterialApiService } from '../../../../material/service/material-api.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-migo-details',
  templateUrl: './migo-details.component.html',
  styleUrl: './migo-details.component.scss'
})
export class MigoDetailsComponent implements OnInit {
  editableId: any;
  isLoading = false;
  buttonDisable = false;
  filterColumn: any;
  uom:string='TO';  
  sectionMasterList: any;
  plantMasterList: any;
  lineMasterList: any;
  fromMaterialMasterList: any;
  destMaterialMasterList: any;
  moveTypeList:any;
  resourceMasterList: any;
  fromStorageLocationList:any;
  destStorageLocationList:any;
  migoQuantity:any;
  costCenterList:any;
  bookingDate = moment(new Date()).format('DD-MM-YY');
  docDate = moment(new Date()).format('DD-MM-YY');
  maxDate = new Date();
  mtypeId:any;
  @Input() migoDetails:any;
  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Posting Date', def: 'migo_posting_date' },
    { label: 'Plant', def: 'plant_code' },
    { label: 'Cost Center', def: 'migo_cost_center' },
    { label: 'Quantity', def: 'quantity' },//quantity,powerCategory,current,last
    { label: 'Power Category', def: 'powerCategory' },
    { label: 'UOM', def: 'uom' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  constructor(private fb: FormBuilder,
    private dialog: DialogService,
    private migoAPI: MigoApiService,
  ) {
    console.log(this.moveTypeList)

  }

  ngOnInit(): void {
    this.uom = 'TO';
    console.log("migoDetails",this.migoDetails)
    // this.getData();
    this.initForm();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
  }


  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  
  // ----------------------------NetworkCall------------------------

  // getData() {
  //   try {
  //     this.migoAPI.getMigoQuantity(this.migoDetails).subscribe({
  //       next: (res) => {
  //         let resultData = res['result']['rows'];
  //         this.dataSource = resultData;
  //         this.dataSource.map(item=>{
  //           item.migo_posting_date = moment(new Date(item.migo_posting_date)).format('DD-MM-YYYY')
  //         })
  //       },
  //       error: (error) => {
  //         console.log(GlobalConstants.apiError, error);
  //         this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
  //       }
  //     });
  //   }
  //   catch (err) {
  //   }
  // }

}
