import { Injectable } from '@angular/core';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { AddPlant, AddPlantMapping, DeletePlant, DeletePlantMapping, UpdatePlant, UpdatePlantMapping } from '../model/plant.model';
import { Observable } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class PlantApiService {

  constructor(public http: HttpServiceService) { }

  getAllPlant<T>(): Observable<T> {
    return this.http.getCall(APIConstant.getPlants);
  }

  addPlant<T>(plant: AddPlant): Observable<T> {
    return this.http.postMethod(APIConstant.addPlant, plant);
  }

  updatePlant<T>(plant: UpdatePlant): Observable<T> {
    return this.http.putMethod(APIConstant.updatePlant, plant);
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


}
