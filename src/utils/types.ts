export type Cell = {
    id:string | number;
    name: string,
    outNets: number[];
    locked: boolean;
    partition: null | number;
}
