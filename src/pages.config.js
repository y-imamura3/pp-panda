/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminDashboard from './pages/AdminDashboard';
import Booking from './pages/Booking';
import BookingManagement from './pages/BookingManagement';
import BookingSuccess from './pages/BookingSuccess';
import CastAnalytics from './pages/CastAnalytics';
import CastDashboard from './pages/CastDashboard';
import CastProfile from './pages/CastProfile';
import CastProfileEdit from './pages/CastProfileEdit';
import Diary from './pages/Diary';
import Events from './pages/Events';
import GiftCenter from './pages/GiftCenter';
import GiftHistory from './pages/GiftHistory';
import GiftShop from './pages/GiftShop';
import Home from './pages/Home';
import PPPointCancel from './pages/PPPointCancel';
import PPPointSuccess from './pages/PPPointSuccess';
import PandaGacha from './pages/PandaGacha';
import Philosophy from './pages/Philosophy';
import Recruit from './pages/Recruit';
import UserProfile from './pages/UserProfile';
import CastRegistration from './pages/CastRegistration';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Booking": Booking,
    "BookingManagement": BookingManagement,
    "BookingSuccess": BookingSuccess,
    "CastAnalytics": CastAnalytics,
    "CastDashboard": CastDashboard,
    "CastProfile": CastProfile,
    "CastProfileEdit": CastProfileEdit,
    "Diary": Diary,
    "Events": Events,
    "GiftCenter": GiftCenter,
    "GiftHistory": GiftHistory,
    "GiftShop": GiftShop,
    "Home": Home,
    "PPPointCancel": PPPointCancel,
    "PPPointSuccess": PPPointSuccess,
    "PandaGacha": PandaGacha,
    "Philosophy": Philosophy,
    "Recruit": Recruit,
    "UserProfile": UserProfile,
    "CastRegistration": CastRegistration,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};