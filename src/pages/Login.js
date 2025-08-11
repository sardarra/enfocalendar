import React, { useEffect, useState }  from "react";
import useScreenSize from "../handleResize";

import cityIMG from '../images/city.png';
import cartoon from '../images/cartoon.png';
// import './Login.css';
import './LoginVer2.css';

import logo from '../images/Logo.png';



function Login({ setLoggedIn, supabase, fetchEvents, setUser, devMode }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [creatingAccount, setCreatingAccount] = useState(false);
    const screenSize = useScreenSize();
    // const { loginWithRedirect } = useAuth0();

    const siteURL= devMode ? 'http://localhost:3000' : 'https://enfocalendar.vercel.app';

    async function signUpNewUser() {
        const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                emailRedirectTo: siteURL,
            },
        });
        

        if(error){
            alert("Error creating account: \n" + error);
            return;
        }
        await handleLogin();
    }


    async function signInWithGoogle() {


        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: siteURL // or your production URL
            }
        });

        if(error){
            console.error("Google sign-in failed:", error.message);
            return;
        }
            
        if ( !error ) {
            console.log("Login successful");
            setLoggedIn(true);
        


        }
    }

    const handleLogin = async () => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });
        if (error) {
            alert("Couldn't sign you in. Double-check your email and password.");
            return;
        }

        // Get the user object after login
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData.user) {
            console.error("User not fully logged in:", userError?.message);
            return;
        }
        setLoggedIn(true);
        // Pass user up to App.js
        if (typeof setUser === "function") setUser(userData.user);
        if (typeof fetchEvents === "function") await fetchEvents();


    };

    // Add keybind that calls handleLogin when Enter is pressed
    const handleKeyDown = (event) => {

        if (event.key === 'Enter') {
            console.log("Enter key pressed");
            event.preventDefault();
            handleLogin();

        }
    };





    return (
        <div className="login">
            <div className="login-greater-box">
            {screenSize.width >=1219 ?
               ''
            :
                <div className='mobile-view-log-in-to-enfocalendar'>
                    Log in to Enfocalendar
                </div>
            }
            
            {!creatingAccount ? 
                
                <div id='login-box' className="login-box" >
                    <form onKeyDown={handleKeyDown}>
                        <div className="log-in-with-email">Log in with Email</div>

                            <input className="text-box" onChange={(e) => setEmail(e.target.value)} placeholder="Email or Username"></input>
                            


                            <input className="text-box" onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password"></input>

                        
                    </form>
                    <div className="forgot-password" onClick={() => alert("Not Available. Create a new account.")}>Forgot Password</div>
                    <div className="create-account" onClick={() => setCreatingAccount(true)}>Create Account</div>
                    
                    
                    
                    <button className="login-button" onClick={handleLogin}>
                        <div className="log-in">Log in</div>
                    </button>
                    <hr />
                    <button className="login-button login-with-google-button" onClick={signInWithGoogle}>

                        <div className="log-in" >Log in with Google</div>
                    </button>
                    
                </div>
            : 
                <div id='login-box' className="login-box" >
                    <form onKeyDown={handleKeyDown}>
                        <div className="log-in-with-email">Create Account with Email</div>

                            <input className="text-box" onChange={(e) => setEmail(e.target.value)} placeholder="Email"></input>
                            


                            <input className="text-box" onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password"></input>

                        
                        
                    </form>

                    <div className="create-account" onClick={() => setCreatingAccount(false)}>Log In with Existing Account</div>
                    
                    
                    
                    <button className="login-button" onClick={signUpNewUser}>
                        <div className="log-in">Create Account</div>
                    </button>
                    <hr />
                    <button className="login-button login-with-google-button" onClick={signInWithGoogle}>

                        <div className="log-in" >Create Account with Google</div>
                    </button>
                    
                </div>
            
            
            }
            {screenSize.width >= 1219 ? 

                <div className='box-right'>
                    

                    <div className="log-in-to-enfocalendar">{screenSize.width >= 1070 ? "Log In to Enfocalendar" : ""}</div>
                    <img src={cartoon} ></img>
                    
                    
                </div>
            
            : 
                ''

            }
                

            </div>
        </div>

    );

    

}

export default Login;