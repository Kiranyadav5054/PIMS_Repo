import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';

@Injectable({
  providedIn: 'root'
})
export class ProductionMasterService {

  constructor(public http : HttpServiceService) { }

   getAllMaterialParams<T>(payload): Observable<T> {
      return this.http.getCallByParams(APIConstant.getProductionMaster,payload);
    }

    addProductionTag<T>(section: any): Observable<T> {
      return this.http.postMethod(APIConstant.addProductionTag, section);
    }

    updateProductionTag<T>(section: any): Observable<T> {
      return this.http.putMethod(APIConstant.updateProductionTag, section);
    }

    deleteProductionTag<T>(section: any): Observable<T> {
      return this.http.deleteMethod(APIConstant.deleteProductionTag, section);
    }
}
