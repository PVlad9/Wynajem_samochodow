export interface RentedBy {
    name: string;
    email: string;
    phone: string;
}

export interface Car {
    id: string;
    brand: string;
    model: string;
    year: number;
    pricePerDay: number;
    image: string;
    available: boolean;
    rentedBy: RentedBy | null;
    rentStart: string | null;
    rentEnd: string | null;
}
