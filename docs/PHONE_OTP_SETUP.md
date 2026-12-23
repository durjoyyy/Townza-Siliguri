# Phone OTP setup

Phone OTP uses Supabase Auth; Townza neither generates nor stores verification codes. No SMS delivery has been verified.

1. Enable the phone provider and phone confirmations in Supabase Auth. Configure an eligible SMS provider such as Twilio, Twilio Verify, Vonage or MessageBird in the Supabase dashboard; keep credentials there, not in this app.
2. Configure an approved sender, message template and provider account for the destinations you intend to support.
3. Enable hCaptcha in Supabase Auth and configure its secret there. Set only the public `NEXT_PUBLIC_HCAPTCHA_SITE_KEY` in the app. Mobile sign-in is disabled in the UI when this key is missing. Enforce CAPTCHA and conservative SMS and verification rate limits on Supabase: the UI's 60-second countdown is not a security boundary and can be bypassed.
4. Configure OTP expiry and resend intervals in Supabase. Verify them against the provider and your cost and security requirements.
5. For development, configure Supabase's supported test phone numbers and fixed codes. Never use a simulated success path. Test request, verification, incorrect/expired codes, rate limiting, CAPTCHA, resend and delivery failure.
6. For production in India, verify current TRAI DLT entity registration, sender ID, approved template, content and routing requirements directly with your provider. Trial accounts may restrict destination numbers. Use only a consenting test number and check the provider's logs when delivery fails.
7. Test a valid Indian 10-digit mobile number and ensure it is sent in E.164 format. Check Supabase Auth logs, CAPTCHA configuration, sender registration, provider balance and destination restrictions when delivery fails. Do not log OTPs or provider credentials.

The phone-number linking flow is not implemented. In particular, do not add it by calling `updateUser({ phone })` unless Supabase phone confirmations are enabled and the resulting change is verified. Supabase documents that disabling confirmations can update the number immediately.

References: [Supabase phone login](https://supabase.com/docs/guides/auth/phone-login), [phone change](https://supabase.com/docs/guides/auth/phone-login/update-phone-number), [rate limits](https://supabase.com/docs/guides/auth/rate-limits), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha), and [test numbers](https://supabase.com/docs/guides/auth/testing-auth-flows#test-phone-sign-in-with-test-numbers).
