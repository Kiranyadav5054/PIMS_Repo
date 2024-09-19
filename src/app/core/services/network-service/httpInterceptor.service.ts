/**
 * This file will intercept all the HTTP calls and check for the error codes.
 * It provides common place for adding error messages on failure/error of any API.
 */

import { Injectable } from "@angular/core";
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from "rxjs";
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';


@Injectable()

export class GlobalHttpInterceptorService implements HttpInterceptor {

    constructor(private router: Router) {

    } //end of constructor
 
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
 
        return next.handle(req).pipe(catchError( (error) => {
               
            if (error instanceof HttpErrorResponse) {

                if (error.error instanceof ErrorEvent) {
                    
                    console.error("Error Event");
                } else {
       0             
                    switch (error.status) {
                        case 401:
                            sessionStorage.clear();

                            break;
                        case 403:

                            break;

                        case 422:

                            break;

                        default:

                    } //end of switch...case
                } //end of if...else condition checking for error type
            } else {

            } //end of if condition checking for HTTP error

            return throwError(error);
        })); //end of pipe
    } //end of intercept function
} //end of 'GlobalHttpInterceptorService' class