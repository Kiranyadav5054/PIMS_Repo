import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { CommunicationService } from '../../service/communication.service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';

@Component({
  selector: 'app-ems-details',
  templateUrl: './ems-details.component.html',
  styleUrl: './ems-details.component.scss'
})
export class EmsDetailsComponent {

  @Input() cementEMSData:any=[];
  @Input() otherEMSData:any=[];
  @ViewChild('filter') filter!: ElementRef;
  dataSource: any;
  loading: any;
  filterColumn: any;
  private destroy$ = new Subject<void>();
  updatedArray: any=[];
  isLoading: any;
  plant_code: any;
  posting_date: any;
  type: any;
  enableFlag: boolean=false;
  constructor( private communicationService: CommunicationService, private dialog: DialogService,) {
   
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  ngOnInit(){
    this.communicationService.bookingFunction.pipe(takeUntil(this.destroy$), debounceTime(300))
    .subscribe((bookingDetail: any) => {
        console.log(bookingDetail)
        this.dataSource=bookingDetail.result
        this.plant_code=bookingDetail.plantCode
        this.posting_date=bookingDetail.postingDate
        this.type=bookingDetail.type

    })

    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'EMS Tag Name', def: 'ems_tag_name' },
    { label: 'EMS Tag Description', def: 'ems_tag_desc' },
    { label: 'EMS Tag Formula Key', def: 'ems_tag_formula_key' },
    { label: 'Initial Counter Value', def: 'opc_initial_value' },
    { label: 'Final Counter Value', def: 'opc_last_value' },
    { label: 'Difference', def: 'final_value' },
    { label: 'Updated Final Counter Value', def: 'updated_opc_last_value' },
    { label: 'Updated Difference', def: 'updated_final_value' },
  
  ];


calculatedValues(data,value){
  let index=this.dataSource.findIndex(item => item.ems_tag_name ==  data.ems_tag_name && item.ems_tag_desc ==  data.ems_tag_desc && item.opc_initial_value ==  data.opc_initial_value && item.ems_tag_name ==  data.ems_tag_name&& item.opc_last_value ==  data.opc_last_value)
  
  this.dataSource[index].updated_opc_last_value=parseFloat(value)
  this.dataSource[index].updated_final_value= this.dataSource[index].updated_opc_last_value  - this.dataSource[index].opc_initial_value
      if(parseFloat(value) !=0){
       // this.updatedArray.push(this.dataSource[index])
       let res=this.updatedArray.find(item => item.ems_tag_name ==  this.dataSource[index].ems_tag_name && item.ems_tag_desc ==  this.dataSource[index].ems_tag_desc && item.opc_initial_value ==  this.dataSource[index].opc_initial_value && item.ems_tag_name ==  this.dataSource[index].ems_tag_name&& item.opc_last_value ==  this.dataSource[index].opc_last_value)
       console.log(res)
       if(res=='undefined' || res==undefined){
        this.updatedArray.push(this.dataSource[index])
       }else{
        for(let i=0;i<=this.updatedArray.length; i++){
          
          if(this.updatedArray[i] && this.updatedArray[i].ems_tag_name && this.updatedArray[i].ems_tag_name ==  this.dataSource[index].ems_tag_name && this.updatedArray[i].ems_tag_desc ==  this.dataSource[index].ems_tag_desc && this.updatedArray[i].opc_initial_value ==  this.dataSource[index].opc_initial_value && this.updatedArray[i].ems_tag_name ==  this.dataSource[index].ems_tag_name&& this.updatedArray[i].opc_last_value ==  this.dataSource[index].opc_last_value ){
            this.updatedArray[i].updated_opc_last_value=this.dataSource[index].updated_opc_last_value;
            this.updatedArray[i].updated_final_value=this.dataSource[index].updated_final_value;
         }
       }
       }

       if(this.updatedArray.length !=0){
        this.enableFlag=true
       }
        // if(this.updatedArray.length==0){
        //   this.updatedArray.push(this.dataSource[index])
        // }
        // else{
        //   for(let i=0;i<=this.updatedArray.length; i++){
        //     if( this.updatedArray[i].ems_tag_name ==  this.dataSource[index].ems_tag_name && this.updatedArray[i].ems_tag_desc ==  this.dataSource[index].ems_tag_desc && this.updatedArray[i].opc_initial_value ==  this.dataSource[index].opc_initial_value && this.updatedArray[i].ems_tag_name ==  this.dataSource[index].ems_tag_name&& this.updatedArray[i].opc_last_value ==  this.dataSource[index].opc_last_value ){
        //       this.updatedArray[i].updated_opc_last_value=this.dataSource[index].updated_opc_last_value;
        //       this.updatedArray[i].updated_final_value=this.dataSource[index].updated_final_value;
        //    }
        //  }
        // }

        
      }
  }

 save() {
   console.log(this.updatedArray)
  //  if(this.type=="Other"){
  //   for(let i=0;i<this.updatedArray.length; i++){
  //     if( this.updatedArray[i] && this.updatedArray[i].ems_tag_name ){
  //       this.updatedArray[i].plant_code=this.plant_code;
  //       this.updatedArray[i].posting_date=this.posting_date;
  //       this.updatedArray[i].is_cement= 0;
  //     }
     
  //   }
  //  }else{
  //   for(let i=0;i<this.updatedArray.length; i++){
  //     if( this.updatedArray[i] && this.updatedArray[i].ems_tag_name ){
  //     this.updatedArray[i].plant_code=this.plant_code;
  //     this.updatedArray[i].posting_date=this.posting_date;
  //     this.updatedArray[i].is_cement= 1;
  //     }
  //   }
  //  }

  for(let i=0;i<this.updatedArray.length; i++){
    if( this.updatedArray[i] && this.updatedArray[i].ems_tag_name ){
      this.updatedArray[i].plant_code=this.plant_code;
      this.updatedArray[i].posting_date=this.posting_date;
    }
   
  }
   this.communicationService.saveEmsData(this.updatedArray).subscribe({
    next: (res: any) => {
    
      this.dialog.successDialog(res.result.message);
      console.log(res)
      this.updatedArray=[]

    },
    error: (error) => {
      console.log(GlobalConstants.apiError, error);
      this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
    }
  });
 
  }

}
