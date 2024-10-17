import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterialWeighingElog, DeleteMapping, GetMaterialWeighingElog, UpdateMapping } from '../model/material-weighing-elog.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialWeighingElogApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterialWeighingElog<T>(payload: GetMaterialWeighingElog): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllMaterialWeighingElog, payload);
  }

  addMaterialWeighingElog<T>(payload: AddMaterialWeighingElog): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterialWeighingElog, payload);
  }

  updateMaterialWeighingElog<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterialWeighingElog, payload);
  }

  deleteMaterialWeighingElog<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterialWeighingElog, payload);
  }
}
