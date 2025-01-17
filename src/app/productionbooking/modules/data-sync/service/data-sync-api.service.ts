import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { DeleteMapping, GetDataSync} from '../model/data-sync.model';

@Injectable({
  providedIn: 'root'
})
export class DataSyncApiService {

  constructor(public http: HttpServiceService) { }

  getDataSync<T>(payload): Observable<T> {
    switch(payload){
      case 'MaterialSync':
        return this.http.getCallTimeout(APIConstant.getMaterialSync);
        break;
      case 'BomSync':
        return this.http.getCallTimeout(APIConstant.getBomSync);
        break;
      case 'RateRoutingSync':
        return this.http.getCallTimeout(APIConstant.getRateRoutingSync);
        break;
      case 'ProductionVersionSync':
        return this.http.getCallTimeout(APIConstant.getProductionVersionSync);
        break;
      case 'Delete':
        return this.http.deleteMethodTimeout(APIConstant.getFinalSync,{});
        break;
    }
  }
  // getBomSync<T>(): Observable<T> {
  //   return this.http.getCallTimeout(APIConstant.getBomSync);
  // }
  // getRateRoutingSync<T>(): Observable<T> {
  //   return this.http.getCallTimeout(APIConstant.getRateRoutingSync);
  // }
  // getProductionVersionSync<T>(): Observable<T> {
  //   return this.http.getCallTimeout(APIConstant.getProductionVersionSync);
  // }

  // deleteDataSync<T>(payload: DeleteMapping): Observable<T> {
  //   return this.http.deleteMethod(APIConstant.deleteDataSync, payload);
  // }
}
