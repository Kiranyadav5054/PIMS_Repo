import { AbstractControl, FormControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class UsernameValidator {
    // static cannotContainSpace(control: AbstractControl): ValidationErrors | null {
    //     if ((control.value as string).indexOf(' ') >= 0) {
    //         return { cannotContainSpace: true }
    //     }

    //     return null;
    // }
    static cannotContainSpace(control: AbstractControl): ValidationErrors | null {
        const value = control.value as string;
        if (value && value.indexOf(' ') >= 0) {
            return { cannotContainSpace: true };
        }

        return null;
    }


    static noWhitespaceValidator(control: AbstractControl) {
        return (control.value || '').trim().length ? null : { 'whitespace': true };
    }
}