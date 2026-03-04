import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Input, Select, Alert } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { addPassengers, type Passenger } from '../api';

const INTERNATIONAL_AIRPORTS = ['LHR', 'SIN', 'NRT'];

function isInternational(origin: string, destination: string) {
  // Anything leaving Thailand (BKK, CNX) to a foreign airport is international
  return INTERNATIONAL_AIRPORTS.includes(destination) || INTERNATIONAL_AIRPORTS.includes(origin);
}

function emptyPassenger(): Passenger {
  return {
    passengerTypeCode: 'ADT',
    firstName: '',
    lastName: '',
    gender: 'M',
    dob: '',
    travelDocuments: [],
    contact: { email: '', phone: '' },
  };
}

export function PassengerDetailsPage() {
  const navigate = useNavigate();
  const store = useBookingStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const international = isInternational(store.origin, store.destination);

  const [passengers, setPassengers] = useState<Passenger[]>(() =>
    Array.from({ length: store.paxCount }, emptyPassenger),
  );

  const update = (idx: number, field: string, value: string) => {
    setPassengers((prev) =>
      prev.map((p, i) =>
        i === idx
          ? field.includes('.')
            ? { ...p, contact: { ...p.contact, [field.split('.')[1]]: value } }
            : { ...p, [field]: value }
          : p,
      ),
    );
  };

  const updateDoc = (idx: number, field: string, value: string) => {
    setPassengers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const doc = p.travelDocuments?.[0] ?? { typeCode: 'P', number: '', expiryDate: '', issuingCountryCode: '' };
        return { ...p, travelDocuments: [{ ...doc, [field]: value }] };
      }),
    );
  };

  const validate = () => {
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim() || !p.dob || !p.contact.email || !p.contact.phone) {
        return `Passenger ${i + 1}: Please fill all required fields.`;
      }
      if (!/^\d+$/.test(p.contact.phone)) {
        return `Passenger ${i + 1}: Phone number must contain digits only.`;
      }
      if (international && (!p.travelDocuments?.[0]?.number || !p.travelDocuments?.[0]?.expiryDate)) {
        return `Passenger ${i + 1}: Passport information is required for international flights.`;
      }
    }
    return null;
  };

  const handleContinue = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    setError('');
    setLoading(true);

    try {
      await addPassengers({ bookingKey: store.bookingKey, passengers });
      store.setPassengers(passengers);
      navigate('/services');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save passenger details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Passenger Details</h2>
        <Button variant="secondary" onClick={() => navigate('/flights')}>← Back</Button>
      </div>

      {international && (
        <Alert type="info" message="This is an international flight. Passport information is required for all passengers." />
      )}

      {passengers.map((p, idx) => (
        <Card key={idx} style={{ marginBottom: 16 }}>
          <h3 style={{ marginTop: 0, color: '#1e40af' }}>Passenger {idx + 1}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            <Input label="First Name *" value={p.firstName} onChange={(e) => update(idx, 'firstName', e.target.value)} placeholder="As on ID/Passport" />
            <div style={{ width: 16 }} />
            <Input label="Last Name *" value={p.lastName} onChange={(e) => update(idx, 'lastName', e.target.value)} placeholder="As on ID/Passport" />
            <div style={{ width: 16 }} />
            <Select label="Gender *" value={p.gender} onChange={(e) => update(idx, 'gender', e.target.value)}>
              <option value="M">Male</option>
              <option value="F">Female</option>
            </Select>
            <div style={{ width: 16 }} />
            <Input label="Date of Birth *" type="date" value={p.dob} onChange={(e) => update(idx, 'dob', e.target.value)} />
          </div>

          {international && (
            <div style={{ marginTop: 8, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
              <p style={{ fontWeight: 600, color: '#374151', marginBottom: 8 }}>Passport Information</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
                <Input label="Passport Number *" value={p.travelDocuments?.[0]?.number ?? ''} onChange={(e) => updateDoc(idx, 'number', e.target.value)} placeholder="e.g. X1234567" />
                <div style={{ width: 16 }} />
                <Input label="Expiry Date *" type="date" value={p.travelDocuments?.[0]?.expiryDate ?? ''} onChange={(e) => updateDoc(idx, 'expiryDate', e.target.value)} />
                <div style={{ width: 16 }} />
                <Input label="Issuing Country Code *" value={p.travelDocuments?.[0]?.issuingCountryCode ?? ''} onChange={(e) => updateDoc(idx, 'issuingCountryCode', e.target.value)} placeholder="e.g. TH" maxLength={2} />
                <div style={{ width: 16 }} />
                <Input label="Nationality *" value={p.travelDocuments?.[0]?.nationality ?? ''} onChange={(e) => updateDoc(idx, 'nationality', e.target.value)} placeholder="e.g. TH" maxLength={2} />
              </div>
            </div>
          )}

          <div style={{ marginTop: 8, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
            <p style={{ fontWeight: 600, color: '#374151', marginBottom: 8 }}>Contact Information{idx === 0 ? ' (Primary)' : ''}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
              <Input label="Email *" type="email" value={p.contact.email} onChange={(e) => update(idx, 'contact.email', e.target.value)} placeholder="john@example.com" />
              <div style={{ width: 16 }} />
              <Input
                label="Phone * (digits only)"
                type="tel"
                value={p.contact.phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '');
                  update(idx, 'contact.phone', digits);
                }}
                placeholder="66812345678"
              />
            </div>
          </div>
        </Card>
      ))}

      {error && <Alert message={error} />}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={handleContinue} disabled={loading}>
          {loading ? 'Saving...' : 'Continue to Services →'}
        </Button>
      </div>
    </Layout>
  );
}
