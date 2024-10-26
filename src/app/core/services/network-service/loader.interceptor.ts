// import { HttpInterceptorFn } from '@angular/common/http';

// export const loaderInterceptor: HttpInterceptorFn = (req, next) => {
//   return next(req);
// };

import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
} from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { GlobalSharedService } from '../globalShared.service';
import { APIConstant } from '../../constants/api.constants';
import { LoaderService } from '../loader/loader.service';

@Injectable({
  providedIn: 'root'
})
export class LoaderInterceptor implements HttpInterceptor {
  
  private excludeURL:string[] = [
    APIConstant.getProductionVersion
  ]
  constructor(private loaderService:LoaderService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    //!Exclude background API's from showing loader 
    if(this.excludeURL.some(url=>request.url.includes(url))){
      return next.handle(request);
    }

    this.loaderService.show();

    return next.handle(request).pipe(
      finalize(() => {
        this.loaderService.hide();
      }) // Stop showing loader when response arrives
    );
  }
}
