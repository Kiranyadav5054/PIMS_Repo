import { Injectable } from '@angular/core';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
// import { AddCement, AddCementMapping, DeleteCement, DeleteCementMapping, UpdateCement, UpdateCementMapping } from '../model/plant.model';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Injectable({
  providedIn: 'root'
})
export class CementApiService {

  constructor(public http: HttpServiceService, public globalService:GlobalSharedService) { }

  // getAdvancedBooking<T>(): Observable<T> {
    
  //   return this.http.getCall(APIConstant.advancedBookingCement);
  // }
  getAdvancedBooking<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.advancedBookingCement, payload);
  }
}
