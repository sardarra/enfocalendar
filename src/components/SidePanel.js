import React from 'react';
import { Moon, BookOpen, Clock, Calendar } from 'lucide-react';
import './SidePanel.css';

import Timer from './Timer';
import Tasks from './Tasks';

import moonIMG from '../images/moon.png';

const SidePanel = ({ 
  isOpen, 
  onNewEvent, 
  onNewClass,
  onNewStudy,
  userID


}) => {
  if (!isOpen) return null;

  return (
    <div className="side-panel-integrated">
      <div className="side-panel-content">
        {/* Utilities Section */}
        <div className="side-panel-section">

          <h2>Timer</h2>
          <Timer />
          <h2>Tasks</h2>
          <Tasks userID={userID}/>

          {/*<h3 className="side-panel-section-title">More Utilities Coming Soon!</h3>*/}

        </div>

        {/* Quick Actions Section */}
        <div className="side-panel-section">
          <div className="quick-actions">
                      <button 
            onClick={() => alert('Sleep Schedule feature coming soon!')}
            className="side-panel-button sleep-schedule-button"
          >
            <img src={moonIMG} alt="Moon" className="icon-small" />
            <span>Edit Sleep Schedule</span>

          </button>
            <button 
              onClick={() => onNewClass()}
              className="quick-action-button"
            >
              <BookOpen className="icon-small" />
              Add Class
            </button>
            
            <button 
              onClick={() => onNewStudy()}
              className="quick-action-button"
            >
              <Clock className="icon-small" />
              Add Study Session
            </button>
            
            <button 
              onClick={() => onNewEvent('event')}
              className="quick-action-button"
            >
              <Calendar className="icon-small" />
              Add Other Event
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidePanel;