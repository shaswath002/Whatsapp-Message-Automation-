// frontend/src/App.js
import React, { useState } from 'react';
import './App.css'; // We'll add simple styling here

function App() {
  // State to hold form data
  const [formData, setFormData] = useState({
    number: '',
    message: '',
    date: '',
    time: ''
  });
  const [status, setStatus] = useState(''); // To display success or error messages

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Scheduling message...');
    
    // Check if the number includes the country code, which is required by pywhatkit
    if (!formData.number.startsWith('+')) {
        setStatus('Error: Please include the country code (e.g., +91).');
        return;
    }
    
    try {
      // Send a POST request to the Flask backend API
      const response = await fetch('http://localhost:5000/api/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        setStatus(`✅ Success: ${data.message}`);
        // Optionally clear the form upon success
        setFormData({ number: '', message: '', date: '', time: '' }); 
      } else {
        setStatus(`❌ Error: ${data.message}`);
      }

    } catch (error) {
      console.error('Fetch error:', error);
      setStatus('❌ Network Error: Could not connect to the backend server (Is Python server running on port 5000?).');
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>💬 WhatsApp Automation Scheduler</h1>
      </header>
      
      <main className="main-content">
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="number">Recipient Number (with country code, e.g., +91...):</label>
              <input
                type="tel"
                id="number"
                name="number"
                value={formData.number}
                onChange={handleChange}
                placeholder="+1234567890"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message:</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Type your automated message here..."
                rows="4"
                required
              ></textarea>
            </div>

            <div className="date-time-group">
              <div className="form-group date-input">
                <label htmlFor="date">Date:</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group time-input">
                <label htmlFor="time">Time (24h):</label>
                <input
                  type="time"
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-button">Schedule Message</button>
          </form>
          
          {/* Display status message to the user */}
          <p className="status-message">{status}</p>
        </div>
      </main>
      
      <footer className="footer">
          <p>Powered by React & Pywhatkit</p>
      </footer>
    </div>
  );
}

export default App; 