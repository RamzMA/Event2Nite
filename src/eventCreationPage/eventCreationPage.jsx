import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function EventCreationPage() {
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

  const handleSubmit = () => {
    setErrorMessage('');
    setSuccessMessage('');

    // Validation
    if (!eventData.title || !eventData.date || !eventData.time || !eventData.location) {
      setErrorMessage('Please fill in all required fields');
      return;
    }

    // Success simulation
    setSuccessMessage('Event created successfully!');
    console.log('Event data:', eventData);
    console.log('Image file:', imageFile);
    
    // Reset after 2 seconds
    setTimeout(() => {
      setEventData({
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        capacity: ''
      });
      setImageFile(null);
      setImagePreview(null);
      setSuccessMessage('');
    }, 2000);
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
        }}>Create New Event</h1>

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
            style={{
              backgroundColor: '#0477f2',
              color: 'white',
              border: 'none',
              padding: '10px 15px',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '100%',
              fontSize: '16px',
              marginTop: '10px'
            }}
          >
            Create Event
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

        <Link to ="/"
          onClick={() => console.log('Navigate back')}
          style={{
            backgroundColor: 'transparent',
            color: '#007BFF',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            padding: '5px'
          }}
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}