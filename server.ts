import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/send-email', async (req, res) => {
    try {
        const { to, subject, html, senderEmail, senderPass } = req.body;

        if (!to || !subject || !html) {
            return res.status(400).json({ success: false, error: 'Missing required fields' });
        }

        const user = senderEmail || process.env.EMAIL_USER;
        const pass = senderPass || process.env.EMAIL_PASS;

        if (!user || !pass) {
            return res.status(400).json({ success: false, error: 'Sender email credentials are not configured' });
        }

        const dynamicTransporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user,
                pass,
            },
        });

        const mailOptions = {
            from: user,
            to,
            subject,
            html, // You can also pass 'text' here if you don't want to use HTML
        };

        const info = await dynamicTransporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}: ${info.response}`);

        res.status(200).json({ success: true, messageId: info.messageId });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ success: false, error: 'Failed to send email' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Email API server running on port ${PORT}`);
});
