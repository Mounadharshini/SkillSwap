import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import "./AuthPages.css";

const ForgotPasswordPage = () => {

    const navigate = useNavigate();
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState("");

    const [loading, setLoading] = useState(false);

    const submitHandler = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);
            await forgotPassword(email);
           

            toast.success("OTP sent successfully");

            navigate("/verify-otp", {
                state: {
                    email
                }
            });

        }

        catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <div className="auth-page">

            <div className="auth-card">

                <h2>Forgot Password</h2>

                <p>
                    Enter your registered email
                </p>

                <form onSubmit={submitHandler}>

                    <div className="form-group">

                        <label>Email</label>

                        <input
                            className="form-input"
                            type="email"
                            value={email}
                            onChange={(e)=>setEmail(e.target.value)}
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
                            "Sending OTP..."
                            :
                            "Send OTP"
                        }
                    </button>

                </form>

            </div>

        </div>

    );

};

export default ForgotPasswordPage;