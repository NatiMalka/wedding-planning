# Firebase Data Cleanup Guide

## 🧹 How to Clean Firebase Data for Fresh Testing

### Step 1: Delete User Data from Firestore

1. **Open Firebase Console:**
   - Go to https://console.firebase.google.com/
   - Select your project: `wedding-planning-335c6`

2. **Navigate to Firestore Database:**
   - Click "Firestore Database" in the left sidebar
   - Click "Data" tab

3. **Delete Collections with Your Data:**
   
   **a) Delete Budget Items:**
   - Find the `budgetItems` collection
   - Look for documents with your `userId`
   - Delete each document (click document → Delete)
   
   **b) Delete Guests:**
   - Find the `guests` collection
   - Delete documents with your `userId`
   
   **c) Delete Tasks:**
   - Find the `tasks` collection
   - Delete documents with your `userId`
   
   **d) Delete User Profile:**
   - Find the `users` collection
   - Look for document with your user ID
   - Delete the entire document

### Step 2: Delete User from Authentication

1. **Navigate to Authentication:**
   - Click "Authentication" in Firebase Console
   - Click "Users" tab

2. **Find Your User:**
   - Look for your Google account email
   - Click the three dots (⋮) next to your user
   - Click "Delete user"
   - Confirm deletion

### Step 3: Clear Browser Data

1. **Clear Browser Storage:**
   - Open Developer Tools (F12)
   - Go to "Application" tab (Chrome) or "Storage" tab (Firefox)
   - Clear Local Storage
   - Clear Session Storage
   - Clear IndexedDB

2. **Or Simply:**
   - Use Incognito/Private browsing mode
   - Clear all browser data for localhost

### Step 4: Alternative - Quick User Deletion Script

If you want to keep some data but just reset onboarding, you can also:

1. Go to Firestore Console
2. Find `users` collection
3. Find your user document
4. Delete just the `onboardingCompleted` field
5. Or set it to `false`

### Step 5: Test Clean Login

1. **Logout from your app completely**
2. **Clear browser cache/use incognito**
3. **Login again** - should show onboarding
4. **Complete onboarding flow**
5. **Test that everything works**

## 🔍 Finding Your User ID

If you need to find your user ID:

1. **In App:** Check browser console, your UID will be logged
2. **In Firebase:** Authentication → Users → click on your email to see UID
3. **In Firestore:** Look for documents where `userId` field matches

## ⚠️ Important Notes

- **Backup First:** If you want to keep any data, export it first
- **Complete Deletion:** This will remove ALL your wedding planning data
- **Fresh Start:** After cleanup, you'll get the full onboarding experience
- **Production Warning:** Never do this in a production environment

## 🚀 After Cleanup

1. ✅ User authentication deleted
2. ✅ All user data removed from Firestore
3. ✅ Browser storage cleared
4. ✅ Ready for fresh onboarding experience

Your next login will be treated as a completely new user!
