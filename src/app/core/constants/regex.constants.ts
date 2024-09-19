//  ALLOWS
//  A-Z,a-z
//  0-9

import { FormControl } from '@angular/forms';

//  [!@#$%^&\*-/_.]
export const TEXT_REGEX_1 = '^[a-zA-Z0-9!@#$%^&*\\-/_.]+$';
//  ALLOWS
//  A-Z,a-z
//  0-9
//  [.-_]
export const TEXT_REGEX_2 = '^[A-Za-z0-9._-]+$';
//  ALLOWS
//  A-Z,a-z
//  0-9
//  [.-_]
// SPACE
export const TEXT_REGEX_3 = '^[A-Za-z0-9._ -]+$';
//  ALLOWS
//  A-Z,a-z
//  0-9
//  [!@#$%^&\*-/_.]
//space
export const TEXT_REGEX_4 = '^[a-zA-Z0-9!@#$%^)(&*\\-/_ .]+$';
export const TEXT_REGEX_5 = '^[a-zA-Z0-9!@#$%^)(&*\\-/_.]+$';
//Email
export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+(?<!\.com)\.[a-zA-Z]{2,}$/;
// export const emailRegex = /^([\w+-]+\.)*[\w+-]+@([\w+-]+\.)*[\w+-]+\.[a-zA-Z]{2,4}$/;


//IP ADDRESS
export const IP_REGEX =
  '^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?).){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$';
// DOMAIN ADDRESS
export const DOMAIN_REGEX =
  '^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?.)+[a-zA-Z]{2,}$';
//
export const validateHostAddress = (c: FormControl) => {
  if (c.value == null) return null;
  return c.value.match(DOMAIN_REGEX) || c.value.match(IP_REGEX)
    ? null
    : { pattern: true };
};

export const NUMBER_ONLY_REGEX_1 = '^\d+$';
/* 
  ^: Asserts the start of the string.
  \d+: Matches one or more digits (0-9).
  $: Asserts the end of the string.
  This pattern ensures that the entire string consists of only numbers.
 */
export const NUMBER_ONLY_REGEX_2 = '^-?\d*\.?\d+$';
/* 
  ^: Asserts the start of the string.
  -?: Matches an optional minus sign for negative numbers.
  \d*: Matches zero or more digits before the decimal point.
  \.?: Matches an optional decimal point.
  \d+: Matches one or more digits after the decimal point.
  $: Asserts the end of the string.
  This pattern allows for numbers like -123, 456, -0.789, 0.123, etc. 
*/
