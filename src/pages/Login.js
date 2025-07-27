import React, { useEffect, useState }  from "react";

import cityIMG from '../images/city.png';
import './Login.css';


function Login({ setLoggedIn, supabase, fetchEvents, setUser }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    // const { loginWithRedirect } = useAuth0();

    async function signUpNewUser() {
        const { data, error } = await supabase.auth.signUp({
            email: 'valid.email@supabase.io',
            password: 'example-password',
            options: {
            emailRedirectTo: 'https://example.com/welcome',
            },
        });
    }


    async function signInWithGoogle() {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
        });

        if(error){
            console.error("Google sign-in failed:", error.message);
            return;
        }
        //if ( !error ) {
        //    console.log("Login successful");
        //    setLoggedIn(true);
        //}


    }

    const handleLogin = async () => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });
        if (error) {
            console.error("Login failed:", error.message);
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

            
            <div id='login-box' className="login-box" >
                <form onKeyDown={handleKeyDown}>
                    <div className="log-in-with-email">Log in with Email</div>
                    <div className="group-1">
                        <input className="rectangle-17" onChange={(e) => setEmail(e.target.value)} placeholder="Email or Username"></input>
                        
                    </div>
                    <div className="group-2">
                        <input className="rectangle-17" onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password"></input>
                    </div>
                    
                </form>
                <div className="forgot-password">Forgot Password</div>
                <div className="create-account">Create Account</div>
                
                
                
                <button className="login-button" onClick={handleLogin}>
                    <div className="log-in">Log in</div>
                </button>
                <button className="login-button login-with-google-button" onClick={signInWithGoogle}>

                    <div className="log-in" >Log in with Google</div>
                </button>
                
            </div>
            
            <div className="log-in-to-enfocalendar">Log in to Enfocalendar</div>
            <img className="line-2" src="line-20.svg" />
        </div>

    );

    

}

export default Login;