import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Routes } from 'src/app/core/constants/routes.constant';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-session-loading',
  templateUrl: './session-loading.component.html',
  styleUrl: './session-loading.component.scss'
})
export class SessionLoadingComponent implements OnInit{

  showMessageDialog= false;

  constructor(public globalService:GlobalSharedService,private router: Router)
  {

  }
  ngOnInit(): void 
  {
    const user = this.globalService.getLoggedInUser();

    if(user)
    {
      if(user?.role)
        {
          this.router.navigate([Routes.dashboard]);
        }
        else
        {
          this.showMessageDialog = true;
        }    
    }
    else
    {
      this.handleClose();
    }
    
  }

  handleClose()
  {
    this.globalService.clearUser();
    this.router.navigate([Routes.auth])
  }

}
