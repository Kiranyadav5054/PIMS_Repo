import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddFormula, DeleteMapping, GetFormula, UpdateMapping } from '../model/formula.model';

@Injectable({
  providedIn: 'root'
})
export class FormulaApiService {

  constructor(public http: HttpServiceService) { }

  getAllFormula<T>(payload: GetFormula): Observable<T> {
    return this.http.getCallByParams(APIConstant.getAllFormula, payload);
  }

  addFormula<T>(payload: AddFormula): Observable<T> {
    return this.http.postMethod(APIConstant.addFormula, payload);
  }

  updateFormula<T>(payload: UpdateMapping): Observable<T> {
    return this.http.postMethod(APIConstant.updateFormula, payload);
  }

  deleteFormula<T>(payload: DeleteMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteFormula, payload);
  }
}
