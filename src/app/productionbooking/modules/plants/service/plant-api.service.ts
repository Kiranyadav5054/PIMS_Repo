import { Injectable } from '@angular/core';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddPlant, AddPlantMapping, DeletePlant, DeletePlantMapping, UpdatePlant, UpdatePlantMapping } from '../model/plant.model';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Injectable({
  providedIn: 'root'
})
export class PlantApiService {

  constructor(public http: HttpServiceService, public globalService:GlobalSharedService) { }

  getAllPlant<T>(): Observable<T> {
    let user = {
      userId:this.globalService.getLoggedInUser()?.user_id
    }
    console.log("user",user);
    
    return this.http.getCallByParams(APIConstant.getPlants,user);
  }
  getAllPlantByParamsUser<T>(): Observable<T> {//changes for active inactive only for master
    let user = {
      userId:this.globalService.getLoggedInUser()?.user_id,
      isMaster:1
    }
    return this.http.getCallByParams(APIConstant.getPlants,user);
  }
  getAllPlantByParams<T>(data): Observable<T> {
    
    
    return this.http.getCallByParams(APIConstant.getPlants,data);
  }


  addPlant<T>(plant: AddPlant): Observable<T> {
    return this.http.postMethod(APIConstant.addPlant, plant);
  }

  updatePlant<T>(plant: UpdatePlant): Observable<T> {
    return this.http.putMethod(APIConstant.updatePlant, plant);
  }

  updatePlantSelection<T>(data): Observable<T> {
    return this.http.putMethod(APIConstant.updatePlantSelection, data);
  }

  deletePlant<T>(plant: DeletePlant): Observable<T> {
    return this.http.deleteMethod(APIConstant.deletePlant, plant);
  }

  getAllPlantMapping<T>(plant): Observable<T> {
    return this.http.getCallByParams(APIConstant.getPlantsMapping,plant);
  }

  addPlantMapping<T>(plantMapping: AddPlantMapping): Observable<T> {
    return this.http.postMethod(APIConstant.addPlantMapping, plantMapping);
  }

  updatePlantMapping<T>(plant: UpdatePlantMapping): Observable<T> {
    return this.http.putMethod(APIConstant.updatePlantMapping, plant);
  }

  deletePlantMapping<T>(plant: DeletePlantMapping): Observable<T> {
    return this.http.deleteMethod(APIConstant.deletePlantMapping, plant);
  }

  getPlantStatusByParams<T>(data): Observable<T> {
    return this.http.getCallByParams(APIConstant.getPlantsStatus,data);
  }


}
