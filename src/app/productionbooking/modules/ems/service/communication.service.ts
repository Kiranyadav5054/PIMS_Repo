import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';


@Injectable({
  providedIn: 'root'
})
export class CommunicationService {
  constructor(public http: HttpServiceService) { }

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


  public clearDataSubject = new Subject<boolean>();
  public clearDataFunction = this.clearDataSubject.asObservable();



  clearData(){
    this.clearDataSubject.next(true);
  }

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
  getAllEMSData<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.emsGetData, payload);
  }

  getCementEMSData<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.emsCementGetData, payload);
  }

  saveEmsData<T>(payload): Observable<T> {
    return this.http.postMethod(APIConstant.saveEmsData, payload);
  }
}
