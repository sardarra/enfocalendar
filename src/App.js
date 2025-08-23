import React, { useState, useEffect, StrictMode } from 'react';
import {createRoot} from 'react-dom/client';
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock, MapPin, X, Edit2, Trash2 } from 'lucide-react';
import './App.css';

import LoadingWidget from './pages/LoadingWidget';  
import useScreenSize from './handleResize.js';

import Login from './pages/Login';
import SidePanel from './components/SidePanel';
import HeaderActionDropdown from './components/HeaderActionDropdown';


import { createClient } from '@supabase/supabase-js'

// cookies

import {setViewPreference, getViewPreference} from './cookies.js';

// images
import logo from './images/Logo.png';

import moment from 'moment';

import ICAL from 'ical.js';

const CalendarApp = () => {

  const supabaseUrl = 'https://neriqcpypbujmnkhlaao.supabase.co';
  const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lcmlxY3B5cGJ1am1ua2hsYWFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI3MDY5ODUsImV4cCI6MjA2ODI4Mjk4NX0.vHW-vAKS_J2eWefdZVSoch03MuBTbhxneNDGwZ_gBRo";
  const supabase = createClient(supabaseUrl, supabaseKey);

  // URL for backend API
  const devMode = false;
  const backendUrl = devMode ? 'http://localhost:4000' : 'https://site--enfocalendar-backend--42t79f57dcdb.code.run';


  const [loggedIn, setLoggedIn] = useState(false);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  
  const screenSize = useScreenSize();
  

  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState(getViewPreference()); // month, week, day

  
  const [events, setEvents] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [showStudyModal, setShowStudyModal] = useState(false);
  const [showSleepScheduleModal, setShowSleepScheduleModal] = useState(false);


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

  // List of locally-stored events
  const [localEvents, setLocalEvents] = useState([]);
  
  // displays loading widget if isLoading is true
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const [sundayRepeat, setSundayRepeat] = useState(false);
  const [mondayRepeat, setMondayRepeat] = useState(false);
  const [tuesdayRepeat, setTuesdayRepeat] = useState(false);
  const [wednesdayRepeat, setWednesdayRepeat] = useState(false);
  const [thursdayRepeat, setThursdayRepeat] = useState(false);
  const [fridayRepeat, setFridayRepeat] = useState(false);
  const [saturdayRepeat, setSaturdayRepeat] = useState(false);

  const toggleViewType = (type) => {
    setView(type);
    setViewPreference(type);

  }

  const dayButtonClickedOverride = {
    background: '#000000ff',
    color: 'white',
    border: '2px solid #000000ff',
  };

  const handleToggleRepeatDay = (day) => {
    // First, update the individual day state
    let newSundayRepeat = sundayRepeat;
    let newMondayRepeat = mondayRepeat;
    let newTuesdayRepeat = tuesdayRepeat;
    let newWednesdayRepeat = wednesdayRepeat;
    let newThursdayRepeat = thursdayRepeat;
    let newFridayRepeat = fridayRepeat;
    let newSaturdayRepeat = saturdayRepeat;

    // Toggle the selected day
    if(day === 'sunday'){
      newSundayRepeat = !sundayRepeat;
      setSundayRepeat(newSundayRepeat);
    }
    else if(day === 'monday'){
      newMondayRepeat = !mondayRepeat;
      setMondayRepeat(newMondayRepeat);
    }
    else if(day === 'tuesday'){
      newTuesdayRepeat = !tuesdayRepeat;
      setTuesdayRepeat(newTuesdayRepeat);
    }
    else if(day === 'wednesday'){
      newWednesdayRepeat = !wednesdayRepeat;
      setWednesdayRepeat(newWednesdayRepeat);
    }
    else if(day === 'thursday'){
      newThursdayRepeat = !thursdayRepeat;
      setThursdayRepeat(newThursdayRepeat);
    }
    else if(day === 'friday'){
      newFridayRepeat = !fridayRepeat;
      setFridayRepeat(newFridayRepeat);
    }
    else if(day === 'saturday'){
      newSaturdayRepeat = !saturdayRepeat;
      setSaturdayRepeat(newSaturdayRepeat);
    }

    // Now calculate selected days using the NEW values
    let selectedDays = [];
    if (newSundayRepeat) selectedDays.push('sunday');
    if (newMondayRepeat) selectedDays.push('monday');
    if (newTuesdayRepeat) selectedDays.push('tuesday');
    if (newWednesdayRepeat) selectedDays.push('wednesday');
    if (newThursdayRepeat) selectedDays.push('thursday');
    if (newFridayRepeat) selectedDays.push('friday');
    if (newSaturdayRepeat) selectedDays.push('saturday');

    // Update the repeat value based on selected days
    if (selectedDays.length === 0){
      setEventForm(prev => ({ ...prev, repeat: 'none' }));
    }
    else if (selectedDays.length === 7){
      setEventForm(prev => ({ ...prev, repeat: 'daily' }));
    }
    else if (selectedDays.length === 5 && !newSundayRepeat && !newSaturdayRepeat){
      setEventForm(prev => ({ ...prev, repeat: 'weekdays' }));
    }
    else {
      setEventForm(prev => ({ ...prev, repeat: 'custom' }));
    }
  };

  const handleRepeatDropdownChange = (e) => {
    const { value } = e.target;
    setEventForm((prev) => ({ ...prev, repeat: value }));

    // Case: "Daily - Every day"
    if (value === 'daily') {
      setSundayRepeat(true);
      setMondayRepeat(true);
      setTuesdayRepeat(true);
      setWednesdayRepeat(true);
      setThursdayRepeat(true);
      setFridayRepeat(true);
      setSaturdayRepeat(true);
    }

    else if (value === 'none'){
      setSundayRepeat(false);
      setMondayRepeat(false);
      setTuesdayRepeat(false);
      setWednesdayRepeat(false);
      setThursdayRepeat(false);
      setFridayRepeat(false);
      setSaturdayRepeat(false);
    }
    

  };

  //Side panel handlers


  // Toggle side panel
  const toggleSidePanel = () => {
    setSidePanelOpen(!sidePanelOpen);
  };

  // Handler functions for side panel actions
  /*
  const handleAddEvent = () => {
    openEventModal();
  };
  */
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
      const response = await fetch(backendUrl + `/calendar/data?createdBy=${user.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const mongoEvents = data.data || [];
      setEvents(mongoEvents);


      // Expand repeating events into localEvents
      const generatedLocalEvents = [];
      const today = new Date();
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1); // Expand for the next year

      mongoEvents.forEach(event => {
        if (event.repeat && event.repeat !== 'none') {
          const repeats = generateRepeatngEvents(event, today, endDate);
          generatedLocalEvents.push(...repeats);
        }
      });

      setLocalEvents(generatedLocalEvents);
      console.log('Generated local events from repeating events:', generatedLocalEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setIsLoading(false);
    }
    
  };
  // Helper function to generate repeating events
  const generateRepeatngEvents = (baseEvent, startDate, endDate) => {
    const localEvents = [];
    const eventStartDate = new Date(baseEvent.startDate);
    const eventEndDate = new Date(baseEvent.endDate);
    const eventDuration = eventEndDate.getTime() - eventStartDate.getTime();
    
    let currentDate = new Date(Math.max(eventStartDate.getTime(), startDate.getTime()));
    
    while (currentDate <= endDate) {
      let shouldCreateEvent = false;
      
      switch (baseEvent.repeat) {
        case 'daily':
          shouldCreateEvent = true;
          break;
          
        case 'weekly':
          // Repeat on the same day of the week as the original event
          shouldCreateEvent = currentDate.getDay() === eventStartDate.getDay();
          break;
          
        case 'monthly':
          // Repeat on the same date each month
          shouldCreateEvent = currentDate.getDate() === eventStartDate.getDate();
          break;
          
        case 'weekdays':
          // Monday to Friday (1-5)
          const dayOfWeek = currentDate.getDay();
          shouldCreateEvent = dayOfWeek >= 1 && dayOfWeek <= 5;
          break;

        default:
          // Custom repeat (e.g., "monday, wednesday, friday")
          if (baseEvent.repeat && baseEvent.repeat !== 'none'
          ) {
            const dayOfWeekCustom = currentDate.getDay();
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const currentDayName = dayNames[dayOfWeekCustom];

            const selectedDays = baseEvent.repeat.split(',').map(d => d.trim().toLowerCase());
            shouldCreateEvent = selectedDays.includes(currentDayName);
          }
          break;
          
        
      }
      
      if (shouldCreateEvent && currentDate.getTime() !== eventStartDate.getTime()) {
        // Calculate the end date for this occurrence
        const occurrenceEndDate = new Date(currentDate.getTime() + eventDuration);
        
        // Create a local event that matches the eventForm structure
        const localEvent = {
          id: `${baseEvent._id || baseEvent.id}_${currentDate.toISOString().split('T')[0]}`, // Unique ID for each occurrence
          title: baseEvent.title,
          description: baseEvent.description || '',
          startDate: currentDate.toISOString().split('T')[0],
          startTime: baseEvent.startTime,
          endDate: occurrenceEndDate.toISOString().split('T')[0],
          endTime: baseEvent.endTime,
          location: baseEvent.location || '',
          color: baseEvent.color || '#3b82f6',
          createdBy: baseEvent.createdBy,
          repeat: 'none', // Local events don't repeat themselves
          isLocalEvent: true, // Flag to identify local events
          originalEventId: baseEvent._id || baseEvent.id // Reference to the original MongoDB event
        };
        
        localEvents.push(localEvent);
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return localEvents;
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
    const dateStr = moment(date).format('YYYY-MM-DD');

    const mongoEvents = events.filter(event => 
      moment(event.startDate).format('YYYY-MM-DD') <= dateStr && 
      moment(event.endDate).format('YYYY-MM-DD') >= dateStr
    );

    const localEventsForDate = localEvents.filter(event =>
      moment(event.startDate).format('YYYY-MM-DD') <= dateStr && 
      moment(event.endDate).format('YYYY-MM-DD') >= dateStr
    );

    return [...mongoEvents, ...localEventsForDate];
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
  const handleStartTimeChange = (e) => {
    const newStartTime = e.target.value;
    setEventForm(prevForm => ({
      ...prevForm,
      startTime: newStartTime,
      // Automatically adjust end time to be 1 hour later
      endTime: (() => {
        const [hours, minutes] = newStartTime.split(':').map(Number);
        let endHours = hours + 1;
        let endMinutes = minutes;
        if (endHours >= 24) {
          endHours = endHours - 24; // wrap around if past midnight
        }
        return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
      })()
    }));

  }
    


  // function that creates a new event from an ical file 
  const handleImport = async (fileContent) => {
    try{

      const jcalData = ICAL.parse(fileContent);
      const comp = new ICAL.Component(jcalData);
      const events = comp.getAllSubcomponents('vevent');

      //cinvert ical events to our event format
      for (const event of events) {

        const formatDate = (icalTime) => icalTime.toJSDate().toISOString().split('T')[0];
        
        const formatTime = (icalTime) => {
          const d = icalTime.toJSDate();
          return d.toTimeString().split(' ')[0].substring(0, 5); // "HH:MM"
        }
        const icalEvent= new ICAL.Event(event);

        const newEvent = {
          title: icalEvent.summary || 'Untitled Event',
          description: icalEvent.description || '',
          startDate: formatDate(icalEvent.startDate),
          endDate: formatDate(icalEvent.endDate),
          startTime: formatTime(icalEvent.startDate), // "HH:MM" format
          endTime: formatTime(icalEvent.endDate), // "HH:MM" format
          location: icalEvent.location,
          color: '#3b82f6',
          createdBy: user.id,
          repeat: 'none'
        };

        //set the event form data 
        setEventForm(newEvent);

        //save the event
        try{
          const response = await fetch(backendUrl + '/calendar/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newEvent)
          });

          if (!response.ok) {
            throw new Error('Failed to save event');
          }
        } catch (error) {
          console.error('Error saving imported event:', error);
        }
      }
    } catch (error) {
      console.error('Error importing iCal file:', error);
    }
    await fetchEvents(); // Refresh events after import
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
        color: event.color,
        repeat: event.repeat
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

  const openClassModal = (date = null, event = null) => {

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
    setShowClassModal(true);

  };

  const openStudyModal = (date = null, event = null) => {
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
    setShowClassModal(true);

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
      // If custom repeat, include selected days
      if (eventForm.repeat === 'custom') {
        let selectedDays = [];
        if (sundayRepeat) selectedDays.push('sunday');
        if (mondayRepeat) selectedDays.push('monday');
        if (tuesdayRepeat) selectedDays.push('tuesday');
        if (wednesdayRepeat) selectedDays.push('wednesday');
        if (thursdayRepeat) selectedDays.push('thursday');
        if (fridayRepeat) selectedDays.push('friday');
        if (saturdayRepeat) selectedDays.push('saturday');
        eventData.repeat = selectedDays.join(', ');
      }

      console.log('Final event data to be sent:', eventData);
      const url = editingEvent
        ? backendUrl + `/calendar/data/${editingEvent._id}`
        : backendUrl + '/calendar/data';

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
        console.error('Error response from server:', response.status);
        console.error('Error saving event:', errorData);
        
      }
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setIsLoading(false);
    }

    

    // Reset repeat day selections after saving
    setSundayRepeat(false);
    setMondayRepeat(false);
    setTuesdayRepeat(false);

    setWednesdayRepeat(false);
    setThursdayRepeat(false);
    setFridayRepeat(false);
    setSaturdayRepeat(false);
  };
  const saveClass = async () => {
    if (!eventForm.title.trim()) return;

    try {
      setIsLoading(true);
      console.log('Saving Class:', eventForm);

      const eventData = {
        ...eventForm,
        createdBy: user?.id || 'User',
        title: eventForm.title.trim(),
      }
      // If custom repeat, include selected days
      if (eventForm.repeat === 'custom') {
        let selectedDays = [];
        if (sundayRepeat) selectedDays.push('sunday');
        if (mondayRepeat) selectedDays.push('monday');
        if (tuesdayRepeat) selectedDays.push('tuesday');
        if (wednesdayRepeat) selectedDays.push('wednesday');
        if (thursdayRepeat) selectedDays.push('thursday');
        if (fridayRepeat) selectedDays.push('friday');
        if (saturdayRepeat) selectedDays.push('saturday');
        eventData.repeat = selectedDays.join(', ');
      }

      console.log('Final event data to be sent:', eventData);
      const url = editingEvent
        ? backendUrl + `/calendar/data/${editingEvent._id}`
        : backendUrl + '/calendar/data';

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
        console.error('Error response from server:', response.status);
        console.error('Error saving event:', errorData);
        
      }
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setIsLoading(false);
    }

    

    // Reset repeat day selections after saving
    setSundayRepeat(false);
    setMondayRepeat(false);
    setTuesdayRepeat(false);

    setWednesdayRepeat(false);
    setThursdayRepeat(false);
    setFridayRepeat(false);
    setSaturdayRepeat(false);
  };

  // Delete event
  const deleteEvent = async (eventId) => {
    console.log('Deleting event with ID:', eventId); // Add this line
    try {
      setIsLoading(true);
      const response = await fetch(backendUrl + `/calendar/data/${eventId}`, {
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
      <div className="calendar-grid month-view">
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

    const dayEvents = getEventsForDate(currentDate); // currentDate is the correct date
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
    const initializeAuth = async () => {
      const isLoggedIn = await checkIfLoggedIn();
      if (isLoggedIn) {
        setLoggedIn(true);
      }
    };
    
    initializeAuth();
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



  // Alternative approach: Scroll to a specific time (e.g., 8 AM)

// Add this useEffect to your CalendarApp component (after your existing useEffects)
  useEffect(() => {
    if (view === 'week') {
      // Small delay to ensure the DOM is rendered
      setTimeout(() => {
        const weekViewContainer = document.querySelector('.calendar-container');
        if (weekViewContainer) {
          // Calculate 50% of the scrollable height
          const scrollHeight = weekViewContainer.scrollHeight;
          const containerHeight = weekViewContainer.clientHeight;
          const maxScroll = scrollHeight - containerHeight;
          const scrollTo = maxScroll * 0.5; // 50% of the way down
          
          weekViewContainer.scrollTo({
            top: scrollTo,
            behavior: 'smooth' // Optional: smooth scrolling animation
          });
        }
      }, 100); // 100ms delay
    }
  }, [view]); // Trigger when view changes






  const SleepScheduleModal = () => {
    // Modal content goes here
    return (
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
                  
                  {/** color picker */}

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
                  
                  {/** repeat days options */}
                  <div className="form-group">
                    <div className='day-box-container'>
                      <button className='day-box' id='sunday' onClick={() => handleToggleRepeatDay('sunday')} style={sundayRepeat ? dayButtonClickedOverride : null}>S</button>
                      <button className='day-box' id='monday' onClick={() => handleToggleRepeatDay('monday')}>M</button>
                      <button className='day-box' id='tuesday' onClick={() => handleToggleRepeatDay('tuesday')}>T</button>
                      <button className='day-box' id='wednesday' onClick={() => handleToggleRepeatDay('wednesday')}>W</button>
                      <button className='day-box' id='thursday' onClick={() => handleToggleRepeatDay('thursday')}>T</button>
                      <button className='day-box' id='friday' onClick={() => handleToggleRepeatDay('friday')}>F</button>
                      <button className='day-box' id='saturday' onClick={() => handleToggleRepeatDay('saturday')}>S</button>
                    </div>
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
    );
  };

  const StudySessionModal = () => {
    // Modal content goes here
    return (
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
                  
                  {/** color picker */}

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
                  
                  {/** repeat days options */}
                  <div className="form-group">
                    <div className='day-box-container'>
                      <button className='day-box' id='sunday' onClick={() => handleToggleRepeatDay('sunday')} style={sundayRepeat ? dayButtonClickedOverride : null}>S</button>
                      <button className='day-box' id='monday' onClick={() => handleToggleRepeatDay('monday')}>M</button>
                      <button className='day-box' id='tuesday' onClick={() => handleToggleRepeatDay('tuesday')}>T</button>
                      <button className='day-box' id='wednesday' onClick={() => handleToggleRepeatDay('wednesday')}>W</button>
                      <button className='day-box' id='thursday' onClick={() => handleToggleRepeatDay('thursday')}>T</button>
                      <button className='day-box' id='friday' onClick={() => handleToggleRepeatDay('friday')}>F</button>
                      <button className='day-box' id='saturday' onClick={() => handleToggleRepeatDay('saturday')}>S</button>
                    </div>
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
    );
  };

  return (
  <>
    {loggedIn ? (
      <div className="app-container">
        <LoadingWidget isLoading={isLoading} />
        {/* Header - stays at the top */}
        <div className="header">
          <div className="header-left">
            {/**
             * 
             *<h1 className="app-title">
                Enfocalendar
              </h1>
             * 
             */}

             <img src={logo} className="logo"/>
            
            <HeaderActionDropdown
              title={"View"}
              handleLogout={handleLogout}
              toggleSidePanel={toggleSidePanel}
              handleImportAndSave={handleImport}
            />
            <HeaderActionDropdown
              title={"Import"}
              handleLogout={handleLogout}
              toggleSidePanel={toggleSidePanel}
              handleImportAndSave={handleImport}
            />
            <HeaderActionDropdown
              title={"Account"}
              handleLogout={handleLogout}
              toggleSidePanel={toggleSidePanel}
              handleImportAndSave={handleImport}
            />

            {/**
             * 
             * 
             <button
              onClick={() => setCurrentDate(new Date())}
              className="today-button"
            >
              Today
            </button>
            <button
              onClick={toggleSidePanel}
              className="sidebar-toggle-button"
            >
              {sidePanelOpen ? 'Hide Panel' : 'Show Panel'}
            </button>
             * 
             */}
            
            {/* Add toggle button for sidebar */}
            
          </div>
          
          <div className="header-right">
            {/* Your existing header-right content */}
            <div className="navigation">
              <button onClick={() => navigate(-1)} className="nav-button">
                <ChevronLeft className="icon-medium" />
              </button>
              <button onClick={() => navigate(1)} className="nav-button">
                <ChevronRight className="icon-medium" />
              </button>
            </div>
            
            {/**
             * 
             * 
             *<div className="current-date-display">
                {view === 'month' && currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                {view === 'week' && `Week of ${getWeekDays()[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                {view === 'day' && currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
             * 
             * 
             */}
            
            
            <div className="view-switcher">
              {['month', 'week', 'day'].map(viewType => (
                <button
                  key={viewType}
                  onClick={() => toggleViewType(viewType)}
                  className={`view-button ${view === viewType ? 'active' : ''}`}
                >

                  {screenSize.width > 420 ? viewType : viewType.substring(0,1).toUpperCase()}
                </button>
              ))}
            </div>
            
            <button onClick={() => openEventModal()} className="new-event-button">
              <Plus className="icon-small" />
              {screenSize.width > 640 ? 'New Event' : ""}

            </button>
          </div>
        </div>

        {/* Main content area with sidebar and calendar */}
        <div className="app-main-content">
          {/* Side Panel */}
          <SidePanel
            isOpen={sidePanelOpen}
            onNewEvent={() => openEventModal()}
            onNewClass={() => openClassModal()}
            onNewStudy={() => openStudyModal()}
            userID={user?.id }

          />
          
          {/* Calendar content */}
          <div className="calendar-main">
            <div className="calendar-container">
              {view === 'month' && renderMonthView()}
              {view === 'week' && renderWeekView()}
              {view === 'day' && renderDayView()}
            </div>
          </div>

        </div>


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
                      {/* when start date/ time is changed, end date is also updated, to the same day, or one hour later*/}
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
                      {/* when start date/ time is changed, end date is also updated, to the same day, or one hour later*/}
                      <input
                        type="time"
                        value={eventForm.startTime}
                        onChange={handleStartTimeChange}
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
                  
                  {/** color picker */}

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
                      onChange={(e) => handleRepeatDropdownChange(e)}
                      className="form-select"
                    >
                      <option value="none">None</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="weekdays">Weekdays Only</option>
                      <option value="custom">Custom</option>
                      
                    </select>
                  </div>
                  
                  {/** repeat days options */}
                  <div className="form-group">
                    <div className='day-box-container'>
                      <button className='day-box' id='sunday' onClick={() => handleToggleRepeatDay('sunday')} style={sundayRepeat ? dayButtonClickedOverride : null}>S</button>
                      <button className='day-box' id='monday' onClick={() => handleToggleRepeatDay('monday')} style={mondayRepeat ? dayButtonClickedOverride : null}>M</button>
                      <button className='day-box' id='tuesday' onClick={() => handleToggleRepeatDay('tuesday')} style={tuesdayRepeat ? dayButtonClickedOverride : null}>T</button>
                      <button className='day-box' id='wednesday' onClick={() => handleToggleRepeatDay('wednesday')} style={wednesdayRepeat ? dayButtonClickedOverride : null}>W</button>
                      <button className='day-box' id='thursday' onClick={() => handleToggleRepeatDay('thursday')} style={thursdayRepeat ? dayButtonClickedOverride : null}>T</button>
                      <button className='day-box' id='friday' onClick={() => handleToggleRepeatDay('friday')} style={fridayRepeat ? dayButtonClickedOverride : null}>F</button>
                      <button className='day-box' id='saturday' onClick={() => handleToggleRepeatDay('saturday')} style={saturdayRepeat ? dayButtonClickedOverride : null}>S</button>
                    </div>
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

        {showClassModal && (
            <div className="modal-backdrop">
              <div className="modal-container">
                <div className="modal-header">
                  <h2 className="modal-title">
                    {editingEvent ? 'Edit Class' : 'Add Class'}
                  </h2>
                  <button
                    onClick={() => setShowClassModal(false)}
                    className="close-button"
                  >
                    <X className="icon-medium" />
                  </button>
                </div>
                
                <div className="form-container">


                  <div className="form-group">
                    <label className="form-label">
                      Class Name
                    </label>
                    <input
                      type="text"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                      className="form-input"
                      placeholder="Enter event title"
                    />
                  </div>
              
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        First Class Date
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
                        onChange={handleStartTimeChange}
                        className="form-input"
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Last Class Date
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
                      placeholder="Enter location and/ or room (optional)"
                    />
                  </div>
                  
                  {/** color picker */}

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
                      <option value="custom">Custom</option>
                      
                    </select>
                  </div>
                  
                  {/** repeat days options */}
                  <div className="form-group">
                    <div className='day-box-container'>
                      <button className='day-box' id='sunday' onClick={() => handleToggleRepeatDay('sunday')} style={sundayRepeat ? dayButtonClickedOverride : null}>S</button>
                      <button className='day-box' id='monday' onClick={() => handleToggleRepeatDay('monday')} style={mondayRepeat ? dayButtonClickedOverride : null}>M</button>
                      <button className='day-box' id='tuesday' onClick={() => handleToggleRepeatDay('tuesday')} style={tuesdayRepeat ? dayButtonClickedOverride : null}>T</button>
                      <button className='day-box' id='wednesday' onClick={() => handleToggleRepeatDay('wednesday')} style={wednesdayRepeat ? dayButtonClickedOverride : null}>W</button>
                      <button className='day-box' id='thursday' onClick={() => handleToggleRepeatDay('thursday')} style={thursdayRepeat ? dayButtonClickedOverride : null}>T</button>
                      <button className='day-box' id='friday' onClick={() => handleToggleRepeatDay('friday')} style={fridayRepeat ? dayButtonClickedOverride : null}>F</button>
                      <button className='day-box' id='saturday' onClick={() => handleToggleRepeatDay('saturday')} style={saturdayRepeat ? dayButtonClickedOverride : null}>S</button>
                    </div>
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
                      onClick={saveClass}
                      className="save-button"
                    >
                      {editingEvent ? 'Update' : 'Create'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
        )}

        {showStudyModal && (
            <div className="modal-backdrop">
              <div className="modal-container">
                <div className="modal-header">
                  <h2 className="modal-title">
                    {editingEvent ? 'Edit Event' : 'New Event'}
                  </h2>
                  <button
                    onClick={() => setShowStudyModal(false)}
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
                        onChange={handleStartTimeChange}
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
                  
                  {/** color picker */}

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
                  
                  {/** repeat days options */}
                  <div className="form-group">
                    <div className='day-box-container'>
                      <button className='day-box' id='sunday' onClick={() => handleToggleRepeatDay('sunday')} style={sundayRepeat ? dayButtonClickedOverride : null}>S</button>
                      <button className='day-box' id='monday' onClick={() => handleToggleRepeatDay('monday')}>M</button>
                      <button className='day-box' id='tuesday' onClick={() => handleToggleRepeatDay('tuesday')}>T</button>
                      <button className='day-box' id='wednesday' onClick={() => handleToggleRepeatDay('wednesday')}>W</button>
                      <button className='day-box' id='thursday' onClick={() => handleToggleRepeatDay('thursday')}>T</button>
                      <button className='day-box' id='friday' onClick={() => handleToggleRepeatDay('friday')}>F</button>
                      <button className='day-box' id='saturday' onClick={() => handleToggleRepeatDay('saturday')}>S</button>
                    </div>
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

        {showSleepScheduleModal && (
            <div className="modal-backdrop">
              <SleepScheduleModal />
            </div>
        )}



      </div>
    ) : (
      <Login setLoggedIn={setLoggedIn} supabase={supabase} fetchEvents={fetchEvents} setUser={setUser} devMode={devMode} />
    )}
  </>
  );
};

export default CalendarApp;