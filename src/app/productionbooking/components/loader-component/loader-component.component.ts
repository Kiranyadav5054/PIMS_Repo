import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { LoaderService } from 'src/app/core/services/loader/loader.service';

@Component({
  selector: 'app-loader-component',
  templateUrl: './loader-component.component.html',
  styleUrl: './loader-component.component.scss'
})
export class LoaderComponentComponent implements OnInit {
  loading$ = this.loaderService.loading$;

  constructor(private loaderService: LoaderService) {
  }

  ngOnInit() {
  }
}