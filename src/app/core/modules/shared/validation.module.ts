import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { NumbersOnlyDirective } from '../../services/directives/numbers-only.directive';



@NgModule({
  declarations: [NumbersOnlyDirective],
  imports: [
    
  ],
  exports:[NumbersOnlyDirective],
  providers: [

  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA,
  ]
})
export class ValidationModule { }

export function HttpLoaderfactory(http: HttpClient) {
  return new TranslateHttpLoader(http)
}