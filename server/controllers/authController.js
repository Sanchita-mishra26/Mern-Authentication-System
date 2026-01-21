import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.json({
                success: false,
                message: 'All fields are required'
            });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.json({
                success: false,
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name,
            email,
            password: hashedPassword
        });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        //sending welcome mail
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Welcome to Our Service',
            text: `Hello ${name},\n\nThank you for registering at our service!\n\nBest regards,\nTeam`
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailError) {
            console.log('Email sending error:', mailError);
        }

        return res.json({
            success: true,
            message: 'User registered successfully'
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
};


export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({
            success: true,
            message: 'Login successful'
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        })
    }
}

export const logout = async (req,res) => {
    try{
          res.clearCookie('token', {
            httpOnly:true,
            secure:process.env.NODE_ENV === 'production',
            sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'strict', 
          })

        return res.json({
            sucess:true,
            message:"logged out successfully"

        })
        
    } catch(error){
        return res.json({
            sucess:false,
            message:error.message
        });
    }
}

//send verify otp

export const sentVerifyOtp = async (req, res) => {
    try {
        const { userId } = req.body;
        const user = await userModel.findById(userId);

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // FIX: Matches Schema 'isVerified'
        if (user.isVerified) {
            return res.json({ success: true, message: "Account already verified" });
        }

        const otp = String(Math.floor(10000 + Math.random() * 90000));
        const otpExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes

        // FIX: Matches Schema 'verifyOtp' and 'verifyOtpExpiry'
        user.verifyOtp = otp;
        user.verifyOtpExpiry = otpExpiry;
        
        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Verify your account',
            text: `Your OTP is ${otp}. It will expire in 15 minutes.`
        };

        await transporter.sendMail(mailOptions);

        return res.json({
            success: true,
            message: "OTP sent to your email address"
        });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
export const verifyEmail = async (req, res) => {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
        return res.json({ success: false, message: "Missing details" });
    }

    try {
        const user = await userModel.findById(userId);

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // FIX: Check the correct schema fields
        if (!user.verifyOtp || user.verifyOtp !== otp) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        if (user.verifyOtpExpiry < Date.now()) {
            return res.json({ success: false, message: "OTP expired" });
        }

        // FIX: Update the correct schema fields
        user.isVerified = true;  // Matches Schema 'isVerified'
        user.verifyOtp = '';     // Matches Schema 'verifyOtp'
        user.verifyOtpExpiry = 0;

        await user.save();

        return res.json({
            success: true,
            message: "Account verified successfully"
        });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
//check if user is authenticated
export const isAuthenticated = async(req,res) =>{
    try{
        return res.json({
            success:true, message:"user is authenticated"
        })

    }catch(error){
        res.json({
            success:false,
            message:error.message
        });
    }
}
//password reset functionality can be added similarly
export const sendResetOtp = async(req,res) => {
    const {email} = req.body;
    if(!email){
        return res.json({
            success:false,
            message:"Email is required"
        });
    }
    try{
        const user = await userModel.findOne({ email}); 
        if(!user){
            return res.json({
                sucess:false,
                message:"User not found"
            });
        }
        const otp = String(Math.floor(10000 + Math.random() * 90000));
        const otpExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes

        // FIX: Matches Schema 'resetOtp' and 'resetOtpExpiry'
        user.resetOtp = otp;
        user.resetOtpExpiry = otpExpiry;
        
        await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'password reset Otp',
            text: `Your reset OTP is ${otp}. It will expire in 15 minutes.`
        };

        await transporter.sendMail(mailOptions);
        return res.json({
            success:true,
            message:"Reset OTP sent to your email"
        })

    }catch(error){
        return res.json({
            success:false,
            message:error.message   
        })

}}

//reset user password

export const resetPassword = async(req,res) => {
    const { email, otp, newPassword} = req.body;
    if(!email || !otp || !newPassword){
        return res.json({
            success:false,
            message:"All fields are required"
        });
    }   
    try{
        const user = await userModel.findOne({ email});
        if(!user){
            return res.json({
                success:false,
                message:"User not found"
            })
        }

        if(!user.resetOtp || user.resetOtp !== otp){    
            return res.json({
                success:false,
                message:"Invalid OTP"
            });
        }
        if(user.resetOtpExpiry < Date.now()){
            return res.json({
                success:false,
                message:"OTP expired"
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword,10);
        user.password = hashedPassword;
        user.resetOtp = ''; 
        user.resetOtpExpiry = 0;

        await user.save();
        return res.json({
            success:true,
            message:"Password reset successfully"
        }); 

    }catch(error){
        return res.json({
            success:false,
            message:error.message
        });
    }
}
