import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { 
  collection, 
  doc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  setDoc,
  getDoc,
  getDocs
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Types
export interface BudgetItem {
  id: string;
  category: string;
  supplier: string;
  amount: number;
  paid: boolean;
  paymentDate?: Date;
  dueDate?: Date;
  attachments?: string[];
  notes?: string;
  createdAt: Date;
}

export interface Guest {
  id: string;
  name: string;
  phone: string;
  invitedCount: number;
  actualCount?: number;
  expectedGift: number;
  actualGift?: number;
  notes?: string;
  createdAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  createdAt: Date;
}

interface DataContextType {
  // Budget
  budgetItems: BudgetItem[];
  addBudgetItem: (item: Omit<BudgetItem, 'id' | 'createdAt'>) => Promise<void>;
  updateBudgetItem: (id: string, item: Partial<BudgetItem>) => Promise<void>;
  deleteBudgetItem: (id: string) => Promise<void>;
  
  // Guests
  guests: Guest[];
  addGuest: (guest: Omit<Guest, 'id' | 'createdAt'>) => Promise<void>;
  updateGuest: (id: string, guest: Partial<Guest>) => Promise<void>;
  deleteGuest: (id: string) => Promise<void>;
  
  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (id: string, task: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  
  loading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: React.ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize data subscriptions when user is authenticated
  useEffect(() => {
    if (!currentUser) {
      setBudgetItems([]);
      setGuests([]);
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    // First get user profile to find weddingId
    const setupSubscriptions = async () => {
      try {
        const userProfile = await getUserProfile(currentUser.uid);
        const weddingId = userProfile?.weddingId;

        if (!weddingId) {
          // No wedding ID yet - user might be in onboarding or has old data
          // Fall back to userId-based queries for backward compatibility
          setupUserIdBasedSubscriptions();
          return;
        }


        // Budget items subscription
        const budgetQuery = query(
          collection(db, 'budgetItems'),
          where('weddingId', '==', weddingId),
          orderBy('createdAt', 'desc')
        );

        const unsubscribeBudget = onSnapshot(budgetQuery, (snapshot) => {
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            paymentDate: doc.data().paymentDate?.toDate(),
            dueDate: doc.data().dueDate?.toDate(),
          })) as BudgetItem[];
          setBudgetItems(items);
        });

        // Guests subscription
        const guestsQuery = query(
          collection(db, 'guests'),
          where('weddingId', '==', weddingId),
          orderBy('createdAt', 'desc')
        );

        const unsubscribeGuests = onSnapshot(guestsQuery, (snapshot) => {
          const guestList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
          })) as Guest[];
          setGuests(guestList);
        });

        // Tasks subscription
        const tasksQuery = query(
          collection(db, 'tasks'),
          where('weddingId', '==', weddingId),
          orderBy('createdAt', 'desc')
        );

        const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
          const taskList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            dueDate: doc.data().dueDate?.toDate(),
          })) as Task[];
          setTasks(taskList);
          setLoading(false);
        });

        // Store cleanup function
        return () => {
          unsubscribeBudget();
          unsubscribeGuests();
          unsubscribeTasks();
        };

      } catch (error) {
        console.error('Error setting up subscriptions:', error);
        setLoading(false);
      }
    };

    // Fallback for users without weddingId (backward compatibility)
    const setupUserIdBasedSubscriptions = () => {
      // Budget items subscription
      const budgetQuery = query(
        collection(db, 'budgetItems'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeBudget = onSnapshot(budgetQuery, (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          paymentDate: doc.data().paymentDate?.toDate(),
          dueDate: doc.data().dueDate?.toDate(),
        })) as BudgetItem[];
        setBudgetItems(items);
      });

      // Guests subscription
      const guestsQuery = query(
        collection(db, 'guests'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeGuests = onSnapshot(guestsQuery, (snapshot) => {
        const guestList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        })) as Guest[];
        setGuests(guestList);
      });

      // Tasks subscription
      const tasksQuery = query(
        collection(db, 'tasks'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
        const taskList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          dueDate: doc.data().dueDate?.toDate(),
        })) as Task[];
        setTasks(taskList);
        setLoading(false);
      });

      return () => {
        unsubscribeBudget();
        unsubscribeGuests();
        unsubscribeTasks();
      };
    };

    let cleanup: (() => void) | undefined;
    setupSubscriptions().then(cleanupFn => {
      cleanup = cleanupFn;
    });
    
    return () => {
      if (cleanup) cleanup();
    };
  }, [currentUser]);

  // Helper function to get user's weddingId
  const getUserWeddingId = async (): Promise<string> => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const userProfile = await getUserProfile(currentUser.uid);
    const weddingId = userProfile?.weddingId;
    
    if (!weddingId) {
      throw new Error('No wedding ID found. Please complete onboarding first.');
    }
    
    return weddingId;
  };

  // Budget Item Functions
  const addBudgetItem = async (item: Omit<BudgetItem, 'id' | 'createdAt'>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const weddingId = await getUserWeddingId();
    
    await addDoc(collection(db, 'budgetItems'), {
      ...item,
      weddingId,
      userId: currentUser.uid, // Keep for backward compatibility
      createdAt: new Date(),
    });
  };

  const updateBudgetItem = async (id: string, item: Partial<BudgetItem>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await updateDoc(doc(db, 'budgetItems', id), {
      ...item,
      updatedAt: new Date(),
    });
  };

  const deleteBudgetItem = async (id: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await deleteDoc(doc(db, 'budgetItems', id));
  };

  // Guest Functions
  const addGuest = async (guest: Omit<Guest, 'id' | 'createdAt'>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const weddingId = await getUserWeddingId();
    
    await addDoc(collection(db, 'guests'), {
      ...guest,
      weddingId,
      userId: currentUser.uid, // Keep for backward compatibility
      createdAt: new Date(),
    });
  };

  const updateGuest = async (id: string, guest: Partial<Guest>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await updateDoc(doc(db, 'guests', id), {
      ...guest,
      updatedAt: new Date(),
    });
  };

  const deleteGuest = async (id: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await deleteDoc(doc(db, 'guests', id));
  };

  // Task Functions
  const addTask = async (task: Omit<Task, 'id' | 'createdAt'>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    const weddingId = await getUserWeddingId();
    
    await addDoc(collection(db, 'tasks'), {
      ...task,
      weddingId,
      userId: currentUser.uid, // Keep for backward compatibility
      createdAt: new Date(),
    });
  };

  const updateTask = async (id: string, task: Partial<Task>) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await updateDoc(doc(db, 'tasks', id), {
      ...task,
      updatedAt: new Date(),
    });
  };

  const deleteTask = async (id: string) => {
    if (!currentUser) throw new Error('User not authenticated');
    
    await deleteDoc(doc(db, 'tasks', id));
  };

  const value: DataContextType = {
    budgetItems,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    guests,
    addGuest,
    updateGuest,
    deleteGuest,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    loading,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

// User Profile functions - exported separately for use in components
export const updateUserProfile = async (userId: string, profileData: any) => {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, profileData, { merge: true });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (userId: string) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
};

