import express from 'express'
import { isAuthenticated, login, logout, register,sentVerifyOtp, verifyEmail , sendResetOtp, resetPassword} from '../controllers/authController.js';
import transporter from '../config/nodemailer.js';
import userAuth from '../middleware/userAuth.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.post('/sent-verify-otp', userAuth, sentVerifyOtp);
authRouter.post('/verify-email', userAuth, verifyEmail);
authRouter.post('/is-auth', userAuth, isAuthenticated); //middle things is middleware
authRouter.post('/send-reset-otp', userAuth, sendResetOtp);
authRouter.post('/reset-password', userAuth, resetPassword);




// Test email endpoint
authRouter.get('/test-email/:email', async (req, res) => {
    try {
        const testMail = {
            from: process.env.SENDER_EMAIL,
            to: req.params.email,
            subject: 'Test Email from MERN Auth',
            text: 'This is a test email to verify your nodemailer setup is working.'
        };
        
        const info = await transporter.sendMail(testMail);
        console.log('Email sent:', info.response);
        
        res.json({ 
            success: true, 
            message: 'Test email sent',
            info: info.response 
        });
    } catch (error) {
        console.log('Test email error:', error);
        res.json({ 
            success: false, 
            message: error.message 
        });
    }
});

export default authRouter;
