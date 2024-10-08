import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddStoppageTph, DeleteMapping, UpdateMapping } from '../model/stoppage-tph.model';

@Injectable({
  providedIn: 'root'
})
export class StoppageTphApiService {

  constructor(public http: HttpServiceService) { }

  getAllStoppageTph<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllStoppageTph);
  }

  addStoppageTph<T>(payload: AddStoppageTph): Observable<T> {
    return this.http.postMethod(APIConstant.addStoppageTph, payload);
  }

  updateStoppageTph<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateStoppageTph, payload);
  }

  deleteStoppageTph<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteStoppageTph, payload);
  }
}
