import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddMaterialWeighingElogNew, DeleteMapping, GetMaterialWeighingElogNew, UpdateMapping } from '../model/material-weighing-elog-new.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialWeighingElogNewApiService {

  constructor(public http: HttpServiceService) { }

  getAllMaterialWeighingElogNew<T>(payload: GetMaterialWeighingElogNew): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllMaterialWeighingElogNew, payload);
  }

  addMaterialWeighingElogNew<T>(payload: AddMaterialWeighingElogNew): Observable<T> {
    return this.http.postMethod(APIConstant.addMaterialWeighingElogNew, payload);
  }

  updateMaterialWeighingElogNew<T>(payload: UpdateMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updateMaterialWeighingElogNew, payload);
  }

  deleteMaterialWeighingElogNew<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteMaterialWeighingElogNew, payload);
  }
}
