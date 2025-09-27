import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getUserProfile, updateUserProfile, getWedding } from '../../contexts/DataContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';

// Components
import Layout from '../Layout/Layout';
import Dashboard from '../Dashboard/Dashboard';
import Budget from '../Budget/Budget';
import Guests from '../Guests/Guests';
import Tasks from '../Tasks/Tasks';
import Settings from '../Settings/Settings';
import Login from '../Auth/Login';
import WeddingOnboarding from '../Onboarding/WeddingOnboarding';

// Protected Route Component
import ProtectedRoute from '../Auth/ProtectedRoute';

const AppWithOnboarding: React.FC = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Check if user has existing data
  const checkExistingData = async (userId: string) => {
    try {
      const collections = ['budgetItems', 'guests', 'tasks'];
      
      for (const collectionName of collections) {
        const q = query(collection(db, collectionName), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          console.log(`Found existing data in ${collectionName}`);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error checking existing data:', error);
      return false;
    }
  };

  // Check if user needs onboarding
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!currentUser) {
        setProfileLoading(false);
        return;
      }

      try {
        const profile = await getUserProfile(currentUser.uid);
        
        // If user has completed onboarding, fetch wedding data first
        if (profile?.onboardingCompleted && profile?.weddingId) {
          const weddingData = await getWedding(profile.weddingId);
          
          if (weddingData) {
            const mergedProfile = {
              ...profile,
              groomName: weddingData.groomName,
              brideName: weddingData.brideName,
              weddingDate: weddingData.weddingDate,
              weddingLocation: weddingData.weddingLocation,
              totalBudget: weddingData.totalBudget,
              isCollaborative: weddingData.isCollaborative,
              inviteCode: weddingData.inviteCode
            };
            setUserProfile(mergedProfile);
          } else {
            setUserProfile(profile);
          }
          
          setShowOnboarding(false);
          setProfileLoading(false);
          return;
        }
        
        // For users without completed onboarding, set basic profile
        setUserProfile(profile);
        
        // If user has completed onboarding but no weddingId, no need to show it
        if (profile?.onboardingCompleted) {
          setShowOnboarding(false);
          setProfileLoading(false);
          return;
        }

        // Check if user has existing data (existing user)
        const hasExistingData = await checkExistingData(currentUser.uid);
        
        if (hasExistingData) {
          // Existing user - mark as onboarding completed and skip
          await updateUserProfile(currentUser.uid, {
            onboardingCompleted: true,
            setupDate: new Date()
          });
          setShowOnboarding(false);
        } else if (!profile) {
          // Completely new user - show onboarding
          setShowOnboarding(true);
        } else {
          // User has profile but no data and no onboarding flag - show onboarding
          setShowOnboarding(true);
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        // If there's an error, don't show onboarding for safety
        setShowOnboarding(false);
      } finally {
        setProfileLoading(false);
      }
    };

    if (!authLoading) {
      checkOnboardingStatus();
    }
  }, [currentUser, authLoading]);

  const handleOnboardingComplete = async () => {
    setShowOnboarding(false);
    setProfileLoading(true);
    
    // Force refresh the user profile with wedding data after onboarding
    if (currentUser) {
      try {
        const profile = await getUserProfile(currentUser.uid);
        
        if (profile?.weddingId) {
          const weddingData = await getWedding(profile.weddingId);
          
          if (weddingData) {
            const mergedProfile = {
              ...profile,
              groomName: weddingData.groomName,
              brideName: weddingData.brideName,
              weddingDate: weddingData.weddingDate,
              weddingLocation: weddingData.weddingLocation,
              totalBudget: weddingData.totalBudget,
              isCollaborative: weddingData.isCollaborative,
              inviteCode: weddingData.inviteCode
            };
            setUserProfile(mergedProfile);
          } else {
            setUserProfile(profile);
          }
        } else {
          setUserProfile(profile);
        }
      } catch (error) {
        console.error('Error refreshing profile after onboarding:', error);
      } finally {
        setProfileLoading(false);
      }
    }
  };

  // Clean logging for production
  if (process.env.NODE_ENV === 'development') {
    console.log('App State:', {
      user: currentUser?.email,
      showOnboarding
    });
  }

  // Show loading while checking authentication and profile
  if (authLoading || profileLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>טוען...</p>
        </div>
      </div>
    );
  }

  // Don't render dashboard until we have user profile data
  // Only show loading if we're still fetching the initial profile
  if (currentUser && !showOnboarding && profileLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>טוען נתוני החתונה...</p>
        </div>
      </div>
    );
  }

  // Show onboarding for new users
  if (currentUser && showOnboarding) {
    return <WeddingOnboarding onComplete={handleOnboardingComplete} />;
  }

  // Regular app flow
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout userProfile={userProfile}>
              <Dashboard userProfile={userProfile} />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/budget" element={
          <ProtectedRoute>
            <Layout userProfile={userProfile}>
              <Budget userProfile={userProfile} />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/guests" element={
          <ProtectedRoute>
            <Layout userProfile={userProfile}>
              <Guests />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/tasks" element={
          <ProtectedRoute>
            <Layout userProfile={userProfile}>
              <Tasks />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <Layout userProfile={userProfile}>
              <Settings userProfile={userProfile} onProfileUpdate={setUserProfile} />
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
};

export default AppWithOnboarding;
