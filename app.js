const { useState, useEffect, useRef } = React;

// --- Components ---

const SOSButton = ({ onTrigger, isActive }) => {
  return (
    <div className="sos-container">
      <div className="sos-ripple-container">
        <div className="sos-ripple"></div>
        <div className="sos-ripple"></div>
        <div className="sos-ripple"></div>
      </div>
      <button 
        className={`sos-button ${isActive ? 'active' : ''}`}
        onClick={onTrigger}
        style={isActive ? { animation: 'none', background: '#ff3b30' } : {}}
      >
        {isActive ? 'STOP' : 'SOS'}
      </button>
      <p style={{ marginTop: '24px', color: '#a0a0a8', textAlign: 'center' }}>
        {isActive ? 'Emergency Services Notified' : 'Press in emergency to notify contacts'}
      </p>
    </div>
  );
};

const Navigation = ({ currentTab, setTab }) => {
  const tabs = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'contacts', icon: 'users', label: 'Contacts' },
    { id: 'map', icon: 'map-pin', label: 'Safety Map' },
    { id: 'settings', icon: 'shield', label: 'Settings' }
  ];

  useEffect(() => {
    lucide.createIcons();
  }, [currentTab]);

  return (
    <div className="nav-bar glass">
      {tabs.map(tab => (
        <div 
          key={tab.id}
          className={`nav-item ${currentTab === tab.id ? 'active' : ''}`}
          onClick={() => setTab(tab.id)}
        >
          <i data-lucide={tab.icon}></i>
          <span>{tab.label}</span>
        </div>
      ))}
    </div>
  );
};

// --- Main App ---

const App = () => {
  const [tab, setTab] = useState('home');
  const [isSOSActive, setSOSActive] = useState(false);
  const [contacts, setContacts] = useState([
    { name: 'Mom', phone: '9876543210' },
    { name: 'Dad', phone: '9123456789' }
  ]);
  const [location, setLocation] = useState(null);
  const [isHiddenMode, setHiddenMode] = useState(false);
  const [calcValue, setCalcValue] = useState('0');


  // Shake Detection Logic
  useEffect(() => {
    let lastShake = 0;
    const threshold = 15;

    const handleMotion = (event) => {
      const { x, y, z } = event.accelerationIncludingGravity;
      const acceleration = Math.sqrt(x*x + y*y + z*z);
      const now = Date.now();

      if (acceleration > threshold && (now - lastShake) > 1000) {
        lastShake = now;
        triggerSOS();
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, []);

  // Voice Activation (Simple Simulation for Hackathon)
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) return;
    
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('')
        .toLowerCase();
        
      if (transcript.includes('help me') || transcript.includes('emergency')) {
        triggerSOS();
      }
    };
    
    recognition.start();
    return () => recognition.stop();
  }, []);

  const triggerSOS = () => {
    setSOSActive(prev => !prev);
    // In real app, this would send SMS/API calls
    if (!isSOSActive) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        console.log("SOS TRIGGERED! Sending location:", pos.coords.latitude, pos.coords.longitude);
      });
    }
  };

  const renderContent = () => {
    switch(tab) {
      case 'home':
        return (
          <div className="app-container">
            <div className="header">
              <div className="title">SafeHer</div>
              <div className="glass" style={{ padding: '8px 12px', fontSize: '12px' }}>
                <i data-lucide="shield-check" style={{ width: '14px', marginRight: '4px', verticalAlign: 'middle' }}></i>
                Active
              </div>
            </div>
            
            <SOSButton onTrigger={triggerSOS} isActive={isSOSActive} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '32px' }}>
              <button className="btn btn-secondary" onClick={() => window.location.href = 'tel:112'}>
                <i data-lucide="phone"></i> Call 112
              </button>
              <button className="btn btn-secondary">
                <i data-lucide="message-square"></i> Fake Call
              </button>
            </div>
          </div>
        );
      case 'contacts':
        return (
          <div className="app-container">
            <h2 style={{ marginBottom: '24px' }}>Emergency Contacts</h2>
            {contacts.map((c, i) => (
              <div key={i} className="card glass">
                <div className="card-title">
                  <i data-lucide="user"></i> {c.name}
                </div>
                <div style={{ color: '#a0a0a8' }}>{c.phone}</div>
              </div>
            ))}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
              <i data-lucide="plus"></i> Add New Contact
            </button>
          </div>
        );
      case 'map':
        return <SafetyMap />;
      case 'settings':
        return (
          <div className="app-container">
            <h2 style={{ marginBottom: '24px' }}>Settings</h2>
            <div className="card glass">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Shake Detection</span>
                <input type="checkbox" checked readOnly />
              </div>
            </div>
            <div className="card glass">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Voice Recognition</span>
                <input type="checkbox" checked readOnly />
              </div>
            </div>
            <div className="card glass" onClick={() => setHiddenMode(true)} style={{ border: '1px solid #ff3b30', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ff3b30' }}>
                <span>Hidden Mode (Calculator)</span>
                <i data-lucide="arrow-right"></i>
              </div>
            </div>

          </div>
        );
      default: return null;
    }
  };

  if (isHiddenMode) {
    return <Calculator onExit={(pass) => { if (pass === '1234') setHiddenMode(false); }} />;
  }

  return (
    <>
      {renderContent()}
      <Navigation currentTab={tab} setTab={setTab} />
    </>
  );
};

