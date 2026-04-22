import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Member 1 Component
import FacilitiesCatalogue from './components/Facilities/FacilitiesCatalogue';

// Update other imports when members are ready
const Placeholder = ({ name }) => <div style={{ padding: '20px', color: 'white' }}><h2>{name} Module Coming Soon</h2></div>;

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', background: '#0a192f', fontFamily: 'Arial, sans-serif' }}>
        {/* We have removed the side bar entirely. The main content will fill the screen */}
        <main style={{ padding: '40px' }}>
          <Routes>
            <Route path="/" element={<FacilitiesCatalogue />} />
            
            {/* Future Routes for Members 2, 3, and 4 (Update paths as needed) */}
            <Route path="/bookings" element={<Placeholder name="Member 2: Booking" />} />
            <Route path="/maintenance" element={<Placeholder name="Member 3: Maintenance" />} />
            <Route path="/notifications" element={<Placeholder name="Member 4: Notifications" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;