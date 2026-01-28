import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommunicationService {

  public bookingSubject = new Subject<void>();
  public bookingFunction = this.bookingSubject.asObservable();


  public sendToComponentTableSubject = new Subject<void>();
  public sendToComponentTableFunction = this.sendToComponentTableSubject.asObservable();

  public sendToProductionQtySubject = new Subject<void>();
  public sendToProductionQtyFunction = this.sendToProductionQtySubject.asObservable();

  public sendToReconcilitionQtySubject = new Subject<void>();
  public sendToReconcilitionQtyFunction = this.sendToReconcilitionQtySubject.asObservable();

  public workCenterSubject = new Subject<void>();
  public workCenterFunction = this.workCenterSubject.asObservable();

  public sendToElogSubject = new Subject<void>();
  public sendToElogFunction = this.sendToElogSubject.asObservable();

  constructor() { }

  sendbookingDetails(data)
  {
    this.bookingSubject.next(data);
  }


  sendToComponentTable(data){
    this.sendToComponentTableSubject.next(data);
  }

  sendProductionQuantity(data){
    this.sendToProductionQtySubject.next(data);
  }

  sendToReconcilitionQty(data){
    this.sendToReconcilitionQtySubject.next(data);
  }

  sendWorkCenter(data){
    this.workCenterSubject.next(data);
  }

  sendElogData(data){
    this.sendToElogSubject.next(data);
  }
}
