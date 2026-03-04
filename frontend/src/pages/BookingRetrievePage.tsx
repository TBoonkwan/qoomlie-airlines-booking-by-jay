import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layout, Card, Button, Input, Alert, formatDuration, formatPrice } from '../components/ui';
import { retrieveBooking, type BookingConfirmation } from '../api';

export function BookingRetrievePage() {
  const [params] = useSearchParams();
  const [pnr, setPnr] = useState(params.get('pnr') ?? '');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingConfirmation | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pnr.trim() || !lastName.trim()) {
      setError('Please enter your PNR and last name.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await retrieveBooking(pnr.trim().toUpperCase(), lastName.trim());
      setBooking(result);
    } catch (err: any) {
      setError('Booking not found. Please check your PNR and last name.');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <h2 style={{ color: '#1e293b', marginBottom: 24 }}>Manage My Booking</h2>

      <Card style={{ marginBottom: 24 }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Input
              label="Booking Reference (PNR)"
              value={pnr}
              onChange={(e) => setPnr(e.target.value.toUpperCase())}
              placeholder="e.g. ABC123"
              maxLength={6}
            />
            <Input
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Doe"
            />
          </div>
          {error && <Alert message={error} />}
          <Button type="submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Searching…' : '🔍 Find Booking'}
          </Button>
        </form>
      </Card>

      {booking && (
        <>
          <Card style={{ marginBottom: 16, background: '#f0fdf4', border: '1px solid #86efac' }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: '0 0 4px', color: '#166534' }}>Booking Reference</p>
              <p style={{ margin: 0, fontSize: 36, fontWeight: 900, letterSpacing: 8, color: '#166534' }}>{booking.pnr}</p>
              <p style={{ margin: '8px 0 0', color: '#166534', fontWeight: 600 }}>{booking.bookingStatus}</p>
            </div>
          </Card>

          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ marginTop: 0, color: '#1e40af' }}>✈️ Itinerary</h3>
            {booking.itinerary.map((j, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong>{j.flightNumber}</strong> &nbsp;
                  <span>{j.origin} → {j.destination}</span><br />
                  <span style={{ fontSize: 13, color: '#64748b' }}>{j.fareClass} · {formatDuration(j.durationMinutes)}</span>
                </div>
                <div style={{ textAlign: 'right', color: '#64748b' }}>
                  <div>{j.departureDate}</div>
                  <div>{j.departureTime} – {j.arrivalTime}</div>
                </div>
              </div>
            ))}
          </Card>

          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ marginTop: 0, color: '#1e40af' }}>👤 Passengers</h3>
            {booking.passengers.map((p: any, i: number) => (
              <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600 }}>{p.firstName} {p.lastName}</span>
                <span style={{ color: '#64748b', fontSize: 14 }}>{p.contact?.email}</span>
              </div>
            ))}
          </Card>

          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#1e40af' }}>Total Paid</h3>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#1e40af' }}>
                {formatPrice(booking.totalAmount, booking.currency)}
              </span>
            </div>
          </Card>
        </>
      )}
    </Layout>
  );
}
