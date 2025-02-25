export interface GetStoppageMaterial {
    line_id: number,
    line_name: string,
    is_active: number,
    created_at: string,
    created_by: number,
    updated_at: string,
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number
}

export interface AddStoppageMaterial{
    lineName:string,
    plantId:number,
    isActive:number
}

export interface UpdateStoppageMaterial{
    lineId:number,
    lineName:string,
    plantId:number,
    isActive:number
}

export interface DeleteStoppageMaterial{
    lineId:number
}