import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';

@Injectable({
  providedIn: 'root'
})
export class EmsTagMasterService {

  constructor(public http : HttpServiceService) { }
  
     getEmsTagMaster<T>(payload): Observable<T> {
        return this.http.getCallByParams(APIConstant.getEmsTagMaster,payload);
      }
  
      addEmsTagMaster<T>(section: any): Observable<T> {
        return this.http.postMethod(APIConstant.addEmsTagMaster, section);
      }
  
      updateEmsTagMaster<T>(section: any): Observable<T> {
        return this.http.putMethod(APIConstant.updateEmsTagMaster, section);
      }
  
      deleteEmsTagMaster<T>(section: any): Observable<T> {
        return this.http.deleteMethod(APIConstant.deleteEmsTagMaster, section);
      }
  }
  