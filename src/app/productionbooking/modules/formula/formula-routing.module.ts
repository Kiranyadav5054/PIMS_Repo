import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormulaComponent } from './component/formula/formula.component';

const routes: Routes = [
  { path: '', redirectTo: 'formula', pathMatch: "full" },
  { path: 'formula', component: FormulaComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FormulaRoutingModule { }