// --- Calculator Component (Hidden Mode) ---
const Calculator = ({ onExit }) => {
  const [val, setVal] = useState('0');
  
  const handleNum = (n) => {
    setVal(v => v === '0' ? n : v + n);
    if (val + n === '1234') onExit('1234');
  };

  const clear = () => setVal('0');

  useEffect(() => {
    lucide.createIcons();
  }, []);

  return (
    <div className="app-container" style={{ background: '#000', height: '100vh', padding: '10px' }}>
      <div style={{ textAlign: 'right', fontSize: '64px', padding: '40px 10px', fontWeight: '300' }}>{val}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
        {['7','8','9','/','4','5','6','*','1','2','3','-','0','.','C','+'].map(btn => (
          <button 
            key={btn}
            onClick={() => btn === 'C' ? clear() : handleNum(btn)}
            style={{ 
              height: '80px', 
              borderRadius: '40px', 
              background: isNaN(btn) && btn !== '.' ? '#ff9f0a' : '#333',
              color: 'white',
              fontSize: '24px',
              border: 'none'
            }}
          >
            {btn}
          </button>
        ))}
      </div>
      <p style={{ color: '#333', fontSize: '10px', marginTop: '20px' }}>Tip: Enter pass 1234 to exit</p>
    </div>
  );
};


// Map Component
const SafetyMap = () => {
    const mapRef = useRef(null);
    const [map, setMap] = useState(null);

    useEffect(() => {
        if (!map) {
            const m = L.map('map').setView([12.9716, 77.5946], 13); // Default to Bangalore
            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; OpenStreetMap'
            }).addTo(m);
            setMap(m);
            
            // Simulating nearby police/hospitals
            L.marker([12.978, 77.599]).addTo(m).bindPopup('<b>Police Station</b><br>Safe Zone').openPopup();
            L.circle([12.965, 77.591], { color: 'red', fillColor: '#f03', fillOpacity: 0.2, radius: 500 })
                .addTo(m).bindPopup('Danger Zone Alert');
        }
    }, [map]);

    useEffect(() => {
        lucide.createIcons();
    }, []);

    return (
        <div className="app-container">
            <h2 style={{ marginBottom: '24px' }}>Safety Map</h2>
            <div id="map" style={{ height: '400px' }}></div>
            <div style={{ marginTop: '20px' }}>
                <div className="card glass">
                    <div className="card-title" style={{ color: '#4cd964' }}>
                        <i data-lucide="shield"></i> Safe Route Found
                    </div>
                </div>
            </div>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
lucide.createIcons();
