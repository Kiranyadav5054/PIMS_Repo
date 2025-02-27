import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommunicationService {

  public bookingSubject = new Subject<void>();
  public bookingFunction = this.bookingSubject.asObservable();


  public bookingFromSubject = new Subject<void>();
  public bookingFromFunction = this.bookingFromSubject.asObservable();

  public sendToComponentTableSubject = new Subject<void>();
  public sendToComponentTableFunction = this.sendToComponentTableSubject.asObservable();

  public sendToFromComponentTableSubject = new Subject<void>();
  public sendToFromComponentTableFunction = this.sendToFromComponentTableSubject.asObservable();

  public sendToProductionQtySubject = new Subject<void>();
  public sendToProductionQtyFunction = this.sendToProductionQtySubject.asObservable();

  public sendFromProductionQtySubject = new Subject<void>();
  public sendFromProductionQtyFunction = this.sendFromProductionQtySubject.asObservable();

  public sendToReconcilitionQtySubject = new Subject<void>();
  public sendToReconcilitionQtyFunction = this.sendToReconcilitionQtySubject.asObservable();

  public workCenterSubject = new Subject<void>();
  public workCenterFunction = this.workCenterSubject.asObservable();

  public productioVersionSubject = new Subject<void>();
  public productioVersionFunction = this.productioVersionSubject.asObservable();

  public workCenterSubjectToMaterial = new Subject<void>();
  public workCenterSubjectToMaterialFunction = this.workCenterSubjectToMaterial.asObservable();

  public bookToSubject = new Subject<void>();
  public bookingToFunction = this.bookToSubject.asObservable();

  public RunHrsFromFlushingSubject = new Subject<void>();
  public RunHrsFromFlushingSubjectFunction = this.RunHrsFromFlushingSubject.asObservable();

  public requestRunHrsFromFlushingSubject = new Subject<void>();
  public requestRunHrsFromFlushingSubjectFunction = this.requestRunHrsFromFlushingSubject.asObservable();

  public sendToPowerSubject = new Subject<void>();
  public receiveToPowerFunction = this.sendToPowerSubject.asObservable();

  constructor() { }

  sendbookingDetails(data)
  {
    this.bookingSubject.next(data);
  }

  sendbookingDetailsFromMaterial(data){
    this.bookingFromSubject.next(data);
  }

  sendBookingDetailsToMaterial(data){
    this.bookToSubject.next(data);
  }


  sendToComponentTable(data){
    this.sendToComponentTableSubject.next(data);
  }

  sendToFromComponentTable(data){
    this.sendToFromComponentTableSubject.next(data);
  }

  sendProductionQuantity(data){
    this.sendToProductionQtySubject.next(data);
  }

  sendFromProductionQuantity(data){
    this.sendFromProductionQtySubject.next(data);
  }

  sendToReconcilitionQty(data){
    this.sendToReconcilitionQtySubject.next(data);
  }

  sendWorkCenter(data){
    this.workCenterSubject.next(data);
  }

  sendProductionVersion(data){
    this.productioVersionSubject.next(data);
  }

  sendWorkCenterToMaterial(data){
    this.workCenterSubjectToMaterial.next(data);
  }

  sendRunHrsFromFlushing(data){
    this.RunHrsFromFlushingSubject.next(data);
  }

  requestRunHrsFromFlushing(data){
    this.requestRunHrsFromFlushingSubject.next(data);
  }

  sendToPower(data){
    this.sendToPowerSubject.next(data);
  }
}
