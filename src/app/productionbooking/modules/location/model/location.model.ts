

export interface GetLocation {
    location_id: number,
    location_name: string,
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

export interface AddLocation{
    locationName:string,
    description:string,
    isActive:number

}

export interface UpdateLocation{
    locationId:number,
    locationName:string,
    description:string,
    isActive:number
}

export interface DeleteLocation{
    locationId:number
}