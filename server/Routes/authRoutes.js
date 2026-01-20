import express from 'express'
import { login, logout, register } from '../controllers/authController.js';
import transporter from '../config/nodemailer.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', logout);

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
