import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Car } from '../types';

const today = () => new Date().toISOString().split('T')[0];

export const Klient = () => {
    const [cars, setCars] = useState<Car[]>([]);
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        rentStart: today(),
        rentEnd: '',
    });
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');

    const load = async () => {
        const data = await api.getCars();
        setCars(data);
    };

    useEffect(() => {
        load();
    }, []);

    const availableCars = cars.filter((c) => c.available);
    const myCars = cars.filter((c) => !c.available); // simplified: show all rented as "my"

    const openRent = (car: Car) => {
        setSelectedCar(car);
        setForm({ name: '', email: '', phone: '', rentStart: today(), rentEnd: '' });
    };

    const handleRent = async () => {
        if (!selectedCar) return;
        if (!form.name || !form.email || !form.phone || !form.rentEnd) {
            alert('Wypełnij wszystkie pola!');
            return;
        }
        if (form.rentEnd <= form.rentStart) {
            alert('Data zakończenia musi być późniejsza niż data rozpoczęcia!');
            return;
        }
        setLoading(true);
        await api.updateCar(selectedCar.id, {
            available: false,
            rentedBy: { name: form.name, email: form.email, phone: form.phone },
            rentStart: form.rentStart,
            rentEnd: form.rentEnd,
        });
        setSelectedCar(null);
        setSuccessMsg(`✅ Pomyślnie wypożyczono ${selectedCar.brand} ${selectedCar.model}!`);
        await load();
        setLoading(false);
        setTimeout(() => setSuccessMsg(''), 4000);
    };

    const handleReturn = async (car: Car) => {
        if (!confirm(`Zwrócić ${car.brand} ${car.model}?`)) return;
        await api.updateCar(car.id, {
            available: true,
            rentedBy: null,
            rentStart: null,
            rentEnd: null,
        });
        await load();
    };

    return (
        <div className="page">
            <p className="page-title">
                Dostępne <span>pojazdy</span>
            </p>
            <p className="page-sub">Wybierz samochód i wypożycz go na wybrany czas</p>

            {successMsg && (
                <div
                    style={{
                        background: 'rgba(76,175,80,0.15)',
                        border: '1px solid #4caf50',
                        borderRadius: 8,
                        padding: '14px 20px',
                        marginBottom: 24,
                        color: '#4caf50',
                        fontWeight: 600,
                    }}
                >
                    {successMsg}
                </div>
            )}

            {/* AVAILABLE CARS */}
            {availableCars.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🚫</div>
                    <p>Brak dostępnych samochodów w tej chwili.</p>
                </div>
            ) : (
                <div className="cars-grid">
                    {availableCars.map((car) => (
                        <div key={car.id} className="car-card">
                            <span className="car-emoji">{car.image}</span>
                            <div className="car-brand">{car.brand}</div>
                            <div className="car-model">{car.model}</div>
                            <div className="car-year">{car.year}</div>
                            <div className="car-price">
                                {car.pricePerDay} zł <span>/ dzień</span>
                            </div>
                            <span className="status-badge available">DOSTĘPNY</span>
                            <div className="card-actions">
                                <button className="btn btn-primary" onClick={() => openRent(car)}>
                                    🔑 Wypożycz
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ACTIVE RENTALS */}
            {myCars.length > 0 && (
                <>
                    <hr className="section-divider" />
                    <div className="section-label">Aktywne wypożyczenia</div>
                    <div className="cars-grid">
                        {myCars.map((car) => (
                            <div key={car.id} className="car-card unavailable">
                                <span className="car-emoji">{car.image}</span>
                                <div className="car-brand">{car.brand}</div>
                                <div className="car-model">{car.model}</div>
                                <div className="car-year">{car.year}</div>
                                <span className="status-badge rented">WYPOŻYCZONY</span>
                                {car.rentedBy && (
                                    <div className="renter-info">
                                        <strong>{car.rentedBy.name}</strong>
                                        <br />
                                        {car.rentStart} → {car.rentEnd}
                                    </div>
                                )}
                                <div className="card-actions">
                                    <button className="btn btn-success" onClick={() => handleReturn(car)}>
                                        ✅ Zwróć pojazd
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* RENT MODAL */}
            {selectedCar && (
                <div className="modal-overlay" onClick={() => setSelectedCar(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>
                            Wypożycz{' '}
                            <span>
                                {selectedCar.brand} {selectedCar.model}
                            </span>
                        </h2>

                        <div className="form-group">
                            <label>Imię i nazwisko</label>
                            <input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="np. Jan Kowalski"
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                placeholder="jan@example.com"
                            />
                        </div>
                        <div className="form-group">
                            <label>Telefon</label>
                            <input
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                placeholder="600-100-200"
                            />
                        </div>
                        <div className="form-group">
                            <label>Data rozpoczęcia</label>
                            <input
                                type="date"
                                value={form.rentStart}
                                min={today()}
                                onChange={(e) => setForm({ ...form, rentStart: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Data zakończenia</label>
                            <input
                                type="date"
                                value={form.rentEnd}
                                min={form.rentStart}
                                onChange={(e) => setForm({ ...form, rentEnd: e.target.value })}
                            />
                        </div>

                        {form.rentStart && form.rentEnd && form.rentEnd > form.rentStart && (
                            <div style={{ color: '#4caf50', fontSize: '0.85rem', marginBottom: 8 }}>
                                Łączny koszt:{' '}
                                <strong>
                                    {Math.ceil(
                                        (new Date(form.rentEnd).getTime() - new Date(form.rentStart).getTime()) / (1000 * 60 * 60 * 24)
                                    ) * selectedCar.pricePerDay}{' '}
                                    zł
                                </strong>
                            </div>
                        )}

                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setSelectedCar(null)}>
                                Anuluj
                            </button>
                            <button className="btn btn-primary" onClick={handleRent} disabled={loading}>
                                {loading ? 'Przetwarzanie...' : 'Potwierdź wypożyczenie'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
