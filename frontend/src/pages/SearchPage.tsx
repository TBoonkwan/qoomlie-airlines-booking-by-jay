import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Input, Select, Alert } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { searchFlights } from '../api';

const AIRPORTS = [
  { code: 'BKK', name: 'Bangkok (BKK)' },
  { code: 'SIN', name: 'Singapore (SIN)' },
  { code: 'CNX', name: 'Chiang Mai (CNX)' },
  { code: 'LHR', name: 'London Heathrow (LHR)' },
  { code: 'NRT', name: 'Tokyo Narita (NRT)' },
];

export function SearchPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!store.origin || !store.destination) {
      setError('Please select origin and destination.');
      return;
    }
    if (store.origin === store.destination) {
      setError('Origin and destination cannot be the same.');
      return;
    }
    if (!store.departureDate) {
      setError('Please select a departure date.');
      return;
    }
    if (store.tripType === 'roundtrip' && !store.returnDate) {
      setError('Please select a return date for round-trip.');
      return;
    }

    setLoading(true);
    try {
      const result = await searchFlights({
        journeys: [{ origin: store.origin, destination: store.destination, departureDate: store.departureDate }],
        returnDate: store.tripType === 'roundtrip' ? store.returnDate : undefined,
        paxCounts: { ADT: store.paxCount, CHD: 0, INF: 0 },
        currencyCode: 'THB',
        channel: 'Web',
      });

      if (!result.journeys || result.journeys.length === 0) {
        setError(result.error ?? 'No flights available for the selected route and date.');
        return;
      }

      store.setSearchResults(result.journeys);
      navigate('/flights');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Layout>
      <h2 style={{ color: '#1e293b', marginBottom: 24 }}>Book Your Flight</h2>

      <Card>
        <form onSubmit={handleSearch}>
          {/* Trip Type */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            {(['oneway', 'roundtrip'] as const).map((t) => (
              <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="radio"
                  name="tripType"
                  checked={store.tripType === t}
                  onChange={() => store.setSearch({ tripType: t })}
                />
                {t === 'oneway' ? 'One-Way' : 'Round-Trip'}
              </label>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Select
              label="From"
              value={store.origin}
              onChange={(e) => store.setSearch({ origin: e.target.value })}
            >
              <option value="">Select origin</option>
              {AIRPORTS.map((a) => (
                <option key={a.code} value={a.code}>{a.name}</option>
              ))}
            </Select>

            <Select
              label="To"
              value={store.destination}
              onChange={(e) => store.setSearch({ destination: e.target.value })}
            >
              <option value="">Select destination</option>
              {AIRPORTS.filter((a) => a.code !== store.origin).map((a) => (
                <option key={a.code} value={a.code}>{a.name}</option>
              ))}
            </Select>

            <Input
              label="Departure Date"
              type="date"
              min={today}
              value={store.departureDate}
              onChange={(e) => store.setSearch({ departureDate: e.target.value })}
            />

            {store.tripType === 'roundtrip' && (
              <Input
                label="Return Date"
                type="date"
                min={store.departureDate || today}
                value={store.returnDate}
                onChange={(e) => store.setSearch({ returnDate: e.target.value })}
              />
            )}

            <Select
              label="Passengers (Adults)"
              value={store.paxCount}
              onChange={(e) => store.setSearch({ paxCount: parseInt(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
              ))}
            </Select>
          </div>

          {error && <Alert message={error} />}

          <Button type="submit" disabled={loading} style={{ width: '100%', marginTop: 8, fontSize: 16, padding: '12px 24px' }}>
            {loading ? 'Searching...' : '🔍 Search Flights'}
          </Button>
        </form>
      </Card>
    </Layout>
  );
}
