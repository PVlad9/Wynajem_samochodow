import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Car } from '../types';

const emptyForm = {
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    pricePerDay: 0,
    image: '🚗',
};

const isOverdue = (car: Car) => {
    if (car.available || !car.rentEnd) return false;
    return new Date(car.rentEnd) < new Date();
};

export const AdminPanel = () => {
    const [cars, setCars] = useState<Car[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editCar, setEditCar] = useState<Car | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(false);

    const load = async () => {
        const data = await api.getCars();
        setCars(data);
    };

    useEffect(() => {
        load();
    }, []);

    const openAdd = () => {
        setEditCar(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (car: Car) => {
        setEditCar(car);
        setForm({ brand: car.brand, model: car.model, year: car.year, pricePerDay: car.pricePerDay, image: car.image });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!form.brand || !form.model) return;
        setLoading(true);
        if (editCar) {
            await api.updateCar(editCar.id, form);
        } else {
            await api.addCar({ ...form, available: true, rentedBy: null, rentStart: null, rentEnd: null });
        }
        setShowModal(false);
        await load();
        setLoading(false);
    };

    const handleDelete = async (car: Car) => {
        if (!car.available) return;
        if (!confirm(`Usunąć ${car.brand} ${car.model}?`)) return;
        await api.deleteCar(car.id);
        await load();
    };

    const rentedCars = cars.filter((c) => !c.available);
    const allCars = cars;

    return (
        <div className="page">
            <p className="page-title">
                Panel <span>Admina</span>
            </p>
            <p className="page-sub">Zarządzaj flotą samochodów i podgląd wynajmów</p>

            {/* CAR LIST */}
            <div className="section-label">Flota pojazdów</div>
            <button className="btn btn-primary add-car-btn" onClick={openAdd}>
                + Dodaj samochód
            </button>

            <div className="cars-grid">
                {allCars.map((car) => {
                    const overdue = isOverdue(car);
                    return (
                        <div key={car.id} className={`car-card ${!car.available ? 'unavailable' : ''} ${overdue ? 'overdue' : ''}`}>
                            <span className="car-emoji">{car.image}</span>
                            <div className="car-brand">{car.brand}</div>
                            <div className="car-model">{car.model}</div>
                            <div className="car-year">{car.year}</div>
                            <div className="car-price">
                                {car.pricePerDay} zł <span>/ dzień</span>
                            </div>

                            <span className={`status-badge ${overdue ? 'overdue' : car.available ? 'available' : 'rented'}`}>
                                {overdue ? '⚠ PO TERMINIE' : car.available ? 'DOSTĘPNY' : 'WYPOŻYCZONY'}
                            </span>

                            {!car.available && car.rentedBy && (
                                <div className="renter-info">
                                    <strong>{car.rentedBy.name}</strong>
                                    <br />
                                    {car.rentedBy.email}
                                    <br />
                                    {car.rentedBy.phone}
                                    <br />
                                    {car.rentStart} → {car.rentEnd}
                                </div>
                            )}

                            <div className="card-actions">
                                <button
                                    className="btn btn-secondary"
                                    disabled={!car.available}
                                    onClick={() => openEdit(car)}
                                    title={!car.available ? 'Nie można edytować wypożyczonego' : ''}
                                >
                                    ✏ Edytuj
                                </button>
                                <button
                                    className="btn btn-danger"
                                    disabled={!car.available}
                                    onClick={() => handleDelete(car)}
                                    title={!car.available ? 'Nie można usunąć wypożyczonego' : ''}
                                >
                                    🗑 Usuń
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* RENTALS TABLE */}
            {rentedCars.length > 0 && (
                <>
                    <hr className="section-divider" />
                    <div className="section-label">Aktywne wypożyczenia</div>
                    <table className="rentals-table">
                        <thead>
                            <tr>
                                <th>Pojazd</th>
                                <th>Klient</th>
                                <th>Email / Tel</th>
                                <th>Data od</th>
                                <th>Data do</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rentedCars.map((car) => {
                                const overdue = isOverdue(car);
                                return (
                                    <tr key={car.id} className={overdue ? 'overdue-row' : ''}>
                                        <td>
                                            {car.image} {car.brand} {car.model}
                                        </td>
                                        <td>{car.rentedBy?.name}</td>
                                        <td>
                                            {car.rentedBy?.email}
                                            <br />
                                            <small>{car.rentedBy?.phone}</small>
                                        </td>
                                        <td>{car.rentStart}</td>
                                        <td>{car.rentEnd}</td>
                                        <td>
                                            <span className={`status-badge ${overdue ? 'overdue' : 'rented'}`}>
                                                {overdue ? '⚠ PO TERMINIE' : 'W TRAKCIE'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </>
            )}

            {/* MODAL */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>
                            {editCar ? 'Edytuj' : 'Dodaj'} <span>samochód</span>
                        </h2>

                        <div className="form-group">
                            <label>Marka</label>
                            <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="np. BMW" />
                        </div>
                        <div className="form-group">
                            <label>Model</label>
                            <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="np. M3" />
                        </div>
                        <div className="form-group">
                            <label>Rok produkcji</label>
                            <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: +e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Cena za dzień (zł)</label>
                            <input
                                type="number"
                                value={form.pricePerDay}
                                onChange={(e) => setForm({ ...form, pricePerDay: +e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Emoji ikona</label>
                            <select value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>
                                <option value="🚗">🚗 Sedan</option>
                                <option value="🚙">🚙 SUV</option>
                                <option value="🏎️">🏎️ Sportowy</option>
                                <option value="🚐">🚐 Van</option>
                                <option value="🚌">🚌 Bus</option>
                                <option value="🛻">🛻 Pickup</option>
                            </select>
                        </div>

                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Anuluj
                            </button>
                            <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                                {loading ? 'Zapisywanie...' : editCar ? 'Zapisz zmiany' : 'Dodaj pojazd'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
