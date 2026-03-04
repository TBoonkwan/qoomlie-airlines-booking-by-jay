import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Alert, formatDuration, formatPrice } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { getBookingSummary } from '../api';

export function ReviewPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!store.bookingKey) { navigate('/'); return; }
    getBookingSummary(store.bookingKey)
      .then((s) => { store.setSummary(s); setLoading(false); })
      .catch(() => { setError('Failed to load booking summary.'); setLoading(false); });
  }, []);

  if (loading) return <Layout><p>Loading summary…</p></Layout>;
  if (error) return <Layout><Alert message={error} /></Layout>;

  const { summary } = store;
  if (!summary) return <Layout><Alert message="No summary available." /></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Review Your Booking</h2>
        <Button variant="secondary" onClick={() => navigate('/services')}>← Back</Button>
      </div>

      {/* Itinerary */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0, color: '#1e40af' }}>✈️ Flights</h3>
        {summary.journeys.map((j) => (
          <div key={j.journeyKey} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>{j.flightNumber}</strong> &nbsp;
                <span>{j.origin} → {j.destination}</span>
              </div>
              <div style={{ textAlign: 'right', color: '#64748b' }}>
                <div>{j.departureDate} {j.departureTime} – {j.arrivalTime}</div>
                <div style={{ fontSize: 13 }}>{formatDuration(j.durationMinutes)} · {j.fareClass}</div>
              </div>
            </div>
          </div>
        ))}
      </Card>

      {/* Passengers */}
      <Card style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0, color: '#1e40af' }}>👤 Passengers</h3>
        {summary.passengers.map((p: any, i: number) => (
          <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <span>{p.firstName} {p.lastName}</span>
            <span style={{ color: '#64748b', fontSize: 14 }}>{p.passengerTypeCode} · DOB: {p.dob}</span>
          </div>
        ))}
      </Card>

      {/* Services */}
      {summary.services && summary.services.length > 0 && (
        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0, color: '#1e40af' }}>🧳 Add-ons</h3>
          {summary.services.map((s: any, i: number) => (
            <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
              <span>{s.serviceCode}</span>
              <span style={{ color: '#64748b' }}>{s.passengerKey} — {formatPrice(s.price ?? 0, summary.pricing.currency)}</span>
            </div>
          ))}
        </Card>
      )}

      {/* Pricing */}
      <Card style={{ marginBottom: 24 }}>
        <h3 style={{ marginTop: 0, color: '#1e40af' }}>💰 Price Breakdown</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Row label="Base Fare" value={formatPrice(summary.pricing.baseFare, summary.pricing.currency)} />
          <Row label="Taxes (7%)" value={formatPrice(summary.pricing.taxes, summary.pricing.currency)} />
          {summary.pricing.ancillaries > 0 && (
            <Row label="Add-ons" value={formatPrice(summary.pricing.ancillaries, summary.pricing.currency)} />
          )}
          <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: 8, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
            <span>Total</span>
            <span style={{ color: '#1e40af' }}>{formatPrice(summary.pricing.total, summary.pricing.currency)}</span>
          </div>
        </div>
      </Card>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={() => navigate('/payment')}>
          Proceed to Payment →
        </Button>
      </div>
    </Layout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#374151' }}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