// Wedding Collaboration Functions
export interface Wedding {
  id: string;
  primaryUserId: string;
  partnerUserId?: string;
  groomName: string;
  brideName: string;
  weddingDate: any;
  weddingLocation: string;
  totalBudget: number;
  inviteCode: string;
  createdAt: any;
  isCollaborative: boolean;
}

// Generate a unique wedding invite code
export const generateWeddingCode = (groomName: string, brideName: string): string => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 999) + 1;
  const groomInitial = groomName.charAt(0).toUpperCase();
  const brideInitial = brideName.charAt(0).toUpperCase();
  return `${groomInitial}${brideInitial}${year}${randomNum.toString().padStart(3, '0')}`;
};

// Create a new wedding
export const createWedding = async (userId: string, weddingData: any) => {
  try {
    const inviteCode = generateWeddingCode(weddingData.groomName, weddingData.brideName);
    
    const weddingRef = doc(collection(db, 'weddings'));
    const wedding: Wedding = {
      id: weddingRef.id,
      primaryUserId: userId,
      groomName: weddingData.groomName,
      brideName: weddingData.brideName,
      weddingDate: weddingData.weddingDate,
      weddingLocation: weddingData.weddingLocation,
      totalBudget: weddingData.totalBudget,
      inviteCode,
      createdAt: new Date(),
      isCollaborative: weddingData.isCollaborative || false
    };
    
    await setDoc(weddingRef, wedding);
    
    // Update user profile with wedding ID
    await updateUserProfile(userId, {
      weddingId: weddingRef.id,
      role: 'primary',
      onboardingCompleted: true,
      setupDate: new Date()
    });
    
    return { weddingId: weddingRef.id, inviteCode };
  } catch (error) {
    console.error('Error creating wedding:', error);
    throw error;
  }
};

// Join existing wedding with invite code
export const joinWeddingWithCode = async (userId: string, inviteCode: string) => {
  try {
    const weddingsRef = collection(db, 'weddings');
    const q = query(weddingsRef, where('inviteCode', '==', inviteCode));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error('קוד החתונה לא נמצא. אנא בדקו שהקוד נכון.');
    }
    
    const weddingDoc = querySnapshot.docs[0];
    const wedding = weddingDoc.data() as Wedding;
    
    if (wedding.partnerUserId) {
      throw new Error('החתונה כבר מלאה. יש כבר שני משתתפים.');
    }
    
    // Update wedding with partner
    await updateDoc(doc(db, 'weddings', weddingDoc.id), {
      partnerUserId: userId
    });
    
    // Update user profile
    const profileData = {
      weddingId: weddingDoc.id,
      role: 'partner',
      onboardingCompleted: true,
      setupDate: new Date()
    };
    await updateUserProfile(userId, profileData);
    
    return { weddingId: weddingDoc.id, wedding };
  } catch (error) {
    console.error('Error joining wedding:', error);
    throw error;
  }
};

// Get wedding details
export const getWedding = async (weddingId: string) => {
  try {
    const weddingRef = doc(db, 'weddings', weddingId);
    const weddingSnap = await getDoc(weddingRef);
    
    if (weddingSnap.exists()) {
      return { id: weddingSnap.id, ...weddingSnap.data() } as Wedding;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting wedding:', error);
    throw error;
  }
};
