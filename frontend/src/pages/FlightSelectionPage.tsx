import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Alert, formatDuration, formatPrice } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { selectJourneys, type Journey, type Fare } from '../api';

function FlightCard({
  journey,
  selectedFareKey,
  onSelect,
}: {
  journey: Journey;
  selectedFareKey?: string;
  onSelect: (j: Journey, f: Fare) => void;
}) {
  return (
    <Card style={{ marginBottom: 16, border: selectedFareKey ? '2px solid #1e40af' : '2px solid transparent' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#1e40af' }}>{journey.flightNumber}</span>
          <span style={{ margin: '0 12px', fontSize: 18, fontWeight: 700 }}>
            {journey.origin} → {journey.destination}
          </span>
        </div>
        <div style={{ textAlign: 'right', color: '#64748b', fontSize: 14 }}>
          <div>{journey.departureDate}</div>
          <div>{journey.departureTime} – {journey.arrivalTime}</div>
          <div>{formatDuration(journey.durationMinutes)}</div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
        <p style={{ fontWeight: 600, marginBottom: 8, color: '#374151' }}>Select Fare:</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
          {journey.fares.map((fare) => (
            <div
              key={fare.fareKey}
              onClick={() => onSelect(journey, fare)}
              style={{
                border: selectedFareKey === fare.fareKey ? '2px solid #1e40af' : '1.5px solid #e2e8f0',
                borderRadius: 8,
                padding: '10px 12px',
                cursor: 'pointer',
                background: selectedFareKey === fare.fareKey ? '#eff6ff' : 'white',
              }}
            >
              <div style={{ fontWeight: 700, color: '#1e40af' }}>{fare.fareClass}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{formatPrice(fare.price, fare.currency)}</div>
              <ul style={{ margin: '6px 0 0', padding: '0 0 0 16px', fontSize: 12, color: '#64748b' }}>
                {fare.conditions.slice(0, 2).map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export function FlightSelectionPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!store.searchResults || store.searchResults.length === 0) {
    return (
      <Layout>
        <Alert message="No search results found. Please go back and search again." />
        <Button onClick={() => navigate('/')}>Back to Search</Button>
      </Layout>
    );
  }

  // Split outbound and return journeys
  const { origin, destination } = store;
  const outboundFlights = store.searchResults.filter((j) => j.origin === origin && j.destination === destination);
  const returnFlights = store.searchResults.filter((j) => j.origin === destination && j.destination === origin);

  const canProceed =
    store.selectedOutbound !== null &&
    (store.tripType !== 'roundtrip' || store.selectedReturn !== null);

  const handleContinue = async () => {
    if (!canProceed || !store.selectedOutbound) return;
    setLoading(true);
    setError('');

    try {
      const journeys = [
        { journeyKey: store.selectedOutbound.journey.journeyKey, fareKey: store.selectedOutbound.fare.fareKey },
      ];
      if (store.selectedReturn) {
        journeys.push({ journeyKey: store.selectedReturn.journey.journeyKey, fareKey: store.selectedReturn.fare.fareKey });
      }

      const result = await selectJourneys({ selectedJourneys: journeys });
      store.setBookingKey(result.bookingKey);
      navigate('/passengers');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to select flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ color: '#1e293b', margin: 0 }}>Select Your Flight</h2>
        <Button variant="secondary" onClick={() => navigate('/')}>← Back</Button>
      </div>

      {outboundFlights.length > 0 && (
        <>
          <h3 style={{ color: '#374151', marginBottom: 12 }}>
            Outbound: {origin} → {destination}
          </h3>
          {outboundFlights.map((j) => (
            <FlightCard
              key={j.journeyKey}
              journey={j}
              selectedFareKey={store.selectedOutbound?.journey.journeyKey === j.journeyKey ? store.selectedOutbound.fare.fareKey : undefined}
              onSelect={(j, f) => store.setSelectedOutbound(j, f)}
            />
          ))}
        </>
      )}

      {store.tripType === 'roundtrip' && returnFlights.length > 0 && (
        <>
          <h3 style={{ color: '#374151', margin: '24px 0 12px' }}>
            Return: {destination} → {origin}
          </h3>
          {returnFlights.map((j) => (
            <FlightCard
              key={j.journeyKey}
              journey={j}
              selectedFareKey={store.selectedReturn?.journey.journeyKey === j.journeyKey ? store.selectedReturn.fare.fareKey : undefined}
              onSelect={(j, f) => store.setSelectedReturn(j, f)}
            />
          ))}
        </>
      )}

      {error && <Alert message={error} />}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
        <Button onClick={handleContinue} disabled={!canProceed || loading}>
          {loading ? 'Processing...' : 'Continue to Passengers →'}
        </Button>
      </div>
    </Layout>
  );
}
