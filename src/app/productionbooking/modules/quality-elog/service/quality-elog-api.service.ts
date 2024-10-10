import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddQualityElog, DeleteMapping, UpdateMapping } from '../model/quality-elog.model';

@Injectable({
  providedIn: 'root'
})
export class QualityElogApiService {

  constructor(public http: HttpServiceService) { }

  getAllQualityElog<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllQualityElog);
  }

  addQualityElog<T>(payload: AddQualityElog): Observable<T> {
    return this.http.postMethod(APIConstant.addQualityElog, payload);
  }

  updateQualityElog<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateQualityElog, payload);
  }

  deleteQualityElog<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteQualityElog, payload);
  }
}
