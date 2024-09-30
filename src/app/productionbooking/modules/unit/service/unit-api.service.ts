import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddUnit, DeleteUnit, GetUnit, UpdateUnit } from '../model/unit.model';

@Injectable({
  providedIn: 'root'
})
export class UnitApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetUnit>():Observable<GetUnit>
  {
    return this.http.getCall(APIConstant.getUnits);
  }

  add<T>(unit:AddUnit):Observable<T>
  {
    return this.http.postMethod(APIConstant.addUnit,unit);
  }

  update<T>(unit:UpdateUnit):Observable<T>{
    return this.http.putMethod(APIConstant.updateUnit,unit);
  }

  delete<T>(unit:DeleteUnit):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteUnit,unit);
  }
}
