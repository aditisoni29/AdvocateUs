import React, { useState, useEffect, useRef } from 'react';
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaMapMarkerAlt,
  FaUserAlt,
  FaPlus,
  FaTasks,
  FaRegCalendarPlus,
} from 'react-icons/fa';
import { useAuth } from '../../../hooks/client/useAuth';
import { useFetch } from '../../../hooks/client/useFetch';
import '../../../styles/pages/calender.css';
import dayjs from "dayjs";
import axios from "axios";
import styled from "styled-components";
import { v4 as uuidv4 } from "uuid";
import utc from "dayjs/plugin/utc";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

dayjs.extend(utc);

const USER_ID = "user123"; // Replace with actual user logic if needed

const CalendarPage = () => {
  const { user } = useAuth();
  const { data: appointments, loading, error } = useFetch('/api/appointments');

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState('month'); // 'month', 'week', 'year'
  const [events, setEvents] = useState([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState('event');
  const [addForm, setAddForm] = useState({ title: '', date: '', time: '', endTime: '', description: '', location: '' });
  const [showAllPanel, setShowAllPanel] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");

  // Draggable FAB state
  const calendarPageRef = useRef(null);
  const [fabPos, setFabPos] = useState(() => {
    const saved = localStorage.getItem('fabPos');
    return saved ? JSON.parse(saved) : { bottom: 32, right: 32 };
  });
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Get current month and year
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Month names for header
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  // Day names for headers
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Fetch events from backend
  const fetchEvents = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/calendarevent/events", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      // Convert date fields to Date objects
      const eventsWithDates = (res.data || []).map(event => ({
        ...event,
        start: event.start ? new Date(event.start) : (event.startTime ? new Date(event.startTime) : undefined),
        end: event.end ? new Date(event.end) : (event.endTime ? new Date(event.endTime) : undefined),
        date: event.date ? new Date(event.date) : undefined,
        startTime: event.startTime ? new Date(event.startTime) : undefined,
        endTime: event.endTime ? new Date(event.endTime) : undefined,
      }));
      setEvents(eventsWithDates);
      console.log('Fetched events/tasks:', eventsWithDates);
    } catch (err) {
      setEvents([]);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (appointments) {
      // Format appointments data for calendar
      const formattedEvents = appointments.map(appointment => ({
        id: appointment.id,
        title: appointment.title || `Meeting with ${appointment.lawyer.name}`,
        start: appointment.startTime ? new Date(appointment.startTime) : undefined,
        end: appointment.endTime ? new Date(appointment.endTime) : undefined,
        lawyer: appointment.lawyer,
        location: appointment.location || 'Virtual',
        type: appointment.type || 'Consultation',
        status: appointment.status || 'Scheduled',
        date: appointment.startTime ? new Date(appointment.startTime) : undefined,
        startTime: appointment.startTime ? new Date(appointment.startTime) : undefined,
        endTime: appointment.endTime ? new Date(appointment.endTime) : undefined,
      }));

      setEvents(formattedEvents);
    }
  }, [appointments]);

  // Function to navigate to previous month
  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  // Function to navigate to next month
  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Function to handle date selection
  const handleDateSelect = date => {
    setSelectedDate(date);
  };

  // Function to change calendar view
  const changeView = view => {
    setCalendarView(view);
  };

  // Generate the days in the month
  const generateCalendarDays = () => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const calendar = [];

    // Previous month days
    for (let i = 0; i < firstDayOfMonth; i++) {
      const prevMonthDay = daysInPrevMonth - firstDayOfMonth + i + 1;
      const date = new Date(currentYear, currentMonth - 1, prevMonthDay);
      calendar.push({
        date,
        day: prevMonthDay,
        currentMonth: false,
        isToday: false,
        hasEvents: hasEventsOnDate(date),
      });
    }

    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentYear, currentMonth, i);
      calendar.push({
        date,
        day: i,
        currentMonth: true,
        isToday:
          i === today.getDate() &&
          currentMonth === today.getMonth() &&
          currentYear === today.getFullYear(),
        hasEvents: hasEventsOnDate(date),
      });
    }

    // Calculate days needed to fill the calendar grid (for 6 rows max)
    const totalDaysDisplayed = 42; // 6 rows of 7 days
    const remainingDays = totalDaysDisplayed - calendar.length;

    // Next month days
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(currentYear, currentMonth + 1, i);
      calendar.push({
        date,
        day: i,
        currentMonth: false,
        isToday: false,
        hasEvents: hasEventsOnDate(date),
      });
    }

    return calendar;
  };

  // Check if a date has events
  const hasEventsOnDate = date => {
    if (!events || events.length === 0) return false;

    return events.some(event => {
      const eventDate = event.start instanceof Date
        ? event.start
        : event.date instanceof Date
          ? event.date
          : undefined;
      return (
        eventDate &&
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Get events for the selected date
  const getDayEvents = date => {
    if (!events || events.length === 0) return [];

    return events
      .filter(event => {
        const eventDate = event.start instanceof Date
          ? event.start
          : event.date instanceof Date
            ? event.date
            : undefined;
        return (
          eventDate &&
          eventDate.getDate() === date.getDate() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getFullYear() === date.getFullYear()
        );
      })
      .sort((a, b) => {
        const aDate = a.start instanceof Date ? a.start : a.date instanceof Date ? a.date : 0;
        const bDate = b.start instanceof Date ? b.start : b.date instanceof Date ? b.date : 0;
        return aDate - bDate;
      });
  };

  // Format time for display
  const formatTime = date => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper: Get start of current week (Sunday)
  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  };

  // Helper: Get days in current week
  const getWeekDays = () => {
    const start = getStartOfWeek(currentDate);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  };

  // Helper: Get events for a week day
  const getEventsForDate = (date) => {
    if (!events || events.length === 0) return [];
    return events.filter(event => {
      const eventDate = event.start instanceof Date
        ? event.start
        : event.date instanceof Date
          ? event.date
          : undefined;
      return (
        eventDate &&
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    }).sort((a, b) => {
      const aDate = a.start instanceof Date ? a.start : a.date instanceof Date ? a.date : 0;
      const bDate = b.start instanceof Date ? b.start : b.date instanceof Date ? b.date : 0;
      return aDate - bDate;
    });
  };

  // Year view: get all months
  const getAllMonths = () => Array.from({ length: 12 }, (_, i) => i);

  // Helper: Generate days for a mini month calendar
  const generateMiniMonthDays = (year, month) => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    // Fill leading empty days
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Fill days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const selectedDayEvents = getDayEvents(selectedDate);

  const handleAddClick = () => setShowAddMenu(v => !v);
  const handleAddOption = (type) => {
    setAddType(type);
    setShowAddMenu(false);
    setShowAddModal(true);
  };
  const handleAddFormChange = e => setAddForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleAddSubmit = async e => {
    e.preventDefault();
    try {
      let payload = {
        ...addForm,
        type: addType,
        date: addForm.date + (addForm.time ? 'T' + addForm.time : ''),
        event_id: uuidv4(),
        user_id: user?.id,
      };
      if (addType === 'event') {
        payload.startTime = addForm.date + (addForm.time ? 'T' + addForm.time : '');
        payload.endTime = addForm.date + (addForm.endTime ? 'T' + addForm.endTime : '');
        payload.location = addForm.location;
      } else {
        delete payload.location;
      }
      const response = await axios.post('http://localhost:5001/api/calendarevent/events', payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });
      console.log('Added event/task (from backend):', response.data);
      setShowAddModal(false);
      setAddForm({ title: '', date: '', time: '', endTime: '', description: '', location: '' });
      fetchEvents();
      toast.success(`${addType === 'task' ? 'Task' : 'Event'} added!`);
    } catch (err) {
      toast.error('Failed to add.');
    }
  };

  // Add a useEffect to close the menu when clicking outside
  useEffect(() => {
    const closeMenu = () => setShowAddMenu(false);
    if (showAddMenu) {
      window.addEventListener('click', closeMenu);
      return () => window.removeEventListener('click', closeMenu);
    }
  }, [showAddMenu]);

  // Drag handlers
  const handleFabMouseDown = (e) => {
    e.preventDefault();
    setDragging(true);
    setDragOffset({ x: e.clientX, y: e.clientY });
  };
  useEffect(() => {
    if (!dragging) return;
    const handleMouseMove = (e) => {
      const winWidth = window.innerWidth;
      const winHeight = window.innerHeight;
      let newLeft = (fabPos.left !== undefined ? fabPos.left : winWidth - fabPos.right - 64) + (e.clientX - dragOffset.x);
      let newTop = (fabPos.top !== undefined ? fabPos.top : winHeight - fabPos.bottom - 64) + (e.clientY - dragOffset.y);
      // Clamp within window
      newLeft = Math.max(0, Math.min(winWidth - 64, newLeft));
      newTop = Math.max(0, Math.min(winHeight - 64, newTop));
      // Prevent overlap with calendar grid and sidebar
      const forbiddenRects = [];
      const grid = document.querySelector('.calendar-grid');
      if (grid) forbiddenRects.push(grid.getBoundingClientRect());
      const sidebar = document.querySelector('.calendar-details');
      if (sidebar) forbiddenRects.push(sidebar.getBoundingClientRect());
      forbiddenRects.forEach(forbidden => {
        const fabRect = { left: newLeft, top: newTop, right: newLeft + 64, bottom: newTop + 64 };
        if (
          fabRect.right > forbidden.left &&
          fabRect.left < forbidden.right &&
          fabRect.bottom > forbidden.top &&
          fabRect.top < forbidden.bottom
        ) {
          // Snap horizontally
          if (fabRect.left < forbidden.left) newLeft = forbidden.left - 64;
          else if (fabRect.right > forbidden.right) newLeft = forbidden.right;
          // Snap vertically
          if (fabRect.top < forbidden.top) newTop = forbidden.top - 64;
          else if (fabRect.bottom > forbidden.bottom) newTop = forbidden.bottom;
          // Clamp again
          newLeft = Math.max(0, Math.min(winWidth - 64, newLeft));
          newTop = Math.max(0, Math.min(winHeight - 64, newTop));
        }
      });
      setFabPos({ left: newLeft, top: newTop });
      setDragOffset({ x: e.clientX, y: e.clientY });
    };
    const handleMouseUp = () => {
      setDragging(false);
      localStorage.setItem('fabPos', JSON.stringify(fabPos));
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset, fabPos]);

  // Helper to check if a date has events or tasks
  const getDayTypes = date => {
    const types = { event: false, task: false };
    if (!events || events.length === 0) return types;
    events.forEach(event => {
      // Use event.date if available, otherwise event.start or event.startTime
      let eventDate = undefined;
      if (event.date instanceof Date) eventDate = event.date;
      else if (event.start instanceof Date) eventDate = event.start;
      else if (event.startTime instanceof Date) eventDate = event.startTime;
      else if (event.date) eventDate = new Date(event.date);
      if (
        eventDate &&
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      ) {
        if (event.type === 'task') types.task = true;
        else types.event = true;
      }
    });
    return types;
  };

  // Add state for modals and selected event
  const [eventToDelete, setEventToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventToViewEdit, setEventToViewEdit] = useState(null);
  const [showViewEditModal, setShowViewEditModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', date: '', time: '', endTime: '', description: '', location: '' });

  // Handle Delete
  const handleDelete = async () => {
    if (!eventToDelete) return;
    try {
      await axios.delete(`http://localhost:5001/api/calendarevent/events/${eventToDelete.event_id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      toast.success('Event/Task deleted!');
      setShowDeleteModal(false);
      setEventToDelete(null);
      fetchEvents();
    } catch (err) {
      toast.error('Failed to delete.');
    }
  };

  // Handle View/Edit
  const openViewModal = (item) => {
    setEventToViewEdit(item);
    setEditMode(false);
    setShowViewEditModal(true);
  };
  const openEditModal = (item) => {
    setEventToViewEdit(item);
    setEditForm({
      title: item.title || '',
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      time: item.startTime ? new Date(item.startTime).toISOString().slice(11, 16) : '',
      endTime: item.endTime ? new Date(item.endTime).toISOString().slice(11, 16) : '',
      description: item.description || '',
      location: item.location || '',
    });
    setEditMode(true);
    setShowViewEditModal(true);
  };
  const handleEditFormChange = e => setEditForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleEditSubmit = async e => {
    e.preventDefault();
    if (!eventToViewEdit) return;
    try {
      const payload = {
        ...eventToViewEdit,
        title: editForm.title,
        date: editForm.date,
        description: editForm.description,
        location: editForm.location,
        startTime: editForm.date + (editForm.time ? 'T' + editForm.time : ''),
        endTime: editForm.date + (editForm.endTime ? 'T' + editForm.endTime : ''),
      };
      await axios.put(`http://localhost:5001/api/calendarevent/events/${eventToViewEdit.event_id}`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
      });
      toast.success('Event/Task updated!');
      setShowViewEditModal(false);
      setEventToViewEdit(null);
      fetchEvents();
    } catch (err) {
      toast.error('Failed to update.');
    }
  };

  // Fetch all events/tasks (admin view)
  const fetchAllEvents = async () => {
    try {
      const res = await axios.get("http://localhost:5001/api/calendarevent/events/all", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      const eventsWithDates = (res.data || []).map(event => ({
        ...event,
        start: event.start ? new Date(event.start) : (event.startTime ? new Date(event.startTime) : undefined),
        end: event.end ? new Date(event.end) : (event.endTime ? new Date(event.endTime) : undefined),
        date: event.date ? new Date(event.date) : undefined,
        startTime: event.startTime ? new Date(event.startTime) : undefined,
        endTime: event.endTime ? new Date(event.endTime) : undefined,
      }));
      setEvents(eventsWithDates);
    } catch (err) {
      setEvents([]);
    }
  };

  if (loading) {
    return (
      <div className="calendar-loading">
        <div className="spinner"></div>
        <p>Loading your calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="calendar-error">
        <p>There was an error loading your calendar. Please try again later.</p>
      </div>
    );
  }

  // Enhance the main calendar container
  return (
    <div className="calendar-page" ref={calendarPageRef} style={{ display: 'flex', gap: 40, alignItems: 'flex-start', maxWidth: 1400, margin: '0 auto', padding: '32px 0' }}>
      <div style={{ flex: 2, background: '#fff', borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: 32, minWidth: 700 }}>
        <div className="calendar-header" style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, color: 'var(--primary-dark)', marginBottom: 4 }}>Your Legal Calendar</h2>
          <p style={{ color: 'var(--text-light)', fontSize: 18, marginBottom: 0 }}>Manage your appointments and legal schedule</p>
          <div className="calendar-controls" style={{ marginTop: 32, background: 'none', boxShadow: 'none', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="calendar-nav" style={{ gap: 16 }}>
              <button onClick={prevMonth} className="nav-btn" style={{ fontSize: 22, background: '#f3f6fa', border: 'none', color: 'var(--primary)', width: 44, height: 44 }}>
                <FaChevronLeft />
              </button>
              <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)' }}>{monthNames[currentMonth]} {currentYear}</span>
              <button onClick={nextMonth} className="nav-btn" style={{ fontSize: 22, background: '#f3f6fa', border: 'none', color: 'var(--primary)', width: 44, height: 44 }}>
                <FaChevronRight />
              </button>
            </div>
            <div className="view-options" style={{ gap: 8 }}>
              <button className={`view-btn ${calendarView === 'week' ? 'active' : ''}`} style={{ fontWeight: 600, fontSize: 16, padding: '8px 20px' }} onClick={() => changeView('week')}>Week</button>
              <button className={`view-btn ${calendarView === 'month' ? 'active' : ''}`} style={{ fontWeight: 600, fontSize: 16, padding: '8px 20px' }} onClick={() => changeView('month')}>Month</button>
              <button className={`view-btn ${calendarView === 'year' ? 'active' : ''}`} style={{ fontWeight: 600, fontSize: 16, padding: '8px 20px' }} onClick={() => changeView('year')}>Year</button>
            </div>
          </div>
        </div>
        {calendarView === 'month' && (
          <div className="calendar-grid">
            {/* Calendar header with day names */}
            <div className="calendar-days-header">
              {dayNames.map((day, index) => (
                <div key={index} className="day-name">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid with days */}
            <div className="calendar-days-grid">
              {generateCalendarDays().map((day, index) => {
                const types = getDayTypes(day.date);
                return (
                  <div
                    key={index}
                    className={`calendar-day ${!day.currentMonth ? 'other-month' : ''} \
                                ${day.isToday ? 'today' : ''} \
                                ${
                                  selectedDate.getDate() === day.date.getDate() &&
                                  selectedDate.getMonth() === day.date.getMonth() &&
                                  selectedDate.getFullYear() === day.date.getFullYear()
                                    ? 'selected'
                                    : ''
                                }`}
                    onClick={() => handleDateSelect(day.date)}
                  >
                    <span className="day-number">{day.day}</span>
                    <div style={{ display: 'flex', gap: 2, marginTop: 2, justifyContent: 'center' }}>
                      {types.event && <span title="Event" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--primary)', marginRight: types.task ? 2 : 0 }}></span>}
                      {types.task && <span title="Task" style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'orange' }}></span>}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add a legend below the calendar grid */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8, marginLeft: 8 }}>
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--primary)', marginRight: 4 }}></span>
              <span style={{ fontSize: 13 }}>Event</span>
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'orange', marginLeft: 12, marginRight: 4 }}></span>
              <span style={{ fontSize: 13 }}>Task</span>
            </div>
          </div>
        )}
        {calendarView === 'week' && (
          <div className="calendar-week-view">
            <div className="calendar-days-header">
              {dayNames.map((day, idx) => (
                <div key={idx} className="day-name">{day}</div>
              ))}
            </div>
            <div className="calendar-week-grid">
              {getWeekDays().map((date, idx) => (
                <div key={idx} className={`calendar-day${date.toDateString() === selectedDate.toDateString() ? ' selected' : ''}`}
                  onClick={() => handleDateSelect(date)}>
                  <span className="day-number">{date.getDate()}</span>
                  {getEventsForDate(date).length > 0 && <div className="event-indicator"></div>}
                  <div className="week-events-list">
                    {getEventsForDate(date).map((event, i) => (
                      <div key={i} className="event-title-mini">{event.title}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {calendarView === 'year' && (
          <div className="calendar-year-view">
            <div className="year-months-grid">
              {getAllMonths().map((monthIdx) => (
                <div
                  key={monthIdx}
                  className={`year-month-mini${monthIdx === currentMonth ? ' current' : ''}`}
                  onClick={() => {
                    setCurrentDate(new Date(currentYear, monthIdx, 1));
                    setCalendarView('month');
                  }}
                >
                  <div className="mini-month-header">{monthNames[monthIdx]}</div>
                  <div className="mini-month-days-header">
                    {dayNames.map((d, i) => (
                      <span key={i} className="mini-day-name">{d[0]}</span>
                    ))}
                  </div>
                  <div className="mini-month-days-grid">
                    {generateMiniMonthDays(currentYear, monthIdx).map((date, i) => (
                      date ? (
                        <span
                          key={i}
                          className={`mini-day${
                            date.toDateString() === new Date().toDateString() ? ' today' : ''
                          }`}
                          onClick={e => {
                            e.stopPropagation();
                            setCurrentDate(date);
                            setSelectedDate(date);
                            setCalendarView('month');
                          }}
                        >
                          {date.getDate()}
                          {/* Event dot if events exist on this day */}
                          {hasEventsOnDate(date) && <span className="mini-event-dot"></span>}
                        </span>
                      ) : (
                        <span key={i} className="mini-day empty"></span>
                      )
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="calendar-details">
          <div className="selected-date">
            <h4>
              <FaCalendarAlt />
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h4>
          </div>
          <div className="day-events">
            {selectedDayEvents.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {selectedDayEvents.map((event, index) => (
                  <li key={index} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: 8, borderRadius: 6, background: 'var(--gray-light)' }}>
                    {event.type === 'task' ? (
                      <span style={{ color: 'var(--secondary)', fontSize: 18 }}><FaTasks /></span>
                    ) : (
                      <span style={{ color: 'var(--primary)', fontSize: 18 }}><FaRegCalendarPlus /></span>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{event.title}</div>
                      {event.type !== 'task' && event.start && (
                        <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{formatTime(new Date(event.start))}{event.end ? ` - ${formatTime(new Date(event.end))}` : ''}</div>
                      )}
                      {event.description && <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{event.description}</div>}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-light)', fontWeight: 500 }}>{event.type === 'task' ? 'Task' : 'Event'}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-events">
                <p>No events or tasks for this day.</p>
                <button className="btn btn-primary">Book an Appointment</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <aside style={{ width: 400, minWidth: 320, background: '#f9fafe', borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: 32, marginTop: 0, display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontWeight: 800, color: 'var(--primary-dark)', fontSize: 26, letterSpacing: -1 }}>Add Event / Task</h3>
          <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
            <input name="title" value={addForm.title} onChange={handleAddFormChange} required className="form-control" placeholder="Title" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
            <input type="date" name="date" value={addForm.date} onChange={handleAddFormChange} required className="form-control" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
            <select name="type" value={addType} onChange={e => setAddType(e.target.value)} className="form-control" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }}>
              <option value="event">Event</option>
              <option value="task">Task</option>
            </select>
            {addType === 'event' && (
              <>
                <input type="time" name="time" value={addForm.time} onChange={handleAddFormChange} required className="form-control" placeholder="Start Time" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                <input type="time" name="endTime" value={addForm.endTime} onChange={handleAddFormChange} required className="form-control" placeholder="End Time" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
              </>
            )}
            <textarea name="description" value={addForm.description} onChange={handleAddFormChange} className="form-control" placeholder="Description" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8, minHeight: 60 }} />
            {addType === 'event' && (
              <input name="location" value={addForm.location} onChange={handleAddFormChange} className="form-control" placeholder="Location" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
            )}
            <button type="submit" className="btn btn-primary" style={{ marginTop: 8, fontSize: 18, fontWeight: 700, borderRadius: 8, background: 'var(--primary)', border: 'none', padding: '12px 0' }}>Add</button>
          </form>
        </div>
        <hr style={{ border: 'none', borderTop: '1px solid #e3e8f0', margin: '24px 0' }} />
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <h4 style={{ margin: '0 0 16px 0', color: 'var(--primary-dark)', fontWeight: 700, fontSize: 20 }}>Events on {selectedDate.toLocaleDateString()}</h4>
          {getDayEvents(selectedDate).length === 0 ? (
            <div style={{ color: '#888', fontStyle: 'italic', textAlign: 'center', marginTop: 24 }}>No events or tasks for this day.</div>
          ) : (
            getDayEvents(selectedDate).map((event, idx) => (
              <div key={event.event_id || idx} className="event-card" style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: 18, padding: 18, borderLeft: `5px solid ${event.type === 'task' ? '#f4a259' : 'var(--primary)'}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {event.type === 'task' ? <FaTasks style={{ color: '#f4a259', fontSize: 22 }} /> : <FaRegCalendarPlus style={{ color: 'var(--primary)', fontSize: 22 }} />}
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{event.title}</div>
                </div>
                <div style={{ fontSize: 15, color: '#666', margin: '2px 0' }}>
                  {event.type === 'event' && event.start && `${formatTime(new Date(event.start))}${event.end ? ` - ${formatTime(new Date(event.end))}` : ''}`}
                  {event.type === 'event' && event.location && <span> | {event.location}</span>}
                </div>
                {event.description && <div style={{ fontSize: 15, color: '#888', margin: '2px 0' }}>{event.description}</div>}
                <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                  <button className="btn btn-sm" style={{ background: 'var(--primary)', color: '#fff', fontWeight: 600, borderRadius: 6, fontSize: 15, padding: '6px 18px' }} onClick={() => openViewModal(event)}>View</button>
                  <button className="btn btn-sm" style={{ background: '#f3f6fa', color: '#333', fontWeight: 600, borderRadius: 6, fontSize: 15, padding: '6px 18px' }} onClick={() => openEditModal(event)}>Edit</button>
                  <button className="btn btn-sm btn-danger" style={{ fontWeight: 600, borderRadius: 6, fontSize: 15, padding: '6px 18px' }} onClick={() => { setEventToDelete(event); setShowDeleteModal(true); }}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
      {showViewEditModal && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content" style={{ background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', padding: 36, minWidth: 340, maxWidth: 420, width: '100%', position: 'relative' }}>
            <button onClick={() => setShowViewEditModal(false)} style={{ position: 'absolute', top: 18, right: 18, background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', color: 'var(--primary)' }} aria-label="Close">&times;</button>
            {!editMode ? (
              <>
                <h3 style={{ marginBottom: 18, fontWeight: 800, color: 'var(--primary-dark)' }}>Event/Task Details</h3>
                <div style={{ marginBottom: 10 }}><b>Title:</b> {eventToViewEdit?.title}</div>
                <div style={{ marginBottom: 10 }}><b>Date:</b> {eventToViewEdit?.date ? new Date(eventToViewEdit.date).toLocaleDateString() : ''}</div>
                {eventToViewEdit?.type === 'event' && (
                  <>
                    <div style={{ marginBottom: 10 }}><b>Time:</b> {eventToViewEdit?.startTime ? new Date(eventToViewEdit.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''} - {eventToViewEdit?.endTime ? new Date(eventToViewEdit.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                    <div style={{ marginBottom: 10 }}><b>Location:</b> {eventToViewEdit?.location}</div>
                  </>
                )}
                <div style={{ marginBottom: 10 }}><b>Description:</b> {eventToViewEdit?.description}</div>
                <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={() => openEditModal(eventToViewEdit)}>Edit</button>
                  <button className="btn btn-danger" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={() => { setEventToDelete(eventToViewEdit); setShowViewEditModal(false); setShowDeleteModal(true); }}>Delete</button>
                  <button className="btn" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={() => setShowViewEditModal(false)}>Close</button>
                </div>
              </>
            ) : (
              <>
                <h3 style={{ marginBottom: 18, fontWeight: 800, color: 'var(--primary-dark)' }}>Edit Event/Task</h3>
                <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <input name="title" value={editForm.title} onChange={handleEditFormChange} required className="form-control" placeholder="Title" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                  <input type="date" name="date" value={editForm.date} onChange={handleEditFormChange} required className="form-control" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                  {eventToViewEdit?.type === 'event' && (
                    <>
                      <input type="time" name="time" value={editForm.time} onChange={handleEditFormChange} required className="form-control" placeholder="Start Time" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                      <input type="time" name="endTime" value={editForm.endTime} onChange={handleEditFormChange} required className="form-control" placeholder="End Time" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                    </>
                  )}
                  <textarea name="description" value={editForm.description} onChange={handleEditFormChange} className="form-control" placeholder="Description" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8, minHeight: 60 }} />
                  {eventToViewEdit?.type === 'event' && (
                    <input name="location" value={editForm.location} onChange={handleEditFormChange} className="form-control" placeholder="Location" style={{ fontSize: 16, padding: '10px 12px', borderRadius: 8 }} />
                  )}
                  <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 10 }}>
                    <button type="submit" className="btn btn-primary" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }}>Save</button>
                    <button type="button" className="btn" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={() => setEditMode(false)}>Cancel</button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content" style={{ background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', padding: 36, minWidth: 320, maxWidth: 400, width: '100%', position: 'relative' }}>
            <h3 style={{ marginBottom: 18, fontWeight: 800, color: 'var(--primary-dark)' }}>Delete Confirmation</h3>
            <p>Are you sure you want to delete <b>{eventToDelete?.title}</b>?</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24 }}>
              <button className="btn btn-danger" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={handleDelete}>Yes, Delete</button>
              <button className="btn" style={{ fontWeight: 700, fontSize: 16, borderRadius: 8 }} onClick={() => setShowDeleteModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
