import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReverseComponent } from './component/reverse/reverse.component';

const routes: Routes = [
  { path: '', redirectTo: 'reverse', pathMatch: "full" },
  { path: 'reverse', component: ReverseComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReverseRoutingModule { }
