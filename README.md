# 🤍 Wedding Planning Web App - תכנון חתונה

A comprehensive wedding planning web application for couples to manage their wedding budget, expenses, guest list, gifts, and tasks — all in one place.

## 🌟 Features

### 💰 Budget & Expenses Management
- **Budget Categories**: Venue, Catering, Music, Photographer, Dress/Suit, Decor, Invitations, Miscellaneous
- **Payment Tracking**: Mark expenses as Paid/Unpaid with payment dates
- **Receipt Attachments**: Upload receipts and photos for each expense
- **Real-time Summary**: Total spent, remaining budget, and breakdown per category
- **Advanced Filtering**: View expenses by category or supplier

### 👥 Guest List & Gifts
- **Guest Management**: Name, phone, number of invited people
- **Attendance Tracking**: Record actual attendees vs invited
- **Gift Estimation**: Predict expected gift amounts
- **Gift Recording**: Track actual gifts received
- **Comparison Analytics**: Expected vs actual gifts with detailed charts

### ✅ Tasks & Wedding Checklist
- **Task Management**: Add, edit, delete wedding tasks
- **Deadlines**: Set due dates and priorities
- **Status Tracking**: Mark as Pending/Done
- **Smart Reminders**: Highlight overdue tasks

### 📊 Dashboard & Analytics
- **Visual Charts**: Budget distribution, gift comparison, RSVP statistics
- **Progress Tracking**: Task completion, budget utilization
- **Recent Activity**: Timeline of all wedding planning activities
- **Quick Actions**: Fast access to add new items

### 🔐 Security & Authentication
- **Google Authentication**: Secure login with Google accounts
- **Firebase Security**: Protected data with user-specific access rules
- **HTTPS**: Secure data transmission

## 🛠 Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: CSS with RTL support for Hebrew
- **Backend**: Firebase (Firestore, Auth, Hosting, Storage)
- **Charts**: Recharts for data visualization
- **Fonts**: Heebo for Hebrew text support

## 🎨 Design

- **Theme**: White (#FFFFFF), Gold (#FFD700), Black (#000000)
- **Language**: Hebrew only with RTL layout
- **Currency**: Israeli Shekel (₪)
- **Date Format**: dd/mm/yyyy
- **Typography**: Modern, clean Heebo font
- **Responsive**: Mobile-first design

## 🚀 Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd wedding-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Google provider)
   - Create Firestore database
   - Enable Storage
   - Enable Hosting
   
4. **Configure Firebase**
   - Copy your Firebase config from the Firebase console
   - Update `src/firebase/config.ts` with your actual Firebase configuration:
   ```typescript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project-id.firebaseapp.com", 
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "your-sender-id",
     appId: "your-app-id"
   };
   ```

5. **Deploy Firestore Rules**
   ```bash
   npx firebase deploy --only firestore:rules
   npx firebase deploy --only firestore:indexes
   npx firebase deploy --only storage
   ```

### Development

1. **Start development server**
   ```bash
   npm start
   ```

2. **Open browser**
   - Navigate to `http://localhost:3000`
   - The app will automatically reload on changes

### Production Deployment

1. **Build the app**
   ```bash
   npm run build
   ```

2. **Deploy to Firebase Hosting**
   ```bash
   npx firebase deploy --only hosting
   ```

## 📱 Usage

### First Time Setup
1. Visit the application URL
2. Click "התחברות עם Google" (Login with Google)
3. Grant necessary permissions
4. Start adding your wedding data!

### Adding Budget Items
1. Navigate to "תקציב והוצאות" (Budget & Expenses)
2. Click "הוסף הוצאה חדשה" (Add New Expense)
3. Fill in supplier, category, amount, and payment status
4. Optionally upload receipts

### Managing Guests
1. Go to "אורחים ומתנות" (Guests & Gifts)
2. Add guest details including expected gift amount
3. After the wedding, update with actual attendance and gifts

### Task Management
1. Visit "משימות" (Tasks)
2. Create tasks with deadlines and priorities
3. Mark tasks as complete as you progress

## 🔒 Security Features

- **User Authentication**: Only authenticated users can access the app
- **Data Isolation**: Each user can only access their own data
- **Firestore Rules**: Server-side security rules prevent unauthorized access
- **File Upload Security**: Size limits and type restrictions for uploads

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 📊 Performance

- **Load Time**: <2 seconds on mobile
- **Real-time Updates**: Instant data synchronization
- **Offline Support**: Basic offline functionality with Firebase caching

## 🤝 Contributing

This is a private wedding planning app. For support or feature requests, contact the development team.

## 📄 License

Private project - All rights reserved.

## 🆘 Support

For technical support or questions:
1. Check the troubleshooting section below
2. Contact the development team
3. Review Firebase console for any configuration issues

## 🔧 Troubleshooting

### Common Issues

1. **Login not working**
   - Verify Firebase Auth is enabled
   - Check Google OAuth configuration
   - Ensure domain is added to authorized domains

2. **Data not saving**
   - Check Firestore rules deployment
   - Verify user authentication status
   - Check browser console for errors

3. **Images not uploading**
   - Verify Storage rules
   - Check file size (max 5MB)
   - Ensure file type is supported (images only)

### Development Issues

1. **Build fails**
   - Run `npm install` to ensure all dependencies are installed
   - Check for TypeScript errors
   - Verify all imports are correct

2. **Firebase errors**
   - Ensure Firebase config is correct
   - Check that all Firebase services are enabled
   - Verify billing is set up for Firebase project

## 📱 Mobile App

Currently web-only. Future mobile app development may be considered based on user feedback.

---

Built with ❤️ for couples planning their perfect wedding day 🤍
