import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
@Injectable({
  providedIn: 'root'
})
export class BisNormsService {

  constructor(public http : HttpServiceService) { }

       getSfgMaterial<T>(payload): Observable<T> {
          return this.http.getCallByParams(APIConstant.getSfgMaterial,payload);
        }
    
        getAllBisNorms<T>(payload): Observable<T> {
          return this.http.getCallByParams(APIConstant.getAllBisNorms,payload);
        }

        addBisNorms<T>(section: any): Observable<T> {
          return this.http.postMethod(APIConstant.addBisNorms, section);
        }
    
        updateBisNorms<T>(section: any): Observable<T> {
          return this.http.putMethod(APIConstant.updateBisNorms, section);
        }
    
        deleteBisNorms<T>(section: any): Observable<T> {
          return this.http.deleteMethod(APIConstant.deleteBisNorms, section);
        }
}
