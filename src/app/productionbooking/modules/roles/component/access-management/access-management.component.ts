import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RoleApiService } from '../../service/role-api.service';
import { GlobalConstants } from 'src/app/core/constants/global.constants';
import { DialogService } from 'src/app/core/services/dialog/dialog.service';
import { GlobalSharedService } from 'src/app/core/services/globalShared.service';

@Component({
  selector: 'app-access-management',
  templateUrl: './access-management.component.html',
  styleUrl: './access-management.component.scss'
})
export class AccessManagementComponent implements OnInit {

  dataSource: any;
  @Output() close = new EventEmitter<void>();

  displayedColumns = [
    { label: 'No', def: 'no' },
    { label: 'Menu', def: 'section' },
    { label: 'Access Name', def: 'label' },
    { label: 'Has Access', def: 'has_role_access' }]

  @Input() roleId: number;

  allSelection = false;

  constructor(public roleAPI: RoleApiService, public dialog: DialogService, public globalService: GlobalSharedService) {

  }

  ngOnInit(): void {
    this.getAllAccess();

  }

  closeAccessDialog() {
    this.close.emit();
  }

  getUser() {
    return this.globalService.getLoggedInUser();
  }



  getAllAccess() {
    const payload = {
      roleId: this.roleId
    }
    this.roleAPI.getRoleAccess(payload).subscribe({
      next: (res) => {
        let resultData = res['result'];

        this.dataSource = resultData;

        this.dataSource.map(item => {
          item['has_role_access'] = item['has_role_access'] == 1 ? true : false
        });

        this.allSelection = this.areAllAccessTrue(this.dataSource);
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    })
  }

  calculateSectionTotal(section: string) {
    let total = 0;

    if (this.dataSource) {
        for (let data of this.dataSource) {
            if (data.section === section) {
                total++;
            }
        }
    }

    return total;
}

  selectAllCheckbox() {

    this.dataSource.map(item => {
      item['has_role_access'] = this.allSelection;
    })

  }

  areAllAccessTrue(array) {
    return array.every(value => value.has_role_access === true);
  }

  save() {
    let accessData = Array();

    for (let data of this.dataSource) {
      accessData.push({
        fk_role_id: data.role_id,
        fk_access_id: data.access_id,
        created_by: this.getUser()['user_id'],
        updated_by: this.getUser()['user_id'],
        is_active: data?.has_role_access == true ? 1 : 0
      })
    }

    let payload = {
      access: accessData
    }

    this.roleAPI.updateAccess(payload).subscribe({
      next: (res) => {
        this.dialog.successDialog(GlobalConstants.editSuccess);
      },
      error: (error) => {
        console.log(GlobalConstants.apiError, error);
        this.dialog.warningDialog(GlobalConstants.somethingWentWrong);
      }
    })
  }

}
