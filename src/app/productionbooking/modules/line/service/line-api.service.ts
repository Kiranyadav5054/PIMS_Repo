import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddLine, DeleteLine, GetLine, UpdateLine } from '../model/line.model';

@Injectable({
  providedIn: 'root'
})
export class LineApiService {

  constructor(public http : HttpServiceService) 
  { }

  getAll<GetLine>():Observable<GetLine>
  {
    return this.http.getCall(APIConstant.getLines);
  }

  getAllParam<GetLine>(params):Observable<GetLine>
  {
    return this.http.getCallByParams(APIConstant.getLines,params);
  }

  add<T>(unit:AddLine):Observable<T>
  {
    return this.http.postMethod(APIConstant.addLine,unit);
  }

  update<T>(unit:UpdateLine):Observable<T>{
    return this.http.putMethod(APIConstant.updateLine,unit);
  }

  delete<T>(unit:DeleteLine):Observable<T>{
    return this.http.deleteMethod(APIConstant.deleteLine,unit);
  }
}
