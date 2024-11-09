export enum SectionConstant {
    CRUSHER = 1,
    RAWMILL = 2,
    COALMILL = 3,
    CLINKER = 4,
    CEMENTMILL = 5,
    CEMENT_BLACKFLUSHING = 6
}


export const convertDataMap = async (data,key,value): Promise<any> => {
    // Create a Map from the array
    const dataMap = new Map(data.map(item => [item[key], item[value]]));
    return dataMap;

}