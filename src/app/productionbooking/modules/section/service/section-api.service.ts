import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddSectionMaster, AddSectionType, DeleteSectionMaster, DeleteSectionType, UpdateSectionMaster, UpdateSectionType } from '../model/section.model';
import { APIConstant } from 'src/app/core/constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class SectionApiService {

  constructor(public http: HttpServiceService) { }

  getAllSectionType<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getSectionType);
  }

  addSectionType<T>(section: AddSectionType): Observable<T> {
    return this.http.postMethod(APIConstant.addSectionType, section);
  }

  updateSectionType<T>(section: UpdateSectionType): Observable<T> {
    return this.http.putMethod(APIConstant.updateSectionType, section);
  }

  deleteSectionType<T>(section: DeleteSectionType): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteSectionType, section);
  }

  getAllSectionMaster<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getSectionMaster);
  }
  getAllSectionMasterParams<T>(payload): Observable<T> {
    return this.http.getCallByParams(APIConstant.getSectionMaster,payload);
  }

  addSectionMaster<T>(section: AddSectionMaster): Observable<T> {
    return this.http.postMethod(APIConstant.addSectionMaster, section);
  }

  updateSectionMaster<T>(section: UpdateSectionMaster): Observable<T> {
    return this.http.putMethod(APIConstant.updateSectionMaster, section);
  }

  deleteSectionMaster<T>(section: DeleteSectionMaster): Observable<T> {
    return this.http.deleteMethod(APIConstant.deleteSectionMaster, section);
  }


}
