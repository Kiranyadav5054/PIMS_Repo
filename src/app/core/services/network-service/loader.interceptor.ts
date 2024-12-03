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
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { GlobalSharedService } from '../globalShared.service';
import { APIConstant } from '../../constants/api.constants';
import { LoaderService } from '../loader/loader.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LoaderInterceptor implements HttpInterceptor {

  private excludeURL: string[] = [
    APIConstant.getProductionVersion,
    APIConstant.getPlantsStatus
  ]
  constructor(private loaderService: LoaderService, 
    public globalService: GlobalSharedService,public router:Router) { }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    //!Exclude background API's from showing loader 
    if (this.excludeURL.some(url => request.url.includes(url))) {
      return next.handle(request);
    }

    this.loaderService.show();

    return next.handle(request).pipe(
      finalize(() => {
        this.loaderService.hide();
      }),
      catchError((error: any) => {
        if (error.status === 401)
        {
          this.globalService.clearUser();
          this.router.navigate(["auth"]);
        }

        // Return an observable to satisfy the catchError requirement
        return throwError(() => error);
      })
    );
  }
}
