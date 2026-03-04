import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Alert, formatPrice } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { addServices, getCatalogServices, type AncillaryService, type ServiceItem } from '../api';

export function AncillarySelectionPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [catalog, setCatalog] = useState<AncillaryService[]>([]);
  const [selected, setSelected] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getCatalogServices()
      .then((r) => setCatalog(r.services))
      .catch(() => setCatalog([]));
  }, []);

  const toggle = (serviceCode: string, passengerKey: string, segmentKey: string) => {
    setSelected((prev) => {
      const exists = prev.find((s) => s.serviceCode === serviceCode && s.passengerKey === passengerKey);
      if (exists) return prev.filter((s) => !(s.serviceCode === serviceCode && s.passengerKey === passengerKey));
      return [...prev, { serviceCode, passengerKey, segmentKey }];
    });
  };

  const isSelected = (serviceCode: string, passengerKey: string) =>
    selected.some((s) => s.serviceCode === serviceCode && s.passengerKey === passengerKey);

  const segmentKey = store.selectedOutbound
    ? `${store.selectedOutbound.journey.flightNumber}|${store.selectedOutbound.journey.origin}-${store.selectedOutbound.journey.destination}`
    : 'SEGMENT';

  const passengers = store.passengers.map((p, i) => ({
    key: `PAX${String(i + 1).padStart(3, '0')}`,
    name: `${p.firstName} ${p.lastName}`,
  }));

  const handleContinue = async (skip = false) => {
    setLoading(true);
    setError('');
    try {
      if (!skip && selected.length > 0) {
        await addServices({ bookingKey: store.bookingKey, services: selected });
        store.setServices(selected);
      }
      navigate('/review');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to add services.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [...new Set(catalog.map((s) => s.category))];

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Optional Services</h2>
        <Button variant="secondary" onClick={() => navigate('/passengers')}>← Back</Button>
      </div>

      {categories.map((cat) => (
        <Card key={cat} style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0, color: '#1e40af' }}>{cat}</h3>
          {catalog.filter((s) => s.category === cat).map((service) => (
            <div key={service.serviceCode}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{service.description}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                {passengers.map((pax) => (
                  <button
                    key={pax.key}
                    onClick={() => toggle(service.serviceCode, pax.key, segmentKey)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      border: isSelected(service.serviceCode, pax.key) ? '2px solid #1e40af' : '1.5px solid #d1d5db',
                      background: isSelected(service.serviceCode, pax.key) ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 600,
                      color: isSelected(service.serviceCode, pax.key) ? '#1e40af' : '#374151',
                    }}
                  >
                    {pax.name} — {formatPrice(service.price, service.currency)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Card>
      ))}

      {error && <Alert message={error} />}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <Button variant="secondary" onClick={() => handleContinue(true)} disabled={loading}>
          Skip
        </Button>
        <Button onClick={() => handleContinue(false)} disabled={loading}>
          {loading ? 'Saving...' : 'Continue to Review →'}
        </Button>
      </div>
    </Layout>
  );
}
