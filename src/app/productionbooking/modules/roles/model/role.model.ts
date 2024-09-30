

export interface GetRole {
    role_id: number,
    role_name: string,
    access_control: number,
    description: string,
    is_active: number,
    created_at: string,
    created_by: number,
    updated_at: string,
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number
}

export interface AddRole{
    roleName:string,
    description:string,
    isActive:number

}

export interface UpdateRole{
    roleId:number,
    roleName:string,
    description:string,
    isActive:number
}

export interface DeleteRole{
    roleId:number
}