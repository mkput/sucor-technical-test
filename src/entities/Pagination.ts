export interface PaginationResult<T> {
    entries: T[]
    totalData: number
    totalPage: number
}
