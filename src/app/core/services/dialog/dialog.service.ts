import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Message } from 'primeng//api';
import Swal, { SweetAlertResult } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})

// **-----------How to use this service created ASHISH RHATWAL -----------
/** 
Import in constructor ---> public confirmationDialogService:DialogService

on Button RightClickDirective call the required function.
This service takes three parameter (Title,Message,Function) ** Function you want to call on confirm Button


this.confirmationDialogService.confirmDialog('Are you sure?','If yes please click button',()=>{
  this.YourFunctionName();
})*/
// **-----------How to use this service END -----------


export class DialogService {

  constructor(private _snackBar: MatSnackBar, private messageService: MessageService, public confirmationService: ConfirmationService) { }

  confirmDialog(title: string, message: string, onConfirm: () => void) {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-info-circle',
      acceptIcon: "none",
      rejectIcon: "none",
      rejectButtonStyleClass: "p-button-text",
      accept: () => {
        onConfirm();
      },
      reject: () => {
      }
    });
  }

  messageDialog(title: string, message: string, onConfirm: () => void) {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-info-circle',
      acceptIcon: "none",
      rejectVisible:false,
      rejectIcon: "none",
      rejectButtonStyleClass: "p-button-text",
      accept: () => {
        onConfirm();
      },
      reject: () => {
      }
    });
  }

  // confirmDialog(title: string, message: string, onConfirm: () => void) {
  //   Swal.fire({
  //     html: `<div class="logo">
  //     <img style="width:200px;"  alt="log-image" />
  //     <div class='f-15 mt-2 alert-dialog-box-title-css'>${title}</div>
  //     <div class='f-15 alert-dialog-box-title-css'>${message}</div>
  //   </div>`,
  //     showCancelButton: true,
  //     confirmButtonColor: '',
  //     confirmButtonText: 'Yes',
  //     cancelButtonText: 'No'
  //   }).then((result) => {
  //     if (result.isConfirmed) {
  //       onConfirm();
  //     } else {
  //       close();
  //     }
  //   })
  // }



  successDialog(msg) {
      this.messageService.clear();
      this.messageService.add({ severity: 'success', summary: 'Success', detail: msg });
    }

  newMessageDialog(msg) {
      this.messageService.clear();
      this.messageService.add({ severity: 'success', summary: 'New Message', detail: msg });

    }


  errorDialog(msg) {
      this.messageService.clear();
      this.messageService.add({ severity: 'error', summary: 'Error', detail: msg });
    }

  warningDialog(msg) {
      this.messageService.clear();
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: msg });

    }

  infoDialog(msg) {
      this.messageService.clear();
      this.messageService.add({ severity: 'info', summary: 'Information', detail: msg });
    }

    async pleaseWaitDialog() {

      return Swal.fire({
        html: `
      <div class="container">
        <div class="row">
            <div class="col-12">
                <h6>Validating from server. Please wait . . . . .</h6>
            </div>
            <div class="d-flex justify-content-center">
            <div class="sr-only" role="status">
             </div>
             </div>            
        </div>
      </div>
  `,
        width: '450px',
        padding: '40px',
        showConfirmButton: false,
      });

    }


  toastAlert(msg) {
      this._snackBar.open(msg, 'ok', { duration: 3000 });
    }

}
