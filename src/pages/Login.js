import React, { useEffect, useState }  from "react";
import useScreenSize from "../handleResize";

import cityIMG from '../images/city.png';
import './Login.css';


function Login({ setLoggedIn, supabase, fetchEvents, setUser }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [creatingAccount, setCreatingAccount] = useState(false);
    const screenSize = useScreenSize();
    // const { loginWithRedirect } = useAuth0();

    async function signUpNewUser() {
        const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                emailRedirectTo: 'https://example.com/welcome',
            },
        });
        

        if(error){
            alert("Error creating account: \n" + error);
            return;
        }
        await handleLogin();
    }


    async function signInWithGoogle() {
        alert('Currently Unavailable. Try using your Email instead. \nSorry for the inconvenience.')
        /*
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
        });

        if(error){
            console.error("Google sign-in failed:", error.message);
            return;
        }
            */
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

            {!creatingAccount ? 
                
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
                    <div className="forgot-password" onClick={() => alert("Not Available. Create a new account.")}>Forgot Password</div>
                    <div className="create-account" onClick={() => setCreatingAccount(true)}>Create Account</div>
                    
                    
                    
                    <button className="login-button" onClick={handleLogin}>
                        <div className="log-in">Log in</div>
                    </button>
                    <button className="login-button login-with-google-button" onClick={signInWithGoogle}>

                        <div className="log-in" >Log in with Google</div>
                    </button>
                    
                </div>
            : 
                <div id='login-box' className="login-box" >
                    <form onKeyDown={handleKeyDown}>
                        <div className="log-in-with-email">Create Account with Email</div>
                        <div className="group-1">
                            <input className="rectangle-17" onChange={(e) => setEmail(e.target.value)} placeholder="Email"></input>
                            
                        </div>
                        <div className="group-2">
                            <input className="rectangle-17" onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password"></input>
                        </div>
                        
                        
                    </form>

                    <div className="create-account" onClick={() => setCreatingAccount(false)}>Log In with Existing Account</div>
                    
                    
                    
                    <button className="login-button" onClick={signUpNewUser}>
                        <div className="log-in">Create Account</div>
                    </button>
                    <button className="login-button login-with-google-button" onClick={signInWithGoogle}>

                        <div className="log-in" >Create Account with Google</div>
                    </button>
                    
                </div>
            
            
            }
                <div className="log-in-to-enfocalendar">{screenSize.width >= 1070 ? "Sign In with Enfocalendar" : ""}</div>
                <img className="line-2" src="line-20.svg" />
                


        </div>

    );

    

}

export default Login;