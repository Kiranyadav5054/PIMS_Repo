import { LocationStrategy } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { NgxPermissionsService } from 'ngx-permissions';
import { ConfirmationService } from 'primeng/api';
import { first } from 'rxjs';
import { APIConstant } from 'src/app/core/constants/api.constants';
import { Role } from 'src/app/core/constants/role.constant';
import { Routes } from 'src/app/core/constants/routes.constant';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';
import { HttpServiceService } from 'src/app/core/services/network-service/http-service.service';
import { ProjectHandlingService } from 'src/app/core/services/project/project-handling.service';
import { UserService } from 'src/app/core/services/user/user.service';
import { UsernameValidator } from 'src/app/core/validators/Usernamespace';
import { LayoutService } from 'src/app/layout/service/app.layout.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styles: [`
        :host ::ng-deep .pi-eye,
        :host ::ng-deep .pi-eye-slash {
            transform:scale(1.6);
            margin-right: 1rem;
            color: var(--primary-color) !important;
        }
    `]
})
export class LoginComponent implements OnInit {

    valCheck: string[] = ['remember'];
    password!: string;

    public loginForm: FormGroup;
    public submitted = false;
    public hide = true;
    logginDisable = false;
    isLoading = false;

    showContactDialog = false;

    constructor(public layoutService: LayoutService,
        private fb: FormBuilder, private router: Router,
        private translateService: TranslateService,
        private globalService: GlobalSharedService,
        private userService: UserService,
        private route: ActivatedRoute,
        private httpService: HttpServiceService, private Location: LocationStrategy,
        private dialog: DialogService,
        private confirmationService: ConfirmationService
    ) {
        history.pushState(null, null, window.location.href);
        this.Location.onPopState(() => {
            history.pushState(null, null, window.location.href);
        });
    }

    ngOnInit(): void {
        this.checkLoggedInUser();
        this.createForm();


    }

    showClearCacheBox() {
        this.confirmationService.confirm({
            header: 'Close Brower',
            message: "Please close all the browser window and try login again.",
            closeOnEscape: false,
            acceptIcon: "none",
            acceptLabel: 'OK',
            rejectIcon: "none",
            rejectVisible: false,
            rejectButtonStyleClass: "p-button-text",
            accept: () => {
                this.checkLoggedInUser()
            },
            reject: () => {
                // this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected', life: 3000 });
            }
        });
    }

    checkLoggedInUser() {
        if (this.globalService.getLoggedInUser()) {

            const user = this.globalService.getLoggedInUser();

            this.navigate(Routes.dashboard);
            // if (user['accesscontrol'] == Role.SuperAdmin) {
            //     this.router.navigate(["home/superadmin/dashboard"]);
            // }
            // else if (user['accesscontrol'] == Role.Administrator) {
            //     this.router.navigate(["home/admin"]);
            // }
        }
        else {
            this.globalService.clearUser();
            this.router.navigate([Routes.auth]);
        }
    }


    createForm() {
        this.loginForm = this.fb.group({
            username: ['', [
                Validators.required,
                Validators.maxLength(100),
                Validators.minLength(2),
                UsernameValidator.noWhitespaceValidator
            ]],
            password: ['', [
                Validators.required,
                Validators.maxLength(50),
                Validators.minLength(2),
                UsernameValidator.noWhitespaceValidator,
            ]]
        })
    }

    get f() { return this.loginForm.controls; }

    onSubmit() {
        this.router.navigate(['/dashboard']);
    }

    navigate(routerName) {
        this.router.navigate([routerName]);
    }


    //! This Function will Validate Is SuperAdmin is registered into the System
    //! If Yes -> User can Login If No -> Super Admin has to be registered.

    auth() {
        try {
            this.loginForm.markAllAsTouched();
            if (this.loginForm.valid) {
                this.logginDisable = true;
                this.isLoading = true;
                let login_data = {
                    // authType: Role.AuthType,
                    username: this.loginForm.value.username,
                    password: this.loginForm.value.password
                };

                this.userService.login(login_data).pipe(first()).subscribe({
                    next: (res) => {

                        this.logginDisable = false;
                        this.isLoading = false;

                        if (res['result']?.['email_id']) {
                            let User = res['result'];

                            this.globalService.storeUserDataCookie(User);
                            this.globalService.setLoggedInUser(User);
                            this.globalService.setJwtToken(User['token']);
                            this.globalService.setJwtAcessToken(User['token']);

                            const access = User?.access;
                            this.globalService.setUserAccess(access ? access : []);
                            this.globalService.loadUserAccess();
                            this.navigate(Routes.dashboard);

                            sessionStorage.setItem('sessionInit','true');
                        }
                        else {
                            this.dialog.warningDialog(res.result)
                        }

                    }, error: (err) => {
                        this.logginDisable = false;
                        this.isLoading = false;
                        this.dialog.warningDialog(err['error']['message'])
                    }
                })

            }
            else {

                // this.dialog.toastAlert(GlobalConstants.formFieldMissing);
            }

        } catch (err) {
            this.logginDisable = false;
            this.isLoading = false;
        }
    }

    redirectLogin(): void {
        this.userService.login_redirect().subscribe({
            next: (value) => {

                // Handle the response if needed
            },
            error: (err) => {
                window.location.href = err.url
            },
            complete: () => {
                // Additional completion logic if needed
            }
        });
    }

    loginAzure() {
        try {
            // const userPromise = this.globalService.getUserId();
            // // Wait for all promises to resolve
            // Promise.all([userPromise]).then(([user]) => {

            // }).catch(error => {
            //     console.error('Error during loginAzure:', error);
            //     // Handle the error appropriately, e.g., show a user-friendly message or log it.
            // });
        } catch (error) {
            console.error('Error during loginAzure:', error);
            // Handle the error appropriately, e.g., show a user-friendly message or log it.
        }
    }


    openRequestDialog() {
        this.showContactDialog = true;
    }

    closeaddmemberdialog() {
        this.showContactDialog = false;
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { contact: null },
            queryParamsHandling: 'merge'
        })
    }

}
