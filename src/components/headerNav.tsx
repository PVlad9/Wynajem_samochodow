import { useState } from 'react';
import { AdminPanel } from './adminPanel';
import { Klient } from './klient';

export const HeaderNav = () => {
    const [role, setRole] = useState<'client' | 'admin' | null>(null);

    return (
        <>
            <nav>
                <div id="wnav">
                    <div id="logoText">
                        Auto<span>Rent</span>
                    </div>
                    <button className={`navButtons ${role === 'client' ? 'active' : ''}`} onClick={() => setRole('client')}>
                        Klient
                    </button>
                    <button className={`navButtons ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
                        Admin
                    </button>
                </div>
            </nav>

            {role === null && (
                <div style={{ textAlign: 'center', padding: '80px 20px', opacity: 0.5 }}>
                    <div style={{ fontSize: '4rem' }}>🚗</div>
                    <p style={{ marginTop: 16, fontSize: '1.1rem', letterSpacing: 2 }}>Wybierz tryb, aby kontynuować</p>
                </div>
            )}

            {role === 'client' && <Klient />}
            {role === 'admin' && <AdminPanel />}
        </>
    );
};
