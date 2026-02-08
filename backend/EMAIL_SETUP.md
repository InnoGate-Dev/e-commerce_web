# Email Setup Guide for Password Reset

## Current Status
✅ Migration applied - `password_reset_tokens` table created  
✅ `.env` file created with email configuration template  
⚠️ **Email credentials need to be configured**

## Quick Setup (Gmail SMTP)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/security
2. Under "Signing in to Google", select **2-Step Verification**
3. Follow the steps to enable it if not already enabled

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select app: **Mail**
3. Select device: **Other (Custom name)** - enter "E-commerce Backend"
4. Click **Generate**
5. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

### Step 3: Update .env File
Open `/run/media/umayangaathapaththu/Personal_Project/ecommce-project/e-commerce_web/backend/.env` and update:

```env
SMTP_USERNAME=your-actual-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
SMTP_FROM_EMAIL=your-actual-email@gmail.com
```

**Example:**
```env
SMTP_USERNAME=imanthaumayanga512@gmail.com
SMTP_PASSWORD=abcdefghijklmnop
SMTP_FROM_EMAIL=imanthaumayanga512@gmail.com
```

### Step 4: Restart Your Backend Server
The backend will automatically pick up the new environment variables.

## Alternative: Development Mode (Console Logging)

If you don't want to set up email immediately, the current setup will **log the password reset link to the console** when SMTP is not configured. You can:

1. Check the backend logs after requesting password reset
2. Look for output like:
   ```
   === EMAIL (SMTP Not Configured) ===
   To: user@example.com
   Subject: Reset Your Password
   Body:
   Hi User,
   Reset link: http://localhost:8082/reset-password/xxxxx-xxxx-xxxx
   ===================================
   ```
3. Copy the reset link from the logs and use it directly

## Testing Email Functionality

After configuring SMTP credentials:

1. Restart your backend server
2. Go to the frontend forgot password page
3. Enter your email address
4. Submit the form
5. Check your email inbox (and spam folder)

## Troubleshooting

### Error: "Invalid credentials"
- Double-check your app password (no spaces)
- Ensure 2FA is enabled on your Google account
- Make sure you're using an app password, not your regular Gmail password

### Error: "Connection refused" 
- Check that SMTP_HOST is `smtp.gmail.com`
- Check that SMTP_PORT is `587`

### Email not received
- Check spam/junk folder
- Verify the email address is correct
- Check backend logs for error messages
- Ensure SMTP_FROM_EMAIL matches SMTP_USERNAME

### Still logging to console instead of sending
- Verify .env file exists in `/run/media/umayangaathapaththu/Personal_Project/ecommce-project/e-commerce_web/backend/`
- Check that SMTP_USERNAME and SMTP_PASSWORD are not empty
- Restart the backend server after updating .env

## Other SMTP Providers

### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=your-sendgrid-api-key
```

### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USERNAME=postmaster@your-domain.mailgun.org
SMTP_PASSWORD=your-mailgun-password
```

### AWS SES
```env
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_USERNAME=your-aws-smtp-username
SMTP_PASSWORD=your-aws-smtp-password
```

## Security Notes

⚠️ **Never commit your `.env` file to version control!**

The `.env` file is already in `.gitignore`. If it's not:
```bash
echo ".env" >> .gitignore
```

✅ Use different credentials for production
✅ Consider using environment variables in production (not .env files)
✅ Rotate your app passwords regularly
