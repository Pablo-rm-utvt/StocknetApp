export interface Welcome {
    total:        number;
    current_page: number;
    total_pages:  number;
    next:         string;
    prev:         null;
    data:         Datum[];
}

export interface Datum {
    id:              number;
    clave_producto:  number;
    nombre_producto: string;
    precio_producto: number;
    stock_max:       number;
    stock_min:       number;
    imagen_producto?: string | null;
    tienda?:         string;
    created_at:      Date;
    updated_at:      Date;
}
