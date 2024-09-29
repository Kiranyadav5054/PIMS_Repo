

export interface GetPlant {
    plant_name: string,
    plant_id: number,
    plant_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: number,
    created_at: "2024-09-24T03:46:22.000Z",
    created_by: number,
    updated_at: "2024-09-27T05:17:09.000Z",
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number,
}

export interface AddPlant {
    plant_name: string,
    plant_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: boolean,
}

export interface UpdatePlant {
    plant_id: number,
    plant_name: string,
    plant_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: boolean,

}

export interface DeletePlant {
    plantId:number
}

export interface GetPlantMapping {

    plant_name: string,
    plant_id: number,
    plant_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: number,
    created_at: "2024-09-24T03:46:22.000Z",
    created_by: number,
    updated_at: "2024-09-27T05:17:09.000Z",
    updated_by: number,
    deleted_by: number,
    deleted_at: string,
    is_deleted: number,
    location_name: string,
    description: number

}

export interface AddPlantMapping {
    userId: number,
    plantId: number,
    roleId: number,
    isActive: boolean
}

export interface UpdatePlantMapping {
    plantUserMappingId: number,
    userId: number,
    plantId: number,
    roleId: number,
    isActive: boolean
}

export interface DeletePlantMapping {
    plantUserMappingId: number
}