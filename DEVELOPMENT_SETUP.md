# Development Setup Guide

## Firebase Configuration for Local Development

### 1. ✅ Firebase Project Setup (Completed)
- Project ID: `wedding-planning-335c6`
- Firestore indexes deployed
- Security rules deployed

### 2. 🔧 Firebase Authentication Setup

To fix the CORS authentication errors, you need to configure Firebase Auth for localhost:

1. **Go to Firebase Console**: https://console.firebase.google.com/project/wedding-planning-335c6/authentication/settings

2. **Add Authorized Domains**:
   - Navigate to Authentication → Settings → Authorized domains
   - Add the following domains if not already present:
     - `localhost` 
     - `127.0.0.1`
     - Your production domain (when ready)

3. **Enable Google Sign-In**:
   - Go to Authentication → Sign-in method
   - Enable Google provider if not already enabled
   - Make sure the Web SDK configuration is set up

### 3. 🚀 Running the App Locally

```bash
# Install dependencies (if not done)
npm install

# Start development server
npm start

# If port 3000 is busy, answer 'Y' to use a different port
```

### 4. 🔍 Troubleshooting

#### CORS Authentication Errors
- The app now uses redirect authentication for localhost instead of popups
- Make sure localhost is in Firebase authorized domains
- Clear browser cache if issues persist

#### Database Index Errors
- ✅ Fixed: Indexes have been deployed to Firebase
- If you see new index errors, run: `firebase deploy --only firestore:indexes`

#### Security Rules
- ✅ Fixed: Security rules deployed
- Users can only access their own data
- Authentication required for all operations

### 5. 📱 Testing the App

1. **Start the app**: `npm start`
2. **Open browser**: Navigate to `http://localhost:3000` (or the assigned port)
3. **Login**: Click "התחברות עם Google" - this will redirect to Google sign-in
4. **Test features**:
   - Dashboard should load with empty state
   - Navigation should work
   - All Hebrew text should display correctly (RTL)

### 6. 🚀 Production Deployment

When ready to deploy to production:

```bash
# Build the app
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### 7. 📋 Next Development Steps

The following features are ready for implementation:
- ✅ Dashboard (completed with charts and analytics)
- ⏳ Budget & Expenses management
- ⏳ Guest List & Gifts tracking  
- ⏳ Tasks/Checklist functionality
- ⏳ Notifications system

### 8. 🔧 Development Tools

- **Firebase Console**: https://console.firebase.google.com/project/wedding-planning-335c6
- **Authentication**: https://console.firebase.google.com/project/wedding-planning-335c6/authentication
- **Firestore**: https://console.firebase.google.com/project/wedding-planning-335c6/firestore
- **Hosting**: https://console.firebase.google.com/project/wedding-planning-335c6/hosting

### 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify Firebase configuration in the console
3. Ensure all Firebase services are enabled
4. Check that localhost is in authorized domains
