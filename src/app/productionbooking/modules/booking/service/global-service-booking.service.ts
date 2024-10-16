import { Injectable } from '@angular/core';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalServiceBookingService {

  constructor(private httpsService: HttpServiceService) {

  }


 
}
