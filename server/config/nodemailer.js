import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host:'smtp-relay.brevo.com',
    port: 587,
    auth:{
        user:process.env.SMTP_USER,
        pass:process.env.SMTP_PASS,
    }
});

console.log('Nodemailer config - User:', process.env.SMTP_USER);
console.log('Nodemailer config - Pass:', process.env.SMTP_PASS ? 'Set' : 'Not set');
console.log('Sender Email:', process.env.SENDER_EMAIL);

export { transporter as default };