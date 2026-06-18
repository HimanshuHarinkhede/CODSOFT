import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    let transporter;

    // Check if real SMTP configurations are provided in env
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: parseInt(process.env.EMAIL_PORT) === 465,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else {
      // Fallback: log to console & use a mock test account (Ethereal Email)
      console.log('--- EMAIL NOTIFICATION LOG (Development Mock) ---');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body: ${text}`);
      console.log('--------------------------------------------------');

      // We'll create a test account on the fly for demonstration/testing if possible
      try {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      } catch (err) {
        // If Ethereal fails, just exit early since we printed to console
        return { success: true, message: 'Logged to console' };
      }
    }

    const mailOptions = {
      from: `"TalentBridge Notifications" <${process.env.EMAIL_USER || 'noreply@talentbridge.com'}>`,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    // If using Ethereal, log URL where the email can be previewed
    if (!process.env.EMAIL_HOST) {
      console.log(`Mock Email Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending error:', error.message);
    return { success: false, error: error.message };
  }
};

export default sendEmail;
