import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { DialogService } from 'primeng/dynamicdialog';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { Table } from 'primeng/table';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { AddBom, UpdateBom } from '../../model/bom.model';
import * as moment from 'moment';

@Component({
  selector: 'app-bom-management',
  templateUrl: './bom-management.component.html',
  styleUrl: './bom-management.component.scss'
})
export class BomsManagementComponent {

  registartionForm: FormGroup;
  editableId: any;

  isLoading = false;
  buttonDisable = false;

  filterColumn: any;
  materialList:any;
  plantList:any;



  // ---------Table Content---------------
  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Material', def: 'material_code' },
    { label: 'Plant Code', def: 'plant_code' },
    { label: 'BOM Usg', def: 'bom_usg' },
    { label: 'AltBOM', def: 'alt_bom' },
    { label: 'Valid From', def: 'valid_from' },
    { label: 'Base Qty', def: 'base_quantity' },
    { label: 'Uom1', def: 'uom' },
    { label: 'BOM St', def: 'bom_st' },
    { label: 'Component', def: 'component' },
    { label: 'ICT', def: 'ict' },
    { label: 'Item', def: 'item' },
    { label: 'Uom2', def: 'uom2' },
    { label: 'Quantity', def: 'quantity' },
    { label: 'PrLoc', def: 'pr_loc' },
    { label: 'Action', def: 'action' }
  ];

  dataSource: any
  loading = false;
  @ViewChild('filter') filter!: ElementRef;

  addFormVisible = false;
  defaultFromDateMoment = moment('01-01-1990 12:00:00').format('DD-MM-YY HH:mm:ss');
  validFrom = new Date(this.defaultFromDateMoment);

  constructor(private fb: FormBuilder,
    private httpService: HttpServiceService,
    private dialog: DialogService
  ) { }


  ngOnInit(): void {
    this.getData();
    this.initForm();
    this.getMaterial();
    this.getPlants();
    this.filterColumn = this.displayedColumns.map(item => {
      return item.def
    });
  }

  initForm() {
    this.registartionForm = this.fb.group({
      materialId: ['', [
        Validators.required,
      ]],
      plantId: ['', [
        Validators.required
      ]],
      bomUsg: ['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(1), 
        Validators.max(100000)
      ]],
      altBom: ['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(1), 
        Validators.max(100000)
      ]],
      validFrom: ['', [
        Validators.required,
      ]],
      baseQuantity: ['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(1), 
        Validators.max(100000)
      ]],
      uom: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      bomSt: ['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(1), 
        Validators.max(100000)
      ]],
      component: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      ict: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      item: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      uom2: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
      ]],
      quantity: ['', [
        Validators.required,
        Validators.pattern("^[0-9]*$"), 
        Validators.min(0), 
        Validators.max(100000)
      ]],
      PrLoc: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s-_]+$/)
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

  formVisibleState() {
    this.addFormVisible = this.addFormVisible == true ? false : true;
  }

  // ----------------------------NetworkCall------------------------

  handleClose() {
    this.editableId = null;
    this.registartionForm.reset();
  }

  getPlants() {
    try {
      this.httpService.getCall(APIConstant.getPlants).subscribe(res => {
        let resultData = res['result']['rows'];
        console.log('resultData',resultData)
        this.plantList = resultData;
      }, err => {
        console.log(err)
      });
    }
    catch (err) {
      console.log(err)
    }
  }
  getMaterial() {
    try {
      this.httpService.getCall(APIConstant.getAllMaterial).subscribe(res => {
        let resultData = res['result']['rows'];
        console.log('resultData',resultData)
        this.materialList = resultData;
      }, err => {
        console.log(err)
      });
    }
    catch (err) {
      console.log(err)
    }
  }
  getData() {
    try {
      this.httpService.getCall(APIConstant.getBoms).subscribe(res => {

        let resultData = res['result']['rows'];

        this.dataSource = resultData;

      }, err => {
      });
    }
    catch (err) {

    }
  }

  prepareFormEdit(editRow) {
    this.addFormVisible = true;
    this.editableId = editRow.bom_id;
    console.log('editRow',editRow)
    this.validFrom = new Date(editRow.valid_from);
    this.registartionForm.setValue({
      materialId: editRow.fk_material_id,
      plantId: editRow.fk_plant_id,
      bomUsg: editRow.bom_usg,
      altBom: editRow.alt_bom,
      validFrom: new Date(editRow.valid_from),
      baseQuantity: editRow.base_quantity,
      uom: editRow.uom,
      bomSt: editRow.bom_st,
      component: editRow.component,
      ict: editRow.ict,
      item: editRow.item,
      uom2: editRow.uom2,
      quantity: editRow.quantity,
      PrLoc: editRow.pr_loc,
    })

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
        let payload :AddBom = {
          "materialId": this.registartionForm.value.materialId,
          "plantId": this.registartionForm.value.plantId,
          "bomUsg": this.registartionForm.value.bomUsg,
          "altBom": this.registartionForm.value.altBom,
          "validFrom": moment(this.registartionForm.value.validFrom).format('YYYY-MM-DD HH:mm:ss'),
          "baseQuantity": this.registartionForm.value.baseQuantity,
          "uom": this.registartionForm.value.uom,
          "bomSt": this.registartionForm.value.bomSt,
          "component": this.registartionForm.value.component,
          "ict": this.registartionForm.value.ict,
          "item": this.registartionForm.value.item,
          "uom2": this.registartionForm.value.uom2,
          "quantity": this.registartionForm.value.quantity,
          "PrLoc": this.registartionForm.value.PrLoc,
        }

        this.httpService.postMethod(APIConstant.addBom, payload).subscribe(response => {

          if (response?.result?.message) {
            this.dialog.warningDialog(response?.result?.message)
          }
          else {
            this.registartionForm.reset();
            this.getData();
            this.dialog.successDialog(GlobalConstants.addSuccess);
          }
          this.formVisibleState();
        }, err => {
          console.log(GlobalConstants.apiError, err);
          this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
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
      let payload:UpdateBom = {
        "bomId": this.editableId,
        "materialId": this.registartionForm.value.materialId,
        "plantId": this.registartionForm.value.plantId,
        "bomUsg": this.registartionForm.value.bomUsg,
        "altBom": this.registartionForm.value.altBom,
        "validFrom": moment(this.registartionForm.value.validFrom).format('YYYY-MM-DD HH:mm:ss'),
        "baseQuantity": this.registartionForm.value.baseQuantity,
        "uom": this.registartionForm.value.uom,
        "bomSt": this.registartionForm.value.bomSt,
        "component": this.registartionForm.value.component,
        "ict": this.registartionForm.value.ict,
        "item": this.registartionForm.value.item,
        "uom2": this.registartionForm.value.uom2,
        "quantity": this.registartionForm.value.quantity,
        "PrLoc": this.registartionForm.value.PrLoc,
      }

      this.httpService.putMethod(APIConstant.updateBom, payload).subscribe(response => {
        this.editableId = null;
        this.registartionForm.reset();
        this.getData();
        this.dialog.successDialog(GlobalConstants.editSuccess)
        this.formVisibleState();
      }, err => {
        this.dialog.warningDialog("Oops! Something went wrong.")
        console.log(GlobalConstants.apiError, err);

      })
    }
    else {
      this.dialog.warningDialog(GlobalConstants.formFieldMissing)
    }

  }

  deleteConfirm(item) {
    this.dialog.confirmDialog("Confirm", "Do you want to delete this bom", () => {
      this.delete(item);
    });
  }

  delete(item) {
    try {
      let payload = {
        "bomId": item.bom_id,
      }

      this.httpService.deleteMethod(APIConstant.deleteBom, payload).subscribe(response => {
        this.getData();
        this.dialog.successDialog(GlobalConstants.deleteSuccess);

      }, err => {
        this.dialog.successDialog(GlobalConstants.somethingWentWrong);
        console.log(GlobalConstants.apiError, err);

      })
    }
    catch (err) {
      console.log(GlobalConstants.functionError, err);

    }
  }
}
