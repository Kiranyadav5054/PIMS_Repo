

export interface GetMaterial {
    material_name: string,
    material_id: number,
    material_code: number,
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

export interface AddMaterial {
    material_name: string,
    material_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: boolean,
}

export interface UpdateMaterial {
    material_id: number,
    material_name: string,
    material_code: number,
    display_name: string,
    business_unit_code: string,
    fk_location_id: number,
    latitude: number,
    longitude: number,
    is_active: boolean,

}

export interface DeleteMaterial {
    materialId:number
}

export interface GetMaterialMapping {

    material_name: string,
    material_id: number,
    material_code: number,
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

export interface AddMaterialMapping {
    userId: number,
    materialId: number,
    roleId: number,
    isActive: boolean
}

export interface UpdateMaterialMapping {
    materialUserMappingId: number,
    userId: number,
    materialId: number,
    roleId: number,
    isActive: boolean
}

export interface DeleteMaterialMapping {
    materialUserMappingId: number
}