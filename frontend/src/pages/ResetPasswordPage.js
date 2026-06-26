import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import "./AuthPages.css";

const ResetPasswordPage = () => {

    const navigate = useNavigate();
    const location = useLocation();
     const { resetPassword } = useAuth();
    const email = location.state?.email;
    const otp = location.state?.otp;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const submitHandler = async (e)=>{

        e.preventDefault();

        if(password!==confirmPassword){

            toast.error("Passwords do not match");

            return;

        }

        try{

            setLoading(true);

            await resetPassword(email, otp, password);

            toast.success("Password Updated");

            navigate("/login");

        }

        catch(error){

            toast.error(
                error.response?.data?.message ||
                "Unable to reset password"
            );

        }

        finally{

            setLoading(false);

        }

    };

    return(

        <div className="auth-page">

            <div className="auth-card">

                <h2>Reset Password</h2>

                <form onSubmit={submitHandler}>

                    <div className="form-group">

                        <label>New Password</label>

                        <input
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e)=>setPassword(e.target.value)}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>Confirm Password</label>

                        <input
                            type="password"
                            className="form-input"
                            value={confirmPassword}
                            onChange={(e)=>setConfirmPassword(e.target.value)}
                            required
                        />

                    </div>

                    <button
                        className="btn btn-primary"
                        style={{width:"100%"}}
                    >

                        {
                            loading
                            ?
                            "Updating..."
                            :
                            "Update Password"
                        }

                    </button>

                </form>

            </div>

        </div>

    );

};

export default ResetPasswordPage;