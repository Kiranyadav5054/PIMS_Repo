import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { uploadQualityElogMaterial, uploadQualityElogCoal } from '../model/quality-elog.model';

@Injectable({
  providedIn: 'root'
})
export class QualityElogApiService {

  constructor(public http: HttpServiceService) { }

  getAllQualityElog<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getAllQualityElog);
  }
  uploadQualityElogMaterial<T>(file: File): Observable<T> {
    let formParams = new FormData();
    formParams.append('file', file)
    return this.http.postMethod(APIConstant.uploadQualityElogMaterial, formParams)
  }
  uploadQualityElogCoal<T>(file: File): Observable<T> {
    let formParams = new FormData();
    formParams.append('file', file)
    return this.http.postMethod(APIConstant.uploadQualityElogCoal, formParams)
  }
}
