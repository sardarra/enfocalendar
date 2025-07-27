import React, { useState, useEffect, StrictMode } from 'react';
import {createRoot} from 'react-dom/client';
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock, MapPin, X, Edit2, Trash2 } from 'lucide-react';
import './App.css';

import LoadingWidget from './pages/LoadingWidget';  

import Login from './pages/Login';


import { createClient } from '@supabase/supabase-js'



const CalendarApp = () => {

  const supabaseUrl = 'https://neriqcpypbujmnkhlaao.supabase.co';
  const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lcmlxY3B5cGJ1am1ua2hsYWFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI3MDY5ODUsImV4cCI6MjA2ODI4Mjk4NX0.vHW-vAKS_J2eWefdZVSoch03MuBTbhxneNDGwZ_gBRo";
  const supabase = createClient(supabaseUrl, supabaseKey);

  const [loggedIn, setLoggedIn] = useState(false);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('week'); // month, week, day
  const [events, setEvents] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    location: '',
    color: '#3b82f6',
    createdBy: 'User',
    repeat: 'none'
  });
  
  // displays loading widget if isLoading is true



  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  /*
  const {
    isAuthenticated,
    authIsLoading,
    error,
    user,
    loginWithRedirect,
    logout
  } = useAuth0();
  */
  const colors = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Pink', value: '#ec4899' }
  ];

  const fetchEvents = async () => {
    console.log("Attempting to fetch events");
    if (!user) return; // Don't fetch if no user

    console.log("User is logged in. User ID:", user.id);

    try {
      setIsLoading(true);
      const response = await fetch(`https://enfocalendar-backend-3.onrender.com/calendar/data?createdBy=${user.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEvents(data.data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout =  () => {
    try {
      const { error } =  supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      } else {
        setLoggedIn(false);
        setUser(null);
      }
    } catch (error) {
      
      console.error('Error during logout:', error);

    }
  };
  
  // Generate calendar days for month view
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      days.push(date);
    }
    return days;
  };

// Helper function to convert time string to minutes from midnight
  const timeToMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Helper function to calculate event positioning and size
  const calculateEventStyle = (event) => {
    const startMinutes = timeToMinutes(event.startTime);
    const endMinutes = timeToMinutes(event.endTime);
    const duration = endMinutes - startMinutes;
    
    // 1 hour = 60px, so 1 minute = 1px
    const top = startMinutes; // pixels from top
    const height = Math.max(duration, 15); // minimum 15px height
    
    return {
      top: `${top}px`,
      height: `${height}px`
    };
  };

  // Helper function to detect overlapping events
  const detectOverlappingEvents = (events) => {
    const sortedEvents = [...events].sort((a, b) => 
      timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );
    
    const overlappingGroups = [];
    let currentGroup = [];
    
    for (let i = 0; i < sortedEvents.length; i++) {
      const currentEvent = sortedEvents[i];
      const currentStart = timeToMinutes(currentEvent.startTime);
      const currentEnd = timeToMinutes(currentEvent.endTime);
      
      // Check if this event overlaps with any event in the current group
      const overlaps = currentGroup.some(event => {
        const eventStart = timeToMinutes(event.startTime);
        const eventEnd = timeToMinutes(event.endTime);
        return (currentStart < eventEnd && currentEnd > eventStart);
      });
      
      if (overlaps) {
        currentGroup.push(currentEvent);
      } else {
        if (currentGroup.length > 0) {
          overlappingGroups.push(currentGroup);
        }
        currentGroup = [currentEvent];
      }
    }
    
    if (currentGroup.length > 0) {
      overlappingGroups.push(currentGroup);
    }
    
    return overlappingGroups;
  };

  // Generate time slots for the grid
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      const timeStr = hour === 0 ? '12 AM' : 
                    hour < 12 ? `${hour} AM` : 
                    hour === 12 ? '12 PM' : 
                    `${hour - 12} PM`;
      slots.push({
        hour,
        label: timeStr,
        minutes: hour * 60
      });
    }
    return slots;
  };

  

  // Get events for a specific date
  const getEventsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => 
      event.startDate <= dateStr && event.endDate >= dateStr
    );
  };

  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Navigate calendar
  const navigate = (direction) => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + direction);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setDate(newDate.getDate() + direction);
    }
    setCurrentDate(newDate);
  };
  const handleStartDateTimeChange = (field, value) => {
    setEventForm(prevForm => {
      const updatedForm = {
        ...prevForm,
        [field]: value
      };
      // If start date or time changed, update end date/time to match
      if (field === 'startDate') {
        updatedForm.endDate = value;
      } else if (field === 'startTime') {
        updatedForm.endTime = value;
      }

        return updatedForm;
      });
    };
  // Open event modal
  const openEventModal = (date = null, event = null) => {

    

    //if there is an event, populate the form with its details
    if (event) {
      setEditingEvent(event);
      setEventForm({
        title: event.title,
        description: event.description,
        startDate: event.startDate,
        startTime: event.startTime,
        endDate: event.endDate,
        endTime: event.endTime,
        location: event.location,
        color: event.color
      });
    } else {
      setEditingEvent(null);
      const dateStr = date ? date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      setEventForm({
        title: '',
        description: '',
        startDate: dateStr,
        startTime: '09:00',
        endDate: dateStr,
        endTime: '10:00',
        location: '',
        color: '#3b82f6',
        createdBy: user.uid
      });
      setEventForm(prevForm => ({
        ...prevForm,
        startDate: dateStr,
        endDate: dateStr
      }));
      const startTime = new Date();
      startTime.setHours(9, 0, 0); // Default to 9:00 AM
      const endTime = new Date(startTime);
      endTime.setHours(endTime.getHours() + 1); // Default to 10:00 AM
      setEventForm(prevForm => ({
        ...prevForm,
        startTime: startTime.toTimeString().split(' ')[0].substring(0, 5),
        endTime: endTime.toTimeString().split(' ')[0].substring(0, 5)
      }));
    }
    setSelectedDate(date);
    setShowEventModal(true);

  };

  // Save event
  const saveEvent = async () => {
    if (!eventForm.title.trim()) return;

    try {
      setIsLoading(true);
      console.log('Saving event:', eventForm);

      const eventData = {
        ...eventForm,
        createdBy: user?.id || 'User',
        title: eventForm.title.trim(),
      }

      const url = editingEvent
        ? `https://enfocalendar-backend-3.onrender.com/calendar/data/${editingEvent._id}`
        : 'https://enfocalendar-backend-3.onrender.com/calendar/data';

      const method = editingEvent ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });
      console.log('Response:', response);

      if (response.ok) {
        const data = await response.json();
        console.log('Event saved:', data);
        await fetchEvents(); // Refresh events after saving
        setShowEventModal(false);
        setEditingEvent(null);
      }
      else{
        const errorData = await response.json();
        console.error('Error saving event:', errorData);
        
      }
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Delete event
  const deleteEvent = async (eventId) => {
    console.log('Deleting event with ID:', eventId); // Add this line
    try {
      setIsLoading(true);
      const response = await fetch(`https://enfocalendar-backend-3.onrender.com/calendar/data/${eventId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchEvents(); // Refresh events after deleting
        setShowEventModal(false);
      }
    } catch (error) {
      console.error('Error deleting event:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get week days for week view
  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push(date);
    }
    return days;
  };

  // Render month view
  const renderMonthView = () => {
    const days = getCalendarDays();
    const currentMonth = currentDate.getMonth();
    
    return (
      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="day-header">
            {day}
          </div>
        ))}
        {days.map((date, index) => {
          const dayEvents = getEventsForDate(date);
          const isCurrentMonth = date.getMonth() === currentMonth;
          const isToday = date.toDateString() === new Date().toDateString();
          
          return (
            <div
              key={index}
              className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => openEventModal(date)}
            >
              <div className={`day-number ${isToday ? 'today-number' : ''}`}>
                {date.getDate()}
              </div>
              <div className="events-container">
                {dayEvents.slice(0, 3).map(event => (
                  <div
                    key={event.id}
                    className="event-item"
                    style={{ backgroundColor: event.color }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openEventModal(date, event);
                    }}
                  >
                    {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="more-events">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render week view
  const renderWeekView = () => {
    const days = getWeekDays();
    const timeSlots = generateTimeSlots();
    
    return (
      <div className="calendar-grid week-view">
        {days.map((date, index) => {
          const dayEvents = getEventsForDate(date);
          const isToday = date.toDateString() === new Date().toDateString();
          const overlappingGroups = detectOverlappingEvents(dayEvents);
          
          // Calculate current time position if it's today
          const currentTimePosition = isToday ? (() => {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();
            return currentMinutes;
          })() : null;
          
          return (
            <div
              key={index}
              className={`week-day ${isToday ? 'today' : ''}`}
              onClick={() => openEventModal(date)}
            >
              <div className={`week-day-header ${isToday ? 'today-number' : ''}`}>
                {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
              
              <div className="week-day-content">
                {/* Time Grid */}
                <div className="time-grid">
                  {timeSlots.map((slot, slotIndex) => (
                    <div key={slotIndex} className="time-slot">
                      <div className="time-slot-label">{slot.label}</div>
                    </div>
                  ))}
                </div>
                
                {/* Current Time Line */}
                {currentTimePosition && (
                  <div 
                    className="current-time-line"
                    style={{ top: `${currentTimePosition}px` }}
                  />
                )}
                
                {/* Events */}
                {overlappingGroups.map((group, groupIndex) => 
                  group.map((event, eventIndex) => {
                    const eventStyle = calculateEventStyle(event);
                    const duration = timeToMinutes(event.endTime) - timeToMinutes(event.startTime);
                    
                    // Determine event size class
                    let sizeClass = '';
                    if (duration < 15) sizeClass = 'tiny-event';
                    else if (duration < 30) sizeClass = 'small-event';
                    
                    // Determine if event is overlapping
                    const isOverlapping = group.length > 1;
                    const overlapClass = isOverlapping ? 'overlapping' : '';
                    
                    // Calculate width and left position for overlapping events
                    const overlapStyle = isOverlapping ? {
                      width: `${100 / group.length}%`,
                      left: `${(eventIndex * 100) / group.length}%`,
                      right: 'auto',
                      marginLeft: '2px',
                      marginRight: '2px'
                    } : {};
                    
                    return (
                      <div
                        key={event.id}
                        className={`week-event ${sizeClass} ${overlapClass}`}
                        style={{
                          ...eventStyle,
                          backgroundColor: event.color,
                          ...overlapStyle
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEventModal(date, event);
                        }}
                      >
                        <div className="event-title">{event.title}</div>
                        {duration >= 30 && (
                          <div className="event-time">
                            {event.startTime} - {event.endTime}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Render day view
  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate);
    const isToday = currentDate.toDateString() === new Date().toDateString();
    
    return (
      <div className="day-view">
        <div className={`day-view-title ${isToday ? 'today-number' : ''}`}>
          {formatDate(currentDate)}
        </div>
        <div className="day-events">
          {dayEvents.length === 0 ? (
            <div className="no-events">
              No events for this day
            </div>
          ) : (
            dayEvents.map(event => (
              <div
                key={event.id}
                className="day-event"
                style={{ borderLeftColor: event.color }}
                onClick={() => openEventModal(currentDate, event)}
              >
                <div className="event-title">{event.title}</div>
                <div className="event-details">
                  <span className="event-time-with-icon">
                    <Clock className="icon-small" />
                    {event.startTime} - {event.endTime}
                  </span>
                  {event.location && (
                    <span className="event-location-with-icon">
                      <MapPin className="icon-small" />
                      {event.location}
                    </span>
                  )}
                </div>
                {event.description && (
                  <div className="event-description">{event.description}</div>
                )}
              </div>
            ))
          )}
        </div>
        <button
          onClick={() => openEventModal(currentDate)}
          className="add-event-button"
        >
          <Plus className="icon-small" />
          Add Event
        </button>
      </div>
    );
  };
  const checkIfLoggedIn = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
        console.log('User is logged in:', user.email);
        return true;
    } else {
        console.log('User is not logged in');
        return false;
    }
  };
  // fetch of events and check for authentication
  useEffect(() => {
    //fetchEvents();

    if (checkIfLoggedIn() == true) {
      setLoggedIn(true);
    }
  }, []);
  useEffect(() => {
    async function getUser() {
      console.log('getUser function called'); // Debug log
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
          throw error;
        }
        if (user) {
          setUser(user);
          setLoggedIn(true);
          console.log('user is logged in');
          await fetchEvents();
        }
      } catch (error) {
        setLoggedIn(false);
        console.error('Error getting user:', error.message);
      }
      finally {
        
        setIsLoading(false);
        setHasLoaded(true);
      }
    }
    getUser();
  }, []);
  useEffect(() => {
    if (loggedIn && user) {
      fetchEvents();
    }
  }, [loggedIn, user]);

  return (

    <
    >
      
      {loggedIn ? (
        <div className="app-container">
          {/* Header */}
          <div className="header">
            <div className="header-left">
              <h1 className="app-title"  onClick={handleLogout}>
                
              
                Enfocalendar
              </h1>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="today-button"
              >
                Today
              </button>
            </div>
            
            <div className="header-right">
              <div className="navigation">
                <button
                  onClick={() => navigate(-1)}
                  className="nav-button"
                >
                  <ChevronLeft className="icon-medium" />
                </button>
                <button
                  onClick={() => navigate(1)}
                  className="nav-button"
                >
                  <ChevronRight className="icon-medium" />
                </button>
              </div>
              
              <div className="current-date-display">
                {view === 'month' && currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                {view === 'week' && `Week of ${getWeekDays()[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                {view === 'day' && currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              
              <div className="view-switcher">
                {['month', 'week', 'day'].map(viewType => (
                  <button
                    key={viewType}
                    onClick={() => setView(viewType)}
                    className={`view-button ${view === viewType ? 'active' : ''}`}
                  >
                    {viewType}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => openEventModal()}
                className="new-event-button"
              >
                <Plus className="icon-small" />
                New Event
              </button>
            </div>
          </div>

          {/* Calendar Views */}
          <div className="calendar-container">
            {view === 'month' && renderMonthView()}
            {view === 'week' && renderWeekView()}
            {view === 'day' && renderDayView()}
          </div>

          {/* Event Modal */}
          {showEventModal && (
            <div className="modal-backdrop">
              <div className="modal-container">
                <div className="modal-header">
                  <h2 className="modal-title">
                    {editingEvent ? 'Edit Event' : 'New Event'}
                  </h2>
                  <button
                    onClick={() => setShowEventModal(false)}
                    className="close-button"
                  >
                    <X className="icon-medium" />
                  </button>
                </div>
                
                <div className="form-container">
                  <div className="form-group">
                    <label className="form-label">
                      Event Title
                    </label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                      className="form-input"
                      placeholder="Enter event title"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Description
                    </label>
                    <textarea
                      value={eventForm.description}
                      onChange={(e) => setEventForm({...eventForm, description: e.target.value})}
                      className="form-textarea"
                      rows="3"
                      placeholder="Enter description (optional)"
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={eventForm.startDate}
                        onChange={(e) => setEventForm({...eventForm, startDate: e.target.value, endDate: e.target.value})}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={eventForm.startTime}
                        onChange={(e) => setEventForm({...eventForm, startTime: e.target.value, endTime: e.target.value})}
                        className="form-input"
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={eventForm.endDate}
                        onChange={(e) => setEventForm({...eventForm, endDate: e.target.value})}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={eventForm.endTime}
                        onChange={(e) => setEventForm({...eventForm, endTime: e.target.value})}
                        className="form-input"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Location
                    </label>
                    <input
                      type="text"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({...eventForm, location: e.target.value})}
                      className="form-input"
                      placeholder="Enter location (optional)"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">
                      Color
                    </label>
                    <div className="color-picker">
                      {colors.map(color => (
                        <button
                          key={color.value}
                          onClick={() => setEventForm({...eventForm, color: color.value})}
                          className={`color-button ${eventForm.color === color.value ? 'selected' : ''}`}
                          style={{ backgroundColor: color.value }}
                        />
                      ))}
                    </div>
                  </div>

                  {/** repeat */}
                  <div className="form-group">
                    <label className="form-label">
                      Repeat
                    </label>
                    <select
                      value={eventForm.repeat}
                      onChange={(e) => setEventForm({...eventForm, repeat: e.target.value})}
                      className="form-select"
                    >
                      <option value="none">None</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="weekdays">Weekdays Only</option>
                      
                    </select>
                  </div>
                </div>
                
                <div className="modal-footer">
                  <div className="modal-footer-left">
                    {editingEvent && (
                      <button
                        onClick={() => deleteEvent(editingEvent._id)}
                        className="delete-button"
                      >
                        <Trash2 className="icon-small" />
                        Delete
                      </button>
                    )}
                  </div>
                  <div className="modal-footer-right">
                    <button
                      onClick={() => setShowEventModal(false)}
                      className="cancel-button"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveEvent}
                      className="save-button"
                    >
                      {editingEvent ? 'Update' : 'Create'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ): (
        <Login setLoggedIn={setLoggedIn} supabase={supabase} fetchEvents={fetchEvents} setUser={setUser} />
      )}
      {/* Loading Widget 
        
        {isLoading && <LoadingWidget />}
        */}

    </>
  );
};

export default CalendarApp;