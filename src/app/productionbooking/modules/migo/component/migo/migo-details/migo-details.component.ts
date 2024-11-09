import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-migo-details',
  templateUrl: './migo-details.component.html',
  styleUrl: './migo-details.component.scss'
})
export class MigoDetailsComponent implements OnInit {
  filterColumn: any;
  migoDetailsQty:any=[];
  @Input() migoDetails:any;
  // @Input() migoQuantity:any;
  dfsgdjfshkdgf:any;
  
  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Posting Date', def: 'migo_posting_date' },
    { label: 'Plant', def: 'plant_code' },
    { label: 'Power Category', def: 'powerCategory' },
    { label: 'Quantity', def: 'quantity' },
    { label: 'UOM', def: 'uom' },
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;
  @Output() newItemEvent = new EventEmitter<any>();

  constructor(private fb: FormBuilder,
    // private dialog: DialogService,
    // private migoAPI: MigoApiService,
  ) {
    this.dfsgdjfshkdgf = this.migoDetails;
    console.log("migoDetails c  ",this.dfsgdjfshkdgf)
  }

  ngOnInit(): void {
    console.log('---',this.migoDetails)
    this.filterColumn = this.displayedColumns.map((item,i) => {
      this.migoDetailsQty.push('');
      return item.def
    });
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = '';
  }

  onGlobalFilter(table: Table, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  updateCalculatedQty(migoDetailsQty,i){
    this.migoDetails[i]['quantity']=migoDetailsQty
    // this.migoDetailsQty[i]=migoDetailsQty;
    // this.dfsgdjfshkdgf = this.migoDetails;
    // console.log("migoDetails up  ",this.dfsgdjfshkdgf)
    // let migoDetailsQtysend = [migoDetailsQty,i]
    // this.migoQuantity=this.migoDetails.reduce((total, obj) => obj.quantity + total,0)
    console.log('this.migoDetails1',this.migoDetails)
    this.newItemEvent.emit(this.migoDetails );
  }

  

}
