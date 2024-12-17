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

  public coalSpecificHeatSubject = new Subject<void>();
  public coalSpecificHeatFunction = this.coalSpecificHeatSubject.asObservable();

  public afrSpecificHeatSubject = new Subject<void>();
  public afrSpecificHeatFunction = this.afrSpecificHeatSubject.asObservable();

  public coalTotalSpecificHeatSubject = new Subject<void>();
  public coalTotalSpecificHeatFunction = this.coalTotalSpecificHeatSubject.asObservable();

  public afrTotalSpecificHeatSubject  = new Subject<void>();
  public afrTotalSpecificHeatFunction = this.afrTotalSpecificHeatSubject.asObservable();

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

  sendToCoalSpecificHeat(data){
    this.coalSpecificHeatSubject.next(data);
  }

  sendToARFSpecificHeat(data){
    this.afrSpecificHeatSubject.next(data);
  }

  sendTotalCoalSpecificHeat(data){
    this.coalTotalSpecificHeatSubject.next(data);
  }

  sendTotalARFSpecificHeat(data){
    this.afrTotalSpecificHeatSubject.next(data);
  }

}
