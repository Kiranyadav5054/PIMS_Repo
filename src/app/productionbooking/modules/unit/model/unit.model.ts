export interface GetUnit {
    unit_id: number,
    unit_name: string,
    is_active: number,
    created_at: string,
    created_by: number,
    updated_at: string,
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number
}

export interface AddUnit{
    unitName:string,
    isActive:number
}

export interface UpdateUnit{
    unitId:number,
    unitName:string,
    isActive:number
}

export interface DeleteUnit{
    unitId:number
}