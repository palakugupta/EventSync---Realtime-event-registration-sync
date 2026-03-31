import React, { useState, useEffect } from 'react';

const App = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [currentRegistration, setCurrentRegistration] = useState(null);
  const [showTicket, setShowTicket] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [journeyCompleted, setJourneyCompleted] = useState(false);

  const journeySteps = [
    { id: 0, title: 'Registration Form', description: 'User fills out the registration form' },
    { id: 1, title: 'Google Form Submission', description: 'Data is sent to Google Forms' },
    { id: 2, title: 'Google Sheets Update', description: 'Admin sees registration in Google Sheets' },
    { id: 3, title: 'Admin Review', description: 'Admin reviews and approves/rejects registration' },
    { id: 4, title: 'Email Notification', description: 'User receives approval email with ticket details' },
    { id: 5, title: 'Ticket Generated', description: 'Final ticket is generated and sent' }
  ];

  useEffect(() => {
    if (isPlaying && !isPaused && currentStep > 0 && currentStep < 5) {
      const timer = setTimeout(() => {
        if (currentStep === 3) {
          // Auto-approve at admin step
          const updatedRegistrations = registrations.map(reg => 
            reg.id === currentRegistration?.id 
              ? { ...reg, status: 'approved' }
              : reg
          );
          setRegistrations(updatedRegistrations);
          setCurrentRegistration({ ...currentRegistration, status: 'approved' });
        }
        setCurrentStep(currentStep + 1);
        
        if (currentStep + 1 === 5) {
          setJourneyCompleted(true);
          setIsPlaying(false);
        }
      }, currentStep === 3 ? 2500 : 2000);
      return () => clearTimeout(timer);
    }
  }, [currentStep, isPlaying, isPaused, currentRegistration, registrations]);

  const RegistrationForm = () => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      phone: '',
      event: '',
      company: '',
      message: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      const newRegistration = {
        id: Date.now(),
        ...formData,
        timestamp: new Date().toLocaleString(),
        status: 'pending'
      };
      setRegistrations([...registrations, newRegistration]);
      setCurrentRegistration(newRegistration);
      setCurrentStep(1);
    };

    const handleChange = (e) => {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      });
    };

    return (
      <div className="card">
        <h2>Event Registration Form</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="event">Select Event *</label>
            <select id="event" name="event" value={formData.event} onChange={handleChange} required>
              <option value="">Choose an event...</option>
              <option value="tech-summit">Tech Summit 2024</option>
              <option value="ai-workshop">AI Workshop</option>
              <option value="startup-meetup">Startup Meetup</option>
              <option value="developer-conference">Developer Conference</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="company">Company/Organization</label>
            <input
              type="text"
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="message">Additional Message</label>
            <textarea
              id="message"
              name="message"
              rows="3"
              value={formData.message}
              onChange={handleChange}
            ></textarea>
          </div>
          <button type="submit" className="btn">
            Submit Registration
          </button>
        </form>
      </div>
    );
  };

  const GoogleFormSubmission = () => {
    useEffect(() => {
      if (isPlaying && currentStep === 1) {
        const timer = setTimeout(() => {
          setCurrentStep(2);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }, [isPlaying, currentStep]);

    return (
      <div className="card">
        <h2>📝 Submitting to Google Forms</h2>
        <div className="journey-step active">
          <p><strong>Processing your registration...</strong></p>
          <p>Form data is being submitted to Google Forms</p>
          <div className="status-badge status-pending">Submitting</div>
        </div>
        {currentRegistration && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
            <h4>Registration Details:</h4>
            <p><strong>Name:</strong> {currentRegistration.name}</p>
            <p><strong>Email:</strong> {currentRegistration.email}</p>
            <p><strong>Event:</strong> {currentRegistration.event}</p>
            <p><strong>Submitted:</strong> {currentRegistration.timestamp}</p>
          </div>
        )}
      </div>
    );
  };

  const GoogleSheetsView = () => {
    useEffect(() => {
      if (isPlaying && currentStep === 2) {
        const timer = setTimeout(() => {
          setCurrentStep(3);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }, [isPlaying, currentStep]);

    return (
      <div className="card">
        <h2>📊 Google Sheets - Admin View</h2>
        <div className="journey-step active">
          <p><strong>Registration received in Google Sheets!</strong></p>
          <p>Admin can now review the registration</p>
          <div className="status-badge status-pending">Pending Review</div>
        </div>
        
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Event</th>
              <th>Status</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {registrations.map(reg => (
              <tr key={reg.id}>
                <td>{reg.name}</td>
                <td>{reg.email}</td>
                <td>{reg.event}</td>
                <td><span className="status-badge status-pending">{reg.status}</span></td>
                <td>{reg.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const AdminApproval = () => {
    const [decision, setDecision] = useState(null);

    const handleApprove = () => {
      setDecision('approved');
      const updatedRegistrations = registrations.map(reg => 
        reg.id === currentRegistration?.id 
          ? { ...reg, status: 'approved' }
          : reg
      );
      setRegistrations(updatedRegistrations);
      setCurrentRegistration({ ...currentRegistration, status: 'approved' });
      
      if (isPlaying) {
        setTimeout(() => setCurrentStep(4), 1500);
      }
    };

    const handleReject = () => {
      setDecision('rejected');
      const updatedRegistrations = registrations.map(reg => 
        reg.id === currentRegistration?.id 
          ? { ...reg, status: 'rejected' }
          : reg
      );
      setRegistrations(updatedRegistrations);
      setCurrentRegistration({ ...currentRegistration, status: 'rejected' });
    };

    return (
      <div className="card">
        <h2>👤 Admin Review Panel</h2>
        <div className="journey-step active">
          <p><strong>Admin is reviewing the registration...</strong></p>
          <p>Waiting for approval decision</p>
        </div>

        {currentRegistration && (
          <div style={{ marginTop: '20px' }}>
            <h4>Registration Details:</h4>
            <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '20px' }}>
              <p><strong>Name:</strong> {currentRegistration.name}</p>
              <p><strong>Email:</strong> {currentRegistration.email}</p>
              <p><strong>Phone:</strong> {currentRegistration.phone}</p>
              <p><strong>Event:</strong> {currentRegistration.event}</p>
              <p><strong>Company:</strong> {currentRegistration.company || 'N/A'}</p>
            </div>

            <div className="action-buttons">
              <button className="btn btn-approve" onClick={handleApprove}>
                ✅ Approve Registration
              </button>
              <button className="btn btn-reject" onClick={handleReject}>
                ❌ Reject Registration
              </button>
            </div>

            {decision && (
              <div style={{ marginTop: '20px' }}>
                <span className={`status-badge status-${decision}`}>
                  {decision === 'approved' ? '✅ Approved' : '❌ Rejected'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const EmailNotification = () => {
    useEffect(() => {
      if (isPlaying && currentStep === 4) {
        const timer = setTimeout(() => {
          setCurrentStep(5);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }, [isPlaying, currentStep]);

    return (
      <div className="card">
        <h2>📧 Email Notification Sent</h2>
        <div className="journey-step active">
          <p><strong>Sending email to user...</strong></p>
          <p>User receives approval notification with ticket details</p>
          <div className="status-badge status-approved">Email Sent</div>
        </div>

        {currentRegistration && currentRegistration.status === 'approved' && (
          <div style={{ marginTop: '20px', padding: '20px', background: '#e8f5e8', borderRadius: '8px', border: '1px solid #4caf50' }}>
            <h4>📧 Email Preview</h4>
            <p><strong>To:</strong> {currentRegistration.email}</p>
              <p><strong>Subject:</strong> Your Registration is Approved! 🎉</p>
              <hr style={{ margin: '15px 0' }} />
              <p>Dear {currentRegistration.name},</p>
              <p>Congratulations! Your registration for <strong>{currentRegistration.event}</strong> has been approved.</p>
              <p>Your ticket details are included below. Please save this email for your records.</p>
              <p>Best regards,<br />Event Team</p>
            </div>
          )}
      </div>
    );
  };

  const TicketGeneration = () => {
    const [ticketNumber] = useState(`TKT-${Date.now()}`);

    return (
      <div className="card">
        <h2>🎫 Ticket Generated Successfully!</h2>
        
        {currentRegistration && currentRegistration.status === 'approved' && (
          <div className="ticket">
            <div className="ticket-content">
              <h2>🎫 EVENT TICKET</h2>
              <div style={{ margin: '30px 0' }}>
                <h3>{currentRegistration.event.toUpperCase()}</h3>
                <p style={{ fontSize: '18px', margin: '10px 0' }}>
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '20px', borderRadius: '8px', margin: '20px 0' }}>
                <h4>Attendee Information</h4>
                <p><strong>Name:</strong> {currentRegistration.name}</p>
                <p><strong>Email:</strong> {currentRegistration.email}</p>
                <p><strong>Company:</strong> {currentRegistration.company || 'N/A'}</p>
              </div>
              
              <div style={{ background: 'rgba(255,255,255,0.3)', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
                <p><strong>Ticket Number:</strong> {ticketNumber}</p>
                <p><strong>Registration ID:</strong> {currentRegistration.id}</p>
              </div>
              
              <p style={{ marginTop: '30px', fontSize: '14px', opacity: '0.8' }}>
                Please present this ticket at the event entrance
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return <RegistrationForm />;
      case 1:
        return <GoogleFormSubmission />;
      case 2:
        return <GoogleSheetsView />;
      case 3:
        return <AdminApproval />;
      case 4:
        return <EmailNotification />;
      case 5:
        return <TicketGeneration />;
      default:
        return <RegistrationForm />;
    }
  };

  const startJourney = () => {
    setIsPlaying(true);
    setIsPaused(false);
    setJourneyCompleted(false);
    setCurrentStep(0);
    setCurrentRegistration(null);
    setShowTicket(false);
    
    // Auto-fill demo data for better demonstration
    const demoData = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+1 234-567-8900',
      event: 'tech-summit',
      company: 'Tech Corp',
      message: 'Looking forward to this event!'
    };
    
    const newRegistration = {
      id: Date.now(),
      ...demoData,
      timestamp: new Date().toLocaleString(),
      status: 'pending'
    };
    setRegistrations([newRegistration]);
    setCurrentRegistration(newRegistration);
    
    // Auto-progress through steps
    setTimeout(() => setCurrentStep(1), 1000);
  };

  const pauseJourney = () => {
    setIsPaused(!isPaused);
  };

  const resetJourney = () => {
    setCurrentStep(0);
    setIsPlaying(false);
    setIsPaused(false);
    setJourneyCompleted(false);
    setCurrentRegistration(null);
    setShowTicket(false);
  };

  return (
    <div className="container">
      <h1 style={{ textAlign: 'center', color: 'white', marginBottom: '30px' }}>
        Event Registration Flow Demo
      </h1>

      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        {!isPlaying && !journeyCompleted && (
          <button 
            className="btn play-btn" 
            onClick={startJourney}
          >
            ▶️ Start User Journey Flow
          </button>
        )}
        
        {isPlaying && (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
            <button 
              className="btn" 
              onClick={pauseJourney}
              style={{ background: isPaused ? '#4CAF50' : '#ff9800' }}
            >
              {isPaused ? '▶️ Resume' : '⏸️ Pause'}
            </button>
            <button 
              className="btn" 
              onClick={resetJourney}
              style={{ background: '#f44336' }}
            >
              🔄 Reset
            </button>
          </div>
        )}
        
        {journeyCompleted && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              background: '#4CAF50', 
              color: 'white', 
              padding: '15px', 
              borderRadius: '8px', 
              marginBottom: '20px',
              fontSize: '18px',
              fontWeight: 'bold'
            }}>
              🎉 Journey Completed Successfully!
            </div>
            <button 
              className="btn play-btn" 
              onClick={resetJourney}
            >
              🔄 Start New Journey
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ background: 'rgba(255,255,255,0.95)' }}>
        <h3>Journey Progress</h3>
        {journeySteps.map((step, index) => (
          <div 
            key={step.id} 
            className={`journey-step ${
              index < currentStep ? 'completed' : 
              index === currentStep ? 'active' : ''
            }`}
          >
            <strong>Step {index + 1}: {step.title}</strong>
            <p style={{ margin: '5px 0', fontSize: '14px' }}>{step.description}</p>
            {index < currentStep && <span className="status-badge status-approved">✅ Completed</span>}
            {index === currentStep && <span className="status-badge status-pending">🔄 In Progress</span>}
          </div>
        ))}
      </div>

      {renderCurrentStep()}
    </div>
  );
};

export default App;
