import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { db, auth, storage } from '../firebase';
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { onAuthStateChanged } from 'firebase/auth';

export default function EventCreationPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('id');
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    capacity: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Check authentication
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
    });

    return () => unsubAuth();
  }, [navigate]);

  // Load event data if editing
  useEffect(() => {
    if (eventId && currentUser) {
      setIsEditMode(true);
      loadEventData(eventId);
    }
  }, [eventId, currentUser]);

  const loadEventData = async (id) => {
    try {
      setLoading(true);
      const eventDoc = await getDoc(doc(db, 'events', id));
      
      if (eventDoc.exists()) {
        const data = eventDoc.data();
        
        // Check if current user is the owner
        if (data.managerId !== currentUser.uid) {
          setErrorMessage('You do not have permission to edit this event');
          setTimeout(() => navigate('/manager-events'), 2000);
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
          capacity: data.capacity || ''
        });

        if (data.imageUrl) {
          setImagePreview(data.imageUrl);
        }
      } else {
        setErrorMessage('Event not found');
        setTimeout(() => navigate('/manager-events'), 2000);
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
    if (!eventData.title || !eventData.date || !eventData.time || !eventData.location) {
      setErrorMessage('Please fill in all required fields');
      return;
    }

    if (!currentUser) {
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
        managerId: currentUser.uid,
        managerEmail: currentUser.email,
        permitted: false, // Set to null for pending approval
        updatedAt: serverTimestamp()
      };

      // Upload image to Firebase Storage if a new image file is selected
      if (imageFile) {
        const imageRef = ref(storage, `events/${currentUser.uid}/${Date.now()}_${imageFile.name}`);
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
        navigate('/manager-events');
      }, 1500);
    } catch (error) {
      console.error('Error saving event:', error);
      setErrorMessage(error.message || 'Failed to save event');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      height: '100vh',
      width: '100vw',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#333',
        width: '100%',
        maxWidth: '500px',
        height: 'auto'
      }}>
        <h1 style={{
          color: '#333',
          fontWeight: 'bold',
          margin: '0 0 24px 0',
          fontSize: '28px'
        }}>{isEditMode ? 'Edit Event' : 'Create New Event'}</h1>

        {loading && (
          <div style={{
            color: '#007BFF',
            fontSize: '14px',
            textAlign: 'center',
            margin: '0 0 10px 0'
          }}>
            Loading...
          </div>
        )}

        {errorMessage && (
          <div style={{
            color: 'red',
            fontSize: '14px',
            textAlign: 'center',
            margin: '0 0 10px 0'
          }}>
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div style={{
            color: 'green',
            fontSize: '14px',
            textAlign: 'center',
            margin: '0 0 10px 0',
            fontWeight: 'bold'
          }}>
            {successMessage}
          </div>
        )}

        <div style={{ width: '100%' }}>
          <input
            type="text"
            name="title"
            placeholder="Event Title *"
            value={eventData.title}
            onChange={handleInputChange}
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px'
            }}
          />

          <textarea
            name="description"
            placeholder="Event Description"
            value={eventData.description}
            onChange={handleInputChange}
            rows="4"
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />

          <input
            type="date"
            name="date"
            value={eventData.date}
            onChange={handleInputChange}
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px'
            }}
          />

          <input
            type="time"
            name="time"
            value={eventData.time}
            onChange={handleInputChange}
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px'
            }}
          />

          <input
            type="text"
            name="location"
            placeholder="Location *"
            value={eventData.location}
            onChange={handleInputChange}
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px'
            }}
          />

          <input
            type="number"
            name="capacity"
            placeholder="Capacity (optional)"
            value={eventData.capacity}
            onChange={handleInputChange}
            min="1"
            style={{
              backgroundColor: '#fff',
              color: '#333',
              width: '100%',
              padding: '10px',
              margin: '10px 0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)',
              fontSize: '14px'
            }}
          />

          <div style={{
            margin: '10px 0',
            width: '100%'
          }}>
            <label style={{
              display: 'block',
              color: '#333',
              fontWeight: 'bold',
              marginBottom: '8px',
              fontSize: '14px'
            }}>
              Event Image (optional)
            </label>
            
            {!imagePreview ? (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                  id="imageUpload"
                />
                <label
                  htmlFor="imageUpload"
                  style={{
                    display: 'block',
                    backgroundColor: '#f8f9fa',
                    color: '#333',
                    width: '100%',
                    padding: '30px 10px',
                    border: '2px dashed #ccc',
                    borderRadius: '4px',
                    boxSizing: 'border-box',
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Click to upload image
                  <div style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
                    Max size: 5MB
                  </div>
                </label>
              </div>
            ) : (
              <div style={{
                position: 'relative',
                width: '100%',
                border: '1px solid #ccc',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <img
                  src={imagePreview}
                  alt="Event preview"
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover'
                  }}
                />
                <button
                  onClick={removeImage}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    backgroundColor: 'rgba(255, 0, 0, 0.8)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '5px 10px',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              backgroundColor: loading ? '#ccc' : '#0477f2',
              color: 'white',
              border: 'none',
              padding: '10px 15px',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              width: '100%',
              fontSize: '16px',
              marginTop: '10px'
            }}
          >
            {loading ? 'Saving...' : (isEditMode ? 'Update Event' : 'Create Event')}
          </button>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          textAlign: 'center',
          color: '#888',
          margin: '20px 0',
          width: '100%'
        }}>
          <div style={{
            content: '',
            flex: 1,
            borderBottom: '1px solid #ccc',
            marginRight: '0.75em'
          }}></div>
          <span>or</span>
          <div style={{
            content: '',
            flex: 1,
            borderBottom: '1px solid #ccc',
            marginLeft: '0.75em'
          }}></div>
        </div>

        <Link to ="/manager-events"
          style={{
            backgroundColor: 'transparent',
            color: '#007BFF',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            padding: '5px'
          }}
        >
          Back to My Events
        </Link>
      </div>
    </div>
  );
}