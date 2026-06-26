import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import "./AuthPages.css";

const VerifyOtpPage = () => {

    const navigate = useNavigate();
    const location = useLocation();
    const { verifyOTP } = useAuth();
    const email = location.state?.email;

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);

    const verifyHandler = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

         await verifyOTP(email, otp);

            toast.success("OTP Verified");

            navigate("/reset-password", {
                state: {
                    email,
                    otp
                }
            });

        }

        catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Invalid OTP"
            );

        }

        finally {

            setLoading(false);

        }

    };

    return (

        <div className="auth-page">

            <div className="auth-card">

                <h2>Verify OTP</h2>

                <form onSubmit={verifyHandler}>

                    <div className="form-group">

                        <label>Enter OTP</label>

                        <input
                            className="form-input"
                            value={otp}
                            onChange={(e)=>setOtp(e.target.value)}
                            maxLength={6}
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
                            "Verifying..."
                            :
                            "Verify OTP"
                        }

                    </button>

                </form>

            </div>

        </div>

    );

};

export default VerifyOtpPage;