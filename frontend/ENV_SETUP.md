# Environment Setup Guide

## Supabase Configuration

To enable parent and child login functionality, you need to configure your Supabase credentials.

### Step 1: Get Your Supabase Credentials

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Select your project
3. Navigate to **Settings** > **API**
4. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon/Public key** (starts with "eyJ...")

### Step 2: Create Environment File

1. Navigate to the `frontend` directory
2. Create a file named `.env.local`
3. Add the following content:

```env
VITE_SUPABASE_URL=<your_project_url>
VITE_SUPABASE_ANON_KEY=<your_anon_key>
```

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 3: Restart Development Server

1. Stop the development server if it's running (Ctrl+C)
2. Restart it:
   ```bash
   npm run dev
   ```

## Verification

After setting up the environment variables:

1. Open your browser's developer console (F12)
2. Navigate to the login page
3. Check for any of these messages:

### ✅ Success Indicators:
- No error messages about "Missing Supabase environment variables"
- You see console logs when attempting to login
- Login attempts show detailed step-by-step logging

### ❌ Error Indicators:
- Error: "Missing Supabase environment variables"
  - **Solution**: Ensure `.env.local` file exists with correct values
  
- Error: "Supabase client is not configured"
  - **Solution**: Restart the dev server after creating `.env.local`

- No console logs at all when clicking login
  - **Solution**: Check browser console for errors, ensure dev server is running

## Troubleshooting

### Issue: Changes not taking effect

**Solution:**
1. Delete the `frontend/.env.local` file
2. Recreate it with the correct values
3. Clear browser cache (Ctrl+Shift+Delete)
4. Hard refresh the page (Ctrl+Shift+R)
5. Restart the development server

### Issue: "Invalid API key" error

**Solution:**
- Verify you copied the **anon/public** key, not the service role key
- Check for extra spaces or line breaks in your `.env.local` file
- Ensure the key starts with "eyJ"

### Issue: Login still not working

**Solution:**
1. Open browser console (F12)
2. Look for detailed error messages in the console logs
3. Check that:
   - You have a parent account created in Supabase
   - The email is verified (if email confirmation is enabled)
   - The password is correct
   - Your Supabase project is active

## Security Notes

- ⚠️ **Never commit `.env.local` to version control**
- The `.env.local` file is already in `.gitignore`
- The anon key is safe to use in the browser (it's public)
- Never use the service role key in frontend code

## Additional Configuration (Optional)

If you're also setting up Stripe payments, you can add:

```env
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

See `STRIPE_SETUP.md` for more details on Stripe configuration.

