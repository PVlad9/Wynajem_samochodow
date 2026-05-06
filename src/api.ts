import type { Car } from './types';

const BASE = 'http://localhost:3001';

export const api = {
    getCars: (): Promise<Car[]> => fetch(`${BASE}/cars`).then((r) => r.json()),

    getCar: (id: string): Promise<Car> => fetch(`${BASE}/cars/${id}`).then((r) => r.json()),

    addCar: (car: Omit<Car, 'id'>): Promise<Car> =>
        fetch(`${BASE}/cars`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(car),
        }).then((r) => r.json()),

    updateCar: (id: string, data: Partial<Car>): Promise<Car> =>
        fetch(`${BASE}/cars/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        }).then((r) => r.json()),

    deleteCar: (id: string): Promise<void> => fetch(`${BASE}/cars/${id}`, { method: 'DELETE' }).then(() => {}),
};
