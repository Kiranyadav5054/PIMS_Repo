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

    static noSpecialCharactersValidator(control: AbstractControl): ValidationErrors | null {
        const forbidden = /[^a-zA-Z0-9 ]/.test(control.value);
        return forbidden ? { 'pattern': { value: control.value } } : null;
    };

    static noNumbersValidator(control: AbstractControl): ValidationErrors | null {
        const forbidden = /[0-9]/.test(control.value);
        return forbidden ? { 'noNumbers': { value: control.value } } : null;
    }
}