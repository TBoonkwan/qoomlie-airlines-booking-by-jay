import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SearchPage } from "./pages/SearchPage";
import { FlightSelectionPage } from "./pages/FlightSelectionPage";
import { PassengerDetailsPage } from "./pages/PassengerDetailsPage";
import { AncillarySelectionPage } from "./pages/AncillarySelectionPage";
import { ReviewPage } from "./pages/ReviewPage";
import { PaymentPage } from "./pages/PaymentPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { BookingRetrievePage } from "./pages/BookingRetrievePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/flights" element={<FlightSelectionPage />} />
        <Route path="/passengers" element={<PassengerDetailsPage />} />
        <Route path="/services" element={<AncillarySelectionPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/booking" element={<BookingRetrievePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
