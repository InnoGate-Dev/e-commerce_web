# Debug Guide: "My Shops" Not Displaying

## Quick Steps to Enable "My Shops" Menu

### Step 1: Check if Seller Mode is Enabled
1. Open your browser's **Developer Console** (F12)
2. Go to the **Application** tab → **Local Storage** → `http://localhost:8080`
3. Look for the key `e-commerce-seller-mode`
4. If it's `false` or doesn't exist, that's why "My Shops" isn't showing

### Step 2: Enable Seller Mode
In the Customer Dashboard:
1. Go to **"My Profile"** section (bottom of sidebar)
2. Find the **"Seller Mode"** card (should be in the top row)
3. Toggle the **Switch** to enable seller mode
4. Click **"Enable"** in the confirmation dialog
5. You should see a success toast: "Seller mode enabled! Seller tools now visible in the navigation."

### Step 3: Verify Seller Tools Appear
After enabling:
1. Check the sidebar - you should now see a section titled **"SELLER TOOLS"**
2. Under "SELLER TOOLS", you should see:
   - Seller Overview
   - **My Shops** ← This is what you need
   - Quotation Requests
   - Requirements
   - Products
   - Shop Orders
   - Analytics
   - Inventory

### Step 4: Access "My Shops"
1. Click on **"My Shops"** in the sidebar
2. You should see the "My Shops" page where you can:
   - View all your shops
   - Create a new shop (button in top right)
   - Edit existing shops (pencil icon)
   - Delete shops (trash icon)
   - View shop products (Products button)

## Troubleshooting

### Issue: Seller Mode Toggle Not Working
**Check Console for Errors:**
```javascript
// Open browser console (F12) and check for:
// - 401 Unauthorized errors
// - Network errors
// - Profile update failures
```

**Verify Authentication:**
```javascript
// In browser console, run:
localStorage.getItem('authToken')
// Should return a JWT token string
// If null, you need to log in again
```

### Issue: Seller Mode Enabled but "My Shops" Still Not Showing
**Force Refresh:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Or hard refresh (Ctrl+Shift+R)
3. Or check localStorage:
```javascript
// In console:
localStorage.getItem('e-commerce-seller-mode')
// Should return "true"
```

**Manual Fix (if needed):**
```javascript
// In browser console:
localStorage.setItem('e-commerce-seller-mode', 'true')
// Then refresh the page
```

### Issue: Backend Not Saving `is_seller` Status
**Check Backend Response:**
1. Open Network tab in DevTools
2. Toggle seller mode
3. Look for PUT request to `/api/users/{userId}`
4. Check response - should include updated user data with `is_seller: true`

**Verify Database:**
```sql
-- In your database:
SELECT id, name, email, is_seller FROM users WHERE email = 'your-email@example.com';
-- is_seller should be true
```

## Quick Test

Run this in your browser console to check everything:

```javascript
// Check if you're logged in
console.log('Auth Token:', !!localStorage.getItem('authToken'));

// Check seller mode status
console.log('Seller Mode (localStorage):', localStorage.getItem('e-commerce-seller-mode'));

// Check user session
const session = localStorage.getItem('userSession');
if (session) {
  const userData = JSON.parse(session);
  console.log('User:', userData.user.name);
  console.log('User ID:', userData.user.id);
  console.log('Is Seller:', userData.user.is_seller);
}
```

## Expected Flow

1. ✅ User logs in → Auth token stored
2. ✅ User navigates to "My Profile"
3. ✅ User toggles "Seller Mode" switch
4. ✅ Confirmation dialog appears
5. ✅ User clicks "Enable"
6. ✅ Backend updates `is_seller = true` in database
7. ✅ Frontend stores `e-commerce-seller-mode = true` in localStorage
8. ✅ Sidebar re-renders, showing "SELLER TOOLS" section
9. ✅ "My Shops" menu item appears under "SELLER TOOLS"
10. ✅ User clicks "My Shops" → ShopList component loads

## Still Not Working?

If you've tried all the above and "My Shops" still isn't showing, please provide:
1. Screenshot of your browser's localStorage (Application tab)
2. Screenshot of your sidebar (is "SELLER TOOLS" section visible?)
3. Any console errors
4. Network tab showing the profile update request/response
