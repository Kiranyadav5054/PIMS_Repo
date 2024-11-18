import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddFactor, DeleteFactor, GetFactor, UpdateFactor } from '../model/factor.model';

@Injectable({
  providedIn: 'root'
})
export class FactorApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetFactor>():Observable<GetFactor>
  {
    return this.http.getCall(APIConstant.getFactors);
  }
  getFactorValue<GetFactor>():Observable<GetFactor>
  {
    return this.http.getCall(APIConstant.getFactorValue);
  }

  add<T>(unit:AddFactor):Observable<T>
  {
    return this.http.postMethod(APIConstant.addFactor,unit);
  }

  update<T>(unit:UpdateFactor):Observable<T>{
    return this.http.putMethod(APIConstant.updateFactor,unit);
  }

  delete<T>(unit:DeleteFactor):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteFactor,unit);
  }
}
