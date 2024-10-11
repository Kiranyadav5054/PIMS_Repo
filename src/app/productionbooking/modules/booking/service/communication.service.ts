import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommunicationService {

  public bookingSubject = new Subject<void>();
  public bookingFunction = this.bookingSubject.asObservable();

  constructor() { }

  sendbookingDetails(data)
  {
    this.bookingSubject.next(data);
  }
}
