import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
  HttpResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(
    // private toastr: ToastrService,
    private router: Router
  ) {

  }
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      tap(evt => {
        if (evt instanceof HttpResponse) {
          if (evt.status === 200 || evt.status === 200) {
            // this.globalService.setLoaderToggleFlag(false);
          }
        }
      }),
      catchError(error => {
        if (error instanceof HttpErrorResponse && (error.status === 401)) {
          sessionStorage.clear();
          // this.toastr.error('Session expired');
          this.router.navigate(['/login']);
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 500)) {
          // this.toastr.error('500 Internal Server Error');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 502)) {
          // this.toastr.error('502 Bad Gateway');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 503)) {
          // this.toastr.error('503 Service Unavailable/Please check internet');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 504)) {
          // this.toastr.error('504 Gateway Timeout');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 408)) {
          // this.toastr.error('504 Request Timeout');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 404)) {
          // this.toastr.error('404 Not Found');
          return throwError(error);
        } else if (error instanceof HttpErrorResponse && (error.status === 0)) {
          // this.toastr.error(`Please contact administrator.`, `Server Error!`);
          return throwError(error);
        } else {
          return throwError(error);
        }
      }));
  }
}
