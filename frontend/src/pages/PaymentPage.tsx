import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Card, Button, Input, Select, Alert, formatPrice } from '../components/ui';
import { useBookingStore } from '../store/booking';
import { processPayment } from '../api';

export function PaymentPage() {
  const navigate = useNavigate();
  const store = useBookingStore();

  const [cardNumber, setCardNumber] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  const [country, setCountry] = useState('TH');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatCardInput = (val: string) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !expiryMonth || !expiryYear || !cvv || !cardHolderName) {
      setError('Please fill all payment fields.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const result = await processPayment({
        bookingKey: store.bookingKey,
        paymentMethod: {
          type: 'CreditCard',
          cardNumber: cardNumber.replace(/\s/g, ''),
          expiryMonth,
          expiryYear,
          cvv,
          cardHolderName,
        },
        billingAddress: { country },
      });

      console.log('Payment result:', result);
      navigate('/confirmation');
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Payment failed. Please try again.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const total = store.summary?.pricing.total ?? 0;
  const currency = store.summary?.pricing.currency ?? 'THB';

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Secure Payment</h2>
        <Button variant="secondary" onClick={() => navigate('/review')}>← Back</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <Card>
          <h3 style={{ marginTop: 0, color: '#1e40af' }}>💳 Card Details</h3>
          <form onSubmit={handlePay}>
            <Input
              label="Card Number"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
              placeholder="4111 1111 1111 1111"
              maxLength={19}
            />
            <Input
              label="Card Holder Name"
              value={cardHolderName}
              onChange={(e) => setCardHolderName(e.target.value)}
              placeholder="John Doe"
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Select label="Expiry Month" value={expiryMonth} onChange={(e) => setExpiryMonth(e.target.value)}>
                <option value="">MM</option>
                {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
              <Select label="Expiry Year" value={expiryYear} onChange={(e) => setExpiryYear(e.target.value)}>
                <option value="">YYYY</option>
                {Array.from({ length: 10 }, (_, i) => String(2026 + i)).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </Select>
              <Input
                label="CVV"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="123"
                maxLength={4}
              />
            </div>
            <Select label="Billing Country" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="TH">Thailand</option>
              <option value="SG">Singapore</option>
              <option value="GB">United Kingdom</option>
              <option value="JP">Japan</option>
              <option value="US">United States</option>
            </Select>

            {error && <Alert message={error} />}

            <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 16 }}>
              🔒 Your payment is secured with 256-bit SSL encryption. For testing: use a card ending in <strong>0000</strong> to simulate a declined payment.
            </p>

            <Button type="submit" disabled={loading} style={{ width: '100%', fontSize: 16, padding: '14px' }}>
              {loading ? 'Processing Payment…' : `Pay ${formatPrice(total, currency)}`}
            </Button>
          </form>
        </Card>

        <Card>
          <h3 style={{ marginTop: 0, color: '#1e40af' }}>Order Summary</h3>
          {store.summary?.journeys.map((j, i) => (
            <div key={i} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid #f1f5f9', fontSize: 14 }}>
              <div style={{ fontWeight: 600 }}>{j.flightNumber}: {j.origin} → {j.destination}</div>
              <div style={{ color: '#64748b' }}>{j.fareClass} · {formatPrice(j.price, j.currency)}</div>
            </div>
          ))}
          <div style={{ marginTop: 12, fontWeight: 700, fontSize: 18, display: 'flex', justifyContent: 'space-between' }}>
            <span>Total</span>
            <span style={{ color: '#1e40af' }}>{formatPrice(total, currency)}</span>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
