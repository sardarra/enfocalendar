import './timer.css';
import React, { useState, useRef, useEffect } from 'react';
import upArrow from '../images/down-arrow.png';
import downArrow from '../images/up-arrow.png';

import timerSound from '../assets/tiemr.mp3';





export default function Timer() {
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

    //timer logic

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


    const handleStartTimer = () => {
        setIsWorkTime(true);
        setCurrentTime(workTime);
        setIsRunning(true);
    }
    const handleStopTimer = () => {
        setIsRunning(false);
    }

    const decrementTime = (mode) => {
        if(mode == "break"){
            if(breakTime > 1){
                setBreakTime(breakTime - 60)
            } 
        }
        if (mode == "work"){
            if(workTime > 1) {
                setWorkTime(workTime - 60);
            }
        }
        
    }
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${String(secs).padStart(2, '0')}`;
    };


    return (
        <div className="timer">
            {isRunning ? (
                <div className="timer-display">
                    <h3>{isWorkTime ? "Work Time" : "Break Time"}</h3>
                    <div className="time-running">
                        {formatTime(currentTime)}
                    </div>
                </div>
            ) : (
                <div className="timer-display">
                    <h3>Work Time</h3>
                    <div className="time">
                        <img src={downArrow} onClick={() => decrementTime("work")}/>
                        {Math.floor(workTime/60)}:{String(workTime%60).padStart(2, '0')}
                        <img src={upArrow} onClick={() => setWorkTime(workTime + 60)}/>
                    </div>
                    <h3>Break Time</h3>
                    <div className="time">
                        <img src={downArrow} onClick={() => decrementTime("break")}/>
                        {Math.floor(breakTime/60)}:{String(breakTime%60).padStart(2, '0')}
                        <img src={upArrow} onClick={() => setBreakTime(breakTime + 60)}/>
                    </div>
                </div>                    
            )
            }

            <button className="timer-button" onClick={isRunning ? handleStopTimer : handleStartTimer}>{isRunning ? "Stop" : "Start"}</button>
        </div>

    )
}