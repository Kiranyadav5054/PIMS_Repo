import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
//import { AddSectionMaster, AddSectionType, DeleteSectionMaster, DeleteSectionType, UpdateSectionMaster, UpdateSectionType } from '../model/section.model';
import { APIConstant } from 'src/app/core/constants/api.constants';
@Injectable({
  providedIn: 'root'
})
export class SectionMappingService {

  constructor(public http: HttpServiceService) { }

  // getAllSectionMasterParams<T>(payload): Observable<T> {
  //   return this.http.getCallByParams(APIConstant.getSectionMapping,payload);
  // }

  getAllSectionMapping<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getSectionMapping);
  }

  addSectionMapping<T>(section: any): Observable<T> {
      return this.http.postMethod(APIConstant.addSectionMapping, section);
    }
  
    updateSectionMapping<T>(section: any): Observable<T> {
      return this.http.putMethod(APIConstant.updateSectionMapping, section);
    }
  
    deleteSectionMapping<T>(section: any): Observable<T> {
      return this.http.deleteMethod(APIConstant.deleteSectionMapping, section);
    }
}
