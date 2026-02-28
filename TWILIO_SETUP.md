# Twilio OTP Setup Guide

## Step 1: Create a Twilio Account

1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free account
3. Verify your email address

## Step 2: Get Your Twilio Credentials

1. After logging in, go to the [Twilio Console](https://console.twilio.com/)
2. You'll see your **Account SID** and **Auth Token** on the dashboard
3. Click on "Show" next to Auth Token to reveal it

## Step 3: Get a Twilio Phone Number

1. In the Twilio Console, go to **Phone Numbers** > **Manage** > **Buy a number**
2. Or for trial accounts, you'll automatically get a trial number
3. Select a phone number with SMS capabilities
4. Note down this phone number (format: +1234567890)

## Step 4: Configure Your .env File

Open the `.env` file in your project root and update it with your Twilio credentials:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890

# Server Configuration
PORT=5000
NODE_ENV=development

# OTP Configuration
OTP_EXPIRY_MINUTES=5
```

Replace:
- `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` with your actual Account SID
- `your_auth_token_here` with your actual Auth Token
- `+1234567890` with your Twilio phone number

## Step 5: Verify Phone Numbers (Trial Account Only)

If you're using a **trial account**, you need to verify phone numbers before sending SMS:

1. Go to **Phone Numbers** > **Manage** > **Verified Caller IDs**
2. Click **Add a new number**
3. Enter the phone number you want to test with (including country code)
4. Twilio will send a verification code
5. Enter the code to verify

## Step 6: Restart Your Server

After updating the `.env` file, restart your backend server:

```bash
node server.js
```

You should see: `✅ Twilio OTP service: ENABLED`

## Step 7: Test the OTP Flow

### Send OTP
```bash
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}'
```

### Verify OTP
```bash
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210", "otp": "123456"}'
```

## Phone Number Format

Always use international format:
- **India**: +91 followed by 10 digits (e.g., +919876543210)
- **USA**: +1 followed by 10 digits (e.g., +12025551234)
- **UK**: +44 followed by 10 digits (e.g., +447911123456)

## Troubleshooting

### Issue: "Twilio OTP service: DISABLED"
- Make sure you've added your credentials to the `.env` file
- Check that the `.env` file is in the project root directory
- Restart the server after updating `.env`

### Issue: "Phone number is not verified"
- For trial accounts, verify the recipient phone number in Twilio Console
- Or upgrade to a paid account to send to any number

### Issue: "Invalid phone format"
- Make sure to include the country code with `+` prefix
- Remove any spaces, dashes, or parentheses
- Example: `+919876543210` (not `9876543210` or `+91 98765 43210`)

### Issue: Messages not being delivered
- Check your Twilio account balance
- Verify the recipient number is correct
- Check Twilio logs in the Console under **Monitor** > **Logs** > **Messages**

## Mock Mode (No Twilio Account)

If you don't configure Twilio credentials, the server will run in **mock mode**:
- OTP will be logged to the server console
- The API response will include the OTP (for development only)
- No SMS will actually be sent

This is useful for development and testing without using Twilio credits.

## Cost Information

- **Trial Account**: Free $15.50 credit (US accounts)
- **SMS Cost**: Varies by country (~$0.0075 per SMS in USA, ~$0.0065 in India)
- **Phone Number**: ~$1-2 per month

## Security Best Practices

1. **Never commit `.env` file to Git** - Add it to `.gitignore`
2. **Rotate credentials** regularly
3. **Use environment variables** in production
4. **Implement rate limiting** to prevent OTP spam
5. **Set reasonable OTP expiry** (default: 5 minutes)
6. **Log OTP attempts** for security monitoring

## Production Deployment

For production, use environment variables instead of `.env` file:

### Heroku
```bash
heroku config:set TWILIO_ACCOUNT_SID=ACxxxxx
heroku config:set TWILIO_AUTH_TOKEN=xxxxx
heroku config:set TWILIO_PHONE_NUMBER=+1234567890
```

### Vercel/Netlify
Add environment variables in the dashboard under Settings > Environment Variables

### AWS/Azure
Use their respective secrets management services

## Additional Resources

- [Twilio SMS Documentation](https://www.twilio.com/docs/sms)
- [Twilio Node.js SDK](https://www.twilio.com/docs/libraries/node)
- [Verify API](https://www.twilio.com/docs/verify/api) - For production-grade OTP
