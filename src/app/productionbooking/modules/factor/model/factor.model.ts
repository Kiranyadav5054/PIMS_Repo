export interface GetFactor {
    factor_id: number,
    factor_name: string,
    factor_value: string,
    uom:string,
    created_at: string,
    created_by: number,
    updated_at: string,
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number
}

export interface AddFactor{
    factorName:string,
    factorValue:string,
    uom:string,
    plantId:number,
    lineId:number,
    userId:number,
    isActive:boolean
}

export interface UpdateFactor{
    factorId:number,
    factorName:string,
    factorValue:string,
    uom:string,
    plantId:number,
    lineId:number,
    userId:number,
    isActive:boolean
}

export interface DeleteFactor{
    factorId:number,
    userId:number,
}