import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { db, storage } from '../firebase';
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import './eventCreationPage.css';
import Footer from '../components/Footer';
import { useAuth } from '../auth/AuthContext';
import { geocodeAddress, searchAddresses } from '../components/geocodeHelper';

export default function EventCreationPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('id');
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [attendeesCount, setAttendeesCount] = useState(0);
  
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    capacity: '',
    eventType: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkImportResults, setBulkImportResults] = useState(null);
  const [coords, setCoords] = useState(null);
  const [geocoding, setGeocoding] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingAddresses, setSearchingAddresses] = useState(false);

  // Ensure authentication via AuthContext (ProtectedRoute should already guard this)
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login");
    }
  }, [authLoading, user, navigate]);

  // Load event data if editing
  useEffect(() => {
    if (eventId && user) {
      setIsEditMode(true);
      loadEventData(eventId);
    }
  }, [eventId, user]);

  useEffect(() => {
    if (!eventData.location || eventData.location.length < 3) {
      setCoords(null);
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setSearchingAddresses(true);
      try {
        const suggestions = await searchAddresses(eventData.location);
        setAddressSuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
        
        if (suggestions.length > 0) {
          setCoords([suggestions[0].lat, suggestions[0].lon]);
        } else {
          setCoords(null);
        }
      } catch (error) {
        console.error('Address search error:', error);
        setAddressSuggestions([]);
        setCoords(null);
      } finally {
        setSearchingAddresses(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [eventData.location]);

  const loadEventData = async (id) => {
    try {
      setLoading(true);
      const eventDoc = await getDoc(doc(db, 'events', id));
      
      if (eventDoc.exists()) {
        const data = eventDoc.data();
        
        // Check if current user is the owner
        if (data.managerId !== user.uid) {
          setErrorMessage('You do not have permission to edit this event');
          setTimeout(() => navigate('/managerEvents'), 2000);
          return;
        }

        // Convert Firestore timestamp to date/time format
        const eventDate = data.date?.toDate ? data.date.toDate() : new Date(data.date);
        const dateStr = eventDate.toISOString().split('T')[0];
        const timeStr = eventDate.toTimeString().slice(0, 5);

        setEventData({
          title: data.name || '',
          description: data.description || '',
          date: dateStr,
          time: timeStr,
          location: data.address || '',
          capacity: data.capacity || '',
          eventType: data.type || data.genre || ''
        });

        setAttendeesCount(typeof data.attendees === 'number' ? data.attendees : 0);

        // Load existing coords if available
        if (data.coords) {
          if (Array.isArray(data.coords) && data.coords.length === 2) {
            setCoords(data.coords);
          } else if (typeof data.coords === 'string') {
            const parts = data.coords.split(/[,\s]+/).map(p => p.trim()).filter(Boolean);
            if (parts.length >= 2) {
              setCoords([parseFloat(parts[0]), parseFloat(parts[1])]);
            }
          }
        }

        if (data.imageUrl) {
          setImagePreview(data.imageUrl);
        }
      } else {
        setErrorMessage('Event not found');
        setTimeout(() => navigate('/managerEvents'), 2000);
      }
    } catch (error) {
      console.error('Error loading event:', error);
      setErrorMessage('Failed to load event data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectAddress = (suggestion) => {
    setEventData(prev => ({
      ...prev,
      location: suggestion.address
    }));
    setCoords([suggestion.lat, suggestion.lon]);
    setShowSuggestions(false);
    setAddressSuggestions([]);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Image size should be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Please upload an image file');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setErrorMessage('');
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    // Validation
    if (!eventData.title || !eventData.date || !eventData.time || !eventData.location || !eventData.eventType) {
      setErrorMessage('Please fill in all required fields (title, date, time, location, and event type)');
      return;
    }

    if (!user) {
      setErrorMessage('You must be logged in to create/edit events');
      return;
    }

    setLoading(true);

    try {
      // Combine date and time into a single Date object
      const dateTime = new Date(`${eventData.date}T${eventData.time}`);

      const eventPayload = {
        name: eventData.title,
        description: eventData.description,
        date: dateTime,
        address: eventData.location,
        capacity: eventData.capacity ? parseInt(eventData.capacity) : null,
        type: eventData.eventType || null,
        coords: coords || null,
        managerId: user.uid,
        managerEmail: user.email,
        permitted: null, // Set to null for pending approval
        updatedAt: serverTimestamp(),
        attendees: attendeesCount ?? 0,
      };

      // Upload image to Firebase Storage if a new image file is selected
      if (imageFile) {
        const imageRef = ref(storage, `events/${user.uid}/${Date.now()}_${imageFile.name}`);
        await uploadBytes(imageRef, imageFile);
        const imageUrl = await getDownloadURL(imageRef);
        eventPayload.imageUrl = imageUrl;
      } else if (imagePreview && !imageFile) {
        // Keep existing image URL if in edit mode and no new image is uploaded
        eventPayload.imageUrl = imagePreview;
      }

      if (isEditMode && eventId) {
        // Update existing event
        await updateDoc(doc(db, 'events', eventId), eventPayload);
        setSuccessMessage('Event updated successfully!');
      } else {
        // Create new event
        eventPayload.createdAt = serverTimestamp();
        await addDoc(collection(db, 'events'), eventPayload);
        setSuccessMessage('Event created successfully!');
      }
      
      // Redirect after 1.5 seconds
      setTimeout(() => {
        navigate('/managerEvents');
      }, 1500);
    } catch (error) {
      console.error('Error saving event:', error);
      setErrorMessage(error.message || 'Failed to save event');
      setLoading(false);
    }
  };

  const handleBulkImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setErrorMessage('Please upload a JSON file');
      return;
    }

    if (!user) {
      setErrorMessage('You must be logged in to import events');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setLoading(true);
        setBulkImportResults(null);
        setErrorMessage('');
        
        const jsonData = JSON.parse(event.target.result);
        const events = Array.isArray(jsonData) ? jsonData : [jsonData];
        
        const results = {
          total: events.length,
          success: 0,
          failed: 0,
          errors: []
        };

        for (let i = 0; i < events.length; i++) {
          const eventItem = events[i];
          try {
            // Validate required fields
            if (!eventItem.title || !eventItem.date || !eventItem.location) {
              throw new Error(`Event ${i + 1}: Missing required fields (title, date, location)`);
            }

            // Parse date - support multiple formats
            let dateTime;
            if (eventItem.date && eventItem.time) {
              dateTime = new Date(`${eventItem.date}T${eventItem.time}`);
            } else if (eventItem.date) {
              dateTime = new Date(eventItem.date);
            }

            if (isNaN(dateTime.getTime())) {
              throw new Error(`Event ${i + 1}: Invalid date format`);
            }

            const eventPayload = {
              name: eventItem.title,
              description: eventItem.description || '',
              date: dateTime,
              address: eventItem.location,
              capacity: eventItem.capacity ? parseInt(eventItem.capacity) : null,
              type: eventItem.eventType || eventItem.type || null,
              organiser: eventItem.organiser || user.displayName || user.email || 'Unknown',
              managerId: user.uid,
              managerEmail: user.email,
              permitted: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              imageUrl: eventItem.imageUrl || null,
              attendees: eventItem.attendees ? parseInt(eventItem.attendees) : 0,
            };

            await addDoc(collection(db, 'events'), eventPayload);
            results.success++;
          } catch (error) {
            results.failed++;
            results.errors.push(`Event ${i + 1}: ${error.message}`);
          }
        }

        setBulkImportResults(results);
        setLoading(false);
        
        if (results.success > 0) {
          setSuccessMessage(`Successfully imported ${results.success} event(s)!`);
          if (results.failed === 0) {
            setTimeout(() => {
              navigate('/managerEvents');
            }, 2000);
          }
        }
      } catch (error) {
        setErrorMessage('Invalid JSON file format');
        setLoading(false);
      }
    };

    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const downloadTemplate = () => {
    const template = [
      {
        title: "Summer Music Festival 2025",
        description: "Join us for an incredible day of live music featuring top artists from around the world. Food trucks, drinks, and good vibes guaranteed!",
        date: "2025-07-15",
        time: "18:00",
        location: "Central Park, New York, USA",
        eventType: "festival",
        capacity: 5000,
        imageUrl: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
        attendees: 0
      },
      {
        title: "Tech Conference 2025",
        description: "Annual technology conference featuring keynote speakers, workshops, and networking opportunities for developers and tech enthusiasts.",
        date: "2025-09-22",
        time: "09:00",
        location: "Convention Center, San Francisco, USA",
        eventType: "conference",
        capacity: 1000,
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
        attendees: 0
      },
      {
        title: "Jazz Night at Blue Note",
        description: "An intimate evening of smooth jazz performed by local and international artists in an iconic venue.",
        date: "2026-01-15T19:30:00",
        location: "Blue Note Jazz Club, Manhattan, New York",
        eventType: "jazz",
        capacity: 200,
        attendees: 0
      },
      {
        title: "Comedy Show - Stand Up Special",
        description: "Laugh out loud with top comedians performing their best material. Adults only, 18+.",
        date: "2025-12-05",
        time: "20:00",
        location: "Comedy Store, Los Angeles, USA",
        eventType: "comedy-show",
        capacity: 300,
        imageUrl: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca"
      }
    ];
    
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'event-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
    <div className="event-creation-page">
      <div className="event-creation-container">
        <h1>{isEditMode ? 'Edit Event' : 'Create New Event'}</h1>

        {!isEditMode && (
          <div className="bulk-import-section">
            <button 
              onClick={() => setShowBulkImport(!showBulkImport)}
              className="bulk-import-toggle"
            >
              {showBulkImport ? '← Back to Single Event' : '📁 Bulk Import from JSON'}
            </button>
          </div>
        )}

        {loading && (
          <div className="loading-message">
            {bulkImportResults ? 'Processing events...' : 'Loading...'}
          </div>
        )}

        {errorMessage && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="success-message">
            {successMessage}
          </div>
        )}

        {bulkImportResults && (
          <div className="bulk-results">
            <h3>Import Results</h3>
            <p>Total: {bulkImportResults.total} | Success: {bulkImportResults.success} | Failed: {bulkImportResults.failed}</p>
            {bulkImportResults.errors.length > 0 && (
              <div className="error-list">
                <strong>Errors:</strong>
                <ul>
                  {bulkImportResults.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!isEditMode && showBulkImport ? (
          <div className="bulk-import-container">
            <div className="bulk-import-instructions">
              <h3>Bulk Import Events</h3>
              <p>Upload a JSON file containing multiple events. Each event should have:</p>
              <ul>
                <li><strong>title</strong> (required) - Event name</li>
                <li><strong>date</strong> (required) - Format: YYYY-MM-DD or ISO string</li>
                <li><strong>location</strong> (required) - Full address or venue name</li>
                <li><strong>time</strong> (optional) - Format: HH:MM (24-hour)</li>
                <li><strong>description</strong> (optional) - Event details</li>
                <li><strong>eventType</strong> (optional) - pop, rock, rap, jazz, concert, festival, conference, etc.</li>
                <li><strong>capacity</strong> (optional) - Maximum number of attendees</li>
                <li><strong>imageUrl</strong> (optional) - Direct URL to event image</li>
                <li><strong>attendees</strong> (optional) - Current number of attendees (default: 0)</li>
              </ul>
              <button onClick={downloadTemplate} className="download-template-btn">
                Download Template
              </button>
            </div>

            <div className="file-upload-area">
              <input
                type="file"
                accept=".json"
                onChange={handleBulkImport}
                className="json-file-input"
                id="jsonUpload"
                disabled={loading}
              />
              <label htmlFor="jsonUpload" className="json-upload-label">
                {loading ? 'Processing...' : 'Choose JSON File'}
              </label>
            </div>
          </div>
        ) : (
          <div className="event-form">
          <input
            type="text"
            name="title"
            placeholder="Event Title *"
            value={eventData.title}
            onChange={handleInputChange}
          />

          <textarea
            name="description"
            placeholder="Event Description"
            value={eventData.description}
            onChange={handleInputChange}
            rows="4"
          />

          <select
            name="eventType"
            value={eventData.eventType}
            onChange={handleInputChange}
            className="event-type-select"
          >
            <option value="">Select Event Type *</option>
            <option value="pop">Pop</option>
            <option value="rock">Rock</option>
            <option value="rap">Rap</option>
            <option value="hip-hop">Hip-Hop</option>
            <option value="jazz">Jazz</option>
            <option value="classical">Classical</option>
            <option value="electronic">Electronic</option>
            <option value="country">Country</option>
            <option value="rnb">R&B</option>
            <option value="concert">Concert</option>
            <option value="club-night">Club Night</option>
            <option value="festival">Festival</option>
            <option value="conference">Conference</option>
            <option value="workshop">Workshop</option>
            <option value="networking">Networking</option>
            <option value="exhibition">Exhibition</option>
            <option value="theater">Theater</option>
            <option value="comedy-show">Comedy Show</option>
            <option value="sports-event">Sports Event</option>
            <option value="other">Other</option>
          </select>

          <input
            type="date"
            name="date"
            value={eventData.date}
            onChange={handleInputChange}
          />

          <input
            type="time"
            name="time"
            value={eventData.time}
            onChange={handleInputChange}
          />

          <div className="location-autocomplete">
            <input
              type="text"
              name="location"
              placeholder="Location *"
              value={eventData.location}
              onChange={handleInputChange}
              onFocus={() => setShowSuggestions(addressSuggestions.length > 0)}
              autoComplete="off"
            />
            
            {showSuggestions && addressSuggestions.length > 0 && (
              <div className="address-suggestions">
                {addressSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => handleSelectAddress(suggestion)}
                  >
                    {suggestion.address}
                  </div>
                ))}
              </div>
            )}
          </div>

          {eventData.location && (
            <div className="coords-display">
              {searchingAddresses ? (
                <span className="coords-loading">Searching addresses...</span>
              ) : coords ? (
                <span className="coords-success">
                  Coordinates: {coords[0].toFixed(6)}, {coords[1].toFixed(6)}
                </span>
              ) : (
                <span className="coords-error">Could not find coordinates</span>
              )}
            </div>
          )}

          <input
            type="number"
            name="capacity"
            placeholder="Capacity (optional)"
            value={eventData.capacity}
            onChange={handleInputChange}
            min="1"
          />

          <div className="image-upload-section">
            <label className="image-upload-label">
              Event Image (optional)
            </label>
            
            {!imagePreview ? (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="image-upload-input"
                  id="imageUpload"
                />
                <label
                  htmlFor="imageUpload"
                  className="image-upload-button"
                >
                  Click to upload image
                  <div className="image-upload-hint">
                    Max size: 5MB
                  </div>
                </label>
              </div>
            ) : (
              <div className="image-preview-container">
                <img
                  src={imagePreview}
                  alt="Event preview"
                  className="image-preview"
                />
                <button
                  onClick={removeImage}
                  className="remove-image-button"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="submit-button"
          >
            {loading ? 'Saving...' : (isEditMode ? 'Update Event' : 'Create Event')}
          </button>
        </div>
        )}

        {!showBulkImport && (
          <>
            <div className="divider-container">
              <div className="divider-line"></div>
              <span className="divider-text">or</span>
              <div className="divider-line"></div>
            </div>

            <Link to="/managerEvents" className="back-link">
              Back to My Events
            </Link>
          </>
        )}
      </div>
    </div>

    <Footer />
    </>
  );
}