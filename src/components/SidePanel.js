import React, {useState, useEffect, useRef} from 'react';
import { Moon, BookOpen, Clock, Calendar } from 'lucide-react';
import timerSound from '../assets/tiemr.mp3';
import './SidePanel.css';

import Timer from './Timer';
import Tasks from './Tasks';

import moonIMG from '../images/moon.png';

import useScreenSize from "../handleResize";

const SidePanel = ({ 
  isOpen, 
  onNewEvent, 
  onNewClass,
  onNewStudy,
  userID


}) => {
  

  const [isHidden, setIsHidden] = useState(false);
  const screenSize = useScreenSize();

    const [isRunning, setIsRunning] = useState(false);

    const [workTime, setWorkTime] = useState(25*60);
    const [breakTime, setBreakTime] = useState(5*60);
    const [isWorkTime, setIsWorkTime] = useState(true);
    const [currentTime, setCurrentTime] = useState(25*60);

    const intervalRef = useRef(null)
    const playSound = () => {
            const audio = new Audio(timerSound);
            audio.play().catch(e => console.log('Audio play failed:', e));
    };
    useEffect (() => {
          clearInterval(intervalRef.current);
          if (isRunning && currentTime > 0){
              intervalRef.current = setInterval(() => {
                  setCurrentTime(prev => prev - 1);
              }, 1000)
  
          }
          else if(currentTime === 0) {
              // switch modes
              setIsWorkTime(!isWorkTime);
              setCurrentTime(isWorkTime ? workTime : breakTime);
              playSound();
          }
  
          return () => clearInterval(intervalRef.current);
    }, [isRunning, currentTime, isWorkTime, workTime, breakTime]);

  return (

    <>
      {!isHidden && isOpen ? 
        <div className="side-panel-integrated">
          <div className="side-panel-content">
            {/* Utilities Section */}
            
            <div className="side-panel-section">

              <div className='place-horizontally'>
                <h2>Timer</h2><button id='x' onClick={() => setIsHidden(true)}>{screenSize.width > 886 ? "Hide Sidebar" : "View Calendar"}</button>
              </div>
              
              <Timer 
                isRunning={isRunning}
                setIsRunning={setIsRunning}
                workTime={workTime}
                setWorkTime={setWorkTime}
                breakTime={breakTime}
                setBreakTime={setBreakTime}
                isWorkTime={isWorkTime}
                setIsWorkTime={setIsWorkTime}
                currentTime={currentTime}
                setCurrentTime={setCurrentTime}
                intervalRef={intervalRef}
                playSound={playSound}
              
              />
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
      : 
      

      <button  id='show-sidebar-button' onClick={() => setIsHidden(false)}>Show Sidebar</button>

      
      }
    </>

  );
};

export default SidePanel;