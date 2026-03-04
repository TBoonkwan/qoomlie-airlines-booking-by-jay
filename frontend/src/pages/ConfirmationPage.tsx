import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Alert, formatDuration, formatPrice } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { getConfirmation } from '../api';

export function ConfirmationPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!store.bookingKey) { navigate('/'); return; }
    getConfirmation(store.bookingKey)
      .then((c) => { store.setConfirmation(c); setLoading(false); })
      .catch(() => { setError('Failed to load confirmation.'); setLoading(false); });
  }, []);

  if (loading) return <Layout><p>Loading confirmation…</p></Layout>;
  if (error) return <Layout><Alert message={error} /></Layout>;

  const { confirmation } = store;
  if (!confirmation) return <Layout><Alert message="No confirmation found." /></Layout>;

  return (
    <Layout>
      <Card style={{ textAlign: 'center', marginBottom: 24, background: 'linear-gradient(135deg, #1e40af, #3b82f6)', color: 'white' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
        <h2 style={{ margin: '0 0 8px', color: 'white' }}>Booking Confirmed!</h2>
        <p style={{ margin: '0 0 16px', opacity: 0.85 }}>Your confirmation email has been sent.</p>
        <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '16px 32px', display: 'inline-block' }}>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>Passenger Name Record (PNR)</p>
          <p style={{ margin: '6px 0 0', fontSize: 40, fontWeight: 900, letterSpacing: 12, color: 'white' }}>
            {confirmation.pnr}
          </p>
        </div>
      </Card>

      {/* Itinerary */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0, color: '#1e40af' }}>✈️ Your Itinerary</h3>
        {confirmation.itinerary.map((j, i) => (
          <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <strong>{j.flightNumber}</strong> &nbsp;
              <span>{j.origin} → {j.destination}</span><br />
              <span style={{ fontSize: 13, color: '#64748b' }}>{j.fareClass} · {formatDuration(j.durationMinutes)}</span>
            </div>
            <div style={{ textAlign: 'right', color: '#64748b', fontSize: 14 }}>
              <div>{j.departureDate}</div>
              <div>{j.departureTime} – {j.arrivalTime}</div>
            </div>
          </div>
        ))}
      </Card>

      {/* Passengers */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0, color: '#1e40af' }}>👤 Passengers</h3>
        {confirmation.passengers.map((p: any, i: number) => (
          <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 600 }}>{p.firstName} {p.lastName}</span>
            <span style={{ color: '#64748b', fontSize: 14 }}>{p.contact?.email}</span>
          </div>
        ))}
      </Card>

      {/* Total */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, color: '#1e40af' }}>Total Paid</h3>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#1e40af' }}>
            {formatPrice(confirmation.totalAmount, confirmation.currency)}
          </span>
        </div>
      </Card>

      <Alert
        type="info"
        message="Online check-in opens 24 hours before departure. Use your PNR and last name to check in."
      />

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16 }}>
        <Button onClick={() => { store.reset(); navigate('/'); }}>
          Book Another Flight
        </Button>
        <Button variant="outline" onClick={() => navigate(`/booking?pnr=${confirmation.pnr}`)}>
          Manage Booking
        </Button>
      </div>
    </Layout>
  );
}
