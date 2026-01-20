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

export const sentVerifyOtp = async  (req, res) => { 
    try{
        const{userId} = req.body;
        const user = await userModel.findById(userId);

        if(user.isAccountVerified){
            return res.json({success:true, message:"Account already verified"})
        }

       const otp = Math.floor(10000 + Math.random() * 90000);
       const otpExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes

       user.otp = otp;
       user.otpExpiry = otpExpiry;
       await user.save();

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Verify your account',
            text: `Your OTP is ${otp}. It will expire in 15 minutes.`
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailError) {
            console.log('Email sending error:', mailError);
        }

        return res.json({
            success: true,
            message: 'OTP sent successfully'
        });

    }catch(error){
        res.json({ 
            success:false, message:error.message
        })
    }
}