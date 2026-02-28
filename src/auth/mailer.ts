// Import libraries
import path from 'node:path';
import nodemailer from 'nodemailer';
import ejs from 'ejs';

// Type Definitions
import { type SendMailOptions } from 'nodemailer';

// Send email using nodemailer
const testAcc = await nodemailer.createTestAccount();
const transporter = nodemailer.createTransport({
    host: testAcc.smtp.host,
    port: testAcc.smtp.port,
    secure: testAcc.smtp.secure,
    auth: {
        user: testAcc.user,
        pass: testAcc.pass,
    }
});

// Define Template File Path
const emailTemplate = path.join(process.cwd(), 'src/templates/verifyEmail.ejs');

async function sendVerificationMail(verificationLink: string, toAddress: string) {
    const html = await ejs.renderFile(path.join(process.cwd(), 'src/auth/templates/verifyEmail.ejs'), { link: verificationLink });

    const mailOptions: SendMailOptions = {
        from: `"Test User" <test@ethereal.email>`,
        to: toAddress,
        subject: 'Verify to get started!',
        html: html,
        text: `Verify your email address using this link: ${verificationLink}`,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
}

export default sendVerificationMail;