"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Bell, User, Filter, Grid3x3, Search, FileText, Lightbulb, Clock, CreditCard, Target, BookOpen, Users, Award, Briefcase, DollarSign, Brain, BarChart, TrendingUp, Star, Book, Trophy, Car, Compass, FileCheck, ClipboardList, UserCheck, Send, Home, Flame, GraduationCap, Calendar, Newspaper, Heart, Settings, ClipboardCheck, X, Info, UserPlus, MoreHorizontal, MessageCircle, ChevronDown, Film, Tag, Laptop, Mic, Sparkles, Smartphone, Rocket, Megaphone, ExternalLink, Bookmark, Lock, Eye, EyeOff, Building2, Link2, Shield, MessageSquare, PenTool, Check, School, Camera, QrCode, Moon, Globe, Radio, Mail, Volume2, UserX, Fingerprint, Key, HelpCircle, Flag, Sliders, Power, ChevronRight, Phone, Share2, Monitor, Sun } from 'lucide-react';
export interface DashboardScreenProps {
  userName?: string;
  onBack?: () => void;
}
export default function DashboardScreen({
  userName = "Dylan",
  onBack
}: DashboardScreenProps) {
  const [activeView, setActiveView] = useState<'home' | 'social' | 'aipal' | 'aipal-features' | 'discover' | 'profile' | 'daily-pulse' | 'student-ovr'>('home');
  const [profileTab, setProfileTab] = useState<'posts' | 'liked'>('posts');
  const [onOffToggle, setOnOffToggle] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showGradingModal, setShowGradingModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState('PowerSchool');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [showGradingInfoModal, setShowGradingInfoModal] = useState(false);
  const platforms = ['PowerSchool', 'Infinite Campus', 'Skyward', 'Genesis', 'Aspen'];
  const [showClassroomModal, setShowClassroomModal] = useState(false);
  const [showClassroomPassword, setShowClassroomPassword] = useState(false);
  const [selectedClassroomPlatform, setSelectedClassroomPlatform] = useState('Google Classroom');
  const [classroomUsername, setClassroomUsername] = useState('');
  const [classroomPassword, setClassroomPassword] = useState('');
  const [showClassroomPlatformDropdown, setShowClassroomPlatformDropdown] = useState(false);
  const classroomPlatforms = ['Google Classroom', 'Canvas', 'Blackboard', 'Moodle', 'Schoology'];
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [goals, setGoals] = useState(['', '', '', '', '', '']);
  const [showServiceHoursModal, setShowServiceHoursModal] = useState(false);
  const [selectedServicePlatform, setSelectedServicePlatform] = useState('Select Platform');
  // Profile data state (displayed on main profile screen)
  const [profileName, setProfileName] = useState('Dylan Nazarian');
  const [profileUsername, setProfileUsername] = useState('Nazarian');
  const [profilePronouns, setProfilePronouns] = useState('he/him');
  const [profileGrade, setProfileGrade] = useState('RHS 28');
  const [profilePictureMain, setProfilePictureMain] = useState<string | null>(null);
  const [schoolName, setSchoolName] = useState('Roslyn High School');
  const [graduationYear, setGraduationYear] = useState('20208');
  const [showSchoolInfoModal, setShowSchoolInfoModal] = useState(false);
  
  // Edit Profile modal state
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editName, setEditName] = useState('Dylan Nazarian');
  const [editUsername, setEditUsername] = useState('choose_username');
  const [editPronouns, setEditPronouns] = useState('he/him');
  const [editGender, setEditGender] = useState('Male');
  const [editGrade, setEditGrade] = useState('RHS 28');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  
  // Settings modal state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(true);
  const [settingsSearchQuery, setSettingsSearchQuery] = useState('');
  const [showMyInfoModal, setShowMyInfoModal] = useState(false);
  const [showConnectedAccountsModal, setShowConnectedAccountsModal] = useState(false);
  const [showQRCodeModal, setShowQRCodeModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAppearanceModal, setShowAppearanceModal] = useState(false);
  const [selectedAppearance, setSelectedAppearance] = useState<'system' | 'light' | 'dark'>('dark');
  
  // Connected Accounts state
  const [connectedAccounts, setConnectedAccounts] = useState({
    apple: true,
    google: false,
    powerschool: false,
    naviance: false,
    volunteerAccess: false,
  });
  
  // My Info data state
  const [myInfoName, setMyInfoName] = useState('John Doe');
  const [myInfoPhone, setMyInfoPhone] = useState('+1 (555) 123-4567');
  const [myInfoPrimaryEmail, setMyInfoPrimaryEmail] = useState('john.doe@example.com');
  const [myInfoBackupEmail, setMyInfoBackupEmail] = useState('');
  const [myInfoPassword, setMyInfoPassword] = useState('');
  
  // Edit popup states
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [showEditPhoneModal, setShowEditPhoneModal] = useState(false);
  const [showEditEmailModal, setShowEditEmailModal] = useState(false);
  const [showEditBackupEmailModal, setShowEditBackupEmailModal] = useState(false);
  const [showEditPasswordModal, setShowEditPasswordModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  
  // Edit form states
  const [editNameValue, setEditNameValue] = useState('');
  const [editPhoneValue, setEditPhoneValue] = useState('');
  const [editEmailValue, setEditEmailValue] = useState('');
  const [editBackupEmailValue, setEditBackupEmailValue] = useState('');
  const [editPasswordValue, setEditPasswordValue] = useState('');
  const [editPasswordConfirmValue, setEditPasswordConfirmValue] = useState('');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  
  // Settings data structure
  const settingsData = [
    {
      section: 'ACCOUNT',
      items: [
        { name: 'My Info', icon: User },
        { name: 'Connected Accounts', icon: Link2 },
        { name: 'QR Code', icon: QrCode },
      ]
    },
    {
      section: 'APP',
      items: [
        { name: 'Appearance', icon: Moon },
        { name: 'Language', icon: Globe, extra: 'EN' },
        { name: 'Data Usage', icon: Radio },
      ]
    },
    {
      section: 'NOTIFICATIONS',
      items: [
        { name: 'Push Notifications', icon: Bell, hasToggle: true },
        { name: 'Email Updates', icon: Mail },
        { name: 'In-App Sounds', icon: Volume2 },
      ]
    },
    {
      section: 'PRIVACY & SECURITY',
      items: [
        { name: 'Privacy Settings', icon: Shield },
        { name: 'Blocked Users', icon: UserX },
        { name: 'Require Biometrics', icon: Fingerprint },
        { name: 'Two-Factor Authentication', icon: Key },
      ]
    },
    {
      section: 'SUPPORT',
      items: [
        { name: 'Help Center', icon: HelpCircle },
        { name: 'Report a Problem', icon: Flag },
        { name: 'Contact Us', icon: MessageCircle },
      ]
    },
    {
      section: 'ABOUT',
      items: [
        { name: "What's New", icon: Sparkles },
        { name: 'Rate Us', icon: Star },
        { name: 'Terms of Service', icon: FileText },
        { name: 'Privacy Policy', icon: Lock },
      ]
    },
    {
      section: 'DANGER ZONE',
      items: [
        { name: 'Log Out', icon: Power, isDanger: true },
      ]
    },
  ];
  
  // Filter settings based on search query
  const filteredSettings = settingsData.map(section => ({
    ...section,
    items: section.items.filter(item => 
      item.name.toLowerCase().includes(settingsSearchQuery.toLowerCase()) ||
      section.section.toLowerCase().includes(settingsSearchQuery.toLowerCase())
    )
  })).filter(section => section.items.length > 0);

  // Story data
  const stories = [{
    name: 'You',
    image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop',
    hasPlus: true
  }, {
    name: 'Alex Chen',
    image: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&h=150&fit=crop'
  }, {
    name: 'Maya Rodri...',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop'
  }, {
    name: 'Jordan Kim',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'
  }, {
    name: 'Sam Patel',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    initials: 'SP'
  }, {
    name: 'Taylor Swift',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop'
  }] as any[];

  // AI Pal action buttons
  const aiPalActions = ['Help with math', 'Study plan', 'Explain photosynthesis', 'Resume tips', 'Scholarships'];

  // AI Pal Features
  const aiPalFeatures = [{
    icon: <FileText className="w-5 h-5" />,
    title: 'AI Resume Builder',
    grade: 'Grade 9'
  }, {
    icon: <Lightbulb className="w-5 h-5" />,
    title: 'AI Study Helper',
    grade: 'Grade 9'
  }, {
    icon: <Clock className="w-5 h-5" />,
    title: 'AI Time Management Coach',
    grade: 'Grade 9'
  }, {
    icon: <CreditCard className="w-5 h-5" />,
    title: 'Buy College Credits',
    grade: 'Grade 9'
  }, {
    icon: <Compass className="w-5 h-5" />,
    title: 'Career Explorer',
    grade: 'Grade 9'
  }, {
    icon: <BookOpen className="w-5 h-5" />,
    title: 'Class Recommender',
    grade: 'Grade 9'
  }] as any[];
  const isLightMode = selectedAppearance === 'light';
  const bgColor = isLightMode ? 'bg-white' : 'bg-black';
  const textColor = isLightMode ? 'text-black' : 'text-white';
  const sidebarBg = isLightMode ? 'bg-white' : 'bg-black';
  const borderColor = isLightMode ? 'border-gray-300' : 'border-gray-800';
  const cardBg = isLightMode ? 'bg-gray-100' : 'bg-gray-900';
  const hoverBg = isLightMode ? 'hover:bg-gray-200' : 'hover:bg-gray-800';
  const grayText = isLightMode ? 'text-gray-600' : 'text-gray-400';
  
  return <div className={`h-screen w-screen ${bgColor} ${textColor} flex overflow-hidden`}>
      {/* Left Sidebar */}
      <div className={`w-64 ${sidebarBg} border-r ${borderColor} flex flex-col p-6`}>
        {/* Logo/Brand - Always visible */}
        <div className="mb-10">
          <h1 className={`text-2xl font-bold ${textColor}`} style={{
          fontFamily: 'cursive'
        }}>
            StudentQuest
          </h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          <button onClick={() => setActiveView('home')} className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${activeView === 'home' ? 'bg-gray-900' : 'hover:bg-gray-900'}`}>
            <Home className="w-6 h-6" />
            <span className={`text-base ${activeView === 'home' ? 'font-bold' : 'font-medium'}`}>
              Home
            </span>
          </button>
          
          <button onClick={() => setActiveView('social')} className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${activeView === 'social' ? 'bg-gray-900' : 'hover:bg-gray-900'}`}>
            <Flame className="w-6 h-6" />
            <span className={`text-base ${activeView === 'social' ? 'font-bold' : 'font-medium'}`}>
              Social
            </span>
          </button>
          
          <button onClick={() => setActiveView('aipal')} className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${activeView === 'aipal' || activeView === 'aipal-features' ? 'bg-gray-900' : 'hover:bg-gray-900'}`}>
            <Brain className="w-6 h-6" />
            <span className={`text-base ${activeView === 'aipal' || activeView === 'aipal-features' ? 'font-bold' : 'font-medium'}`}>
              AI Pal
            </span>
          </button>
          
          <button onClick={() => setActiveView('discover')} className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${activeView === 'discover' ? 'bg-gray-900' : 'hover:bg-gray-900'}`}>
            <Target className="w-6 h-6" />
            <span className={`text-base ${activeView === 'discover' ? 'font-bold' : 'font-medium'}`}>
              Discover
            </span>
          </button>
          
          <button onClick={() => setActiveView('profile')} className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${activeView === 'profile' ? 'bg-gray-900' : 'hover:bg-gray-900'}`}>
            <User className="w-6 h-6" />
            <span className={`text-base ${activeView === 'profile' ? 'font-bold' : 'font-medium'}`}>
              Profile
            </span>
          </button>
        </nav>
        
        {/* Logout at bottom */}
        <button onClick={onBack} className="w-full flex items-center gap-4 px-3 py-3 text-white hover:bg-gray-900 rounded-lg transition-colors mt-auto">
          <ArrowLeft className="w-6 h-6" />
          <span className="text-base font-medium">Logout</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 overflow-y-auto ${bgColor}`}>
        <AnimatePresence mode="wait">
          {/* Home View */}
          {activeView === 'home' && <motion.div key="home" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full px-8 py-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <GraduationCap className="w-10 h-10 text-blue-500" />
                  <div>
                    <h1 className="text-3xl font-bold text-white">StudentQuest</h1>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Flame className="w-7 h-7 text-blue-500 fill-blue-500" />
                  <span className="text-xl font-semibold text-white">4</span>
                </div>
              </div>

              {/* Days of Week Row - Centered and moved left */}
              <div className="flex items-center gap-6 mb-10 overflow-x-auto pb-2 justify-start max-w-4xl">
                <button className="flex flex-col items-center gap-3 flex-shrink-0">
                  <span className="text-sm text-gray-400 font-medium">WED</span>
                  <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">3</span>
                  </div>
                </button>
                <button className="flex flex-col items-center gap-3 flex-shrink-0">
                  <span className="text-sm text-gray-400 font-medium">THU</span>
                  <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">4</span>
                  </div>
                </button>
                <button className="flex flex-col items-center gap-3 flex-shrink-0">
                  <span className="text-sm text-gray-400 font-medium">FRI</span>
                  <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">5</span>
                  </div>
                </button>
                <button className="flex flex-col items-center gap-3 flex-shrink-0">
                  <span className="text-sm text-gray-400 font-medium">SAT</span>
                  <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">6</span>
                  </div>
                </button>
                <button className="flex flex-col items-center gap-3 flex-shrink-0 relative">
                  <span className="text-sm text-gray-400 font-medium">SUN</span>
                  <div className="flex items-center gap-2">
                    <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">7</span>
                    </div>
                    <Calendar className="w-6 h-6 text-gray-400" />
                  </div>
                </button>
              </div>

              {/* Daily Pulse and Student OVR Buttons */}
              <div className="flex gap-6 mb-10">
                <button onClick={() => setActiveView('daily-pulse')} className="flex-1 flex items-center gap-4 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors">
                  <Newspaper className="w-7 h-7 text-blue-500" />
                  <span className="text-lg text-white font-medium">Daily Pulse</span>
                </button>
                <button onClick={() => setActiveView('student-ovr')} className="flex-1 flex items-center gap-4 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors">
                  <Trophy className="w-7 h-7 text-blue-500" />
                  <span className="text-lg text-white font-medium">Student OVR</span>
                </button>
              </div>

              {/* Tasks Section */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-6">Tasks</h2>
                <div className="space-y-4">
                  <button onClick={() => setShowGradingModal(true)} className="w-full flex items-center gap-5 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                    <GraduationCap className="w-7 h-7 text-blue-500" />
                    <span className="text-lg text-white font-medium">Connect Academic Portal</span>
                  </button>
                  <button onClick={() => setShowClassroomModal(true)} className="w-full flex items-center gap-5 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                    <Users className="w-7 h-7 text-blue-500" />
                    <span className="text-lg text-white font-medium">Link Digital Classroom</span>
                  </button>
                  <button onClick={() => setShowGoalsModal(true)} className="w-full flex items-center gap-5 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                    <Settings className="w-7 h-7 text-blue-500" />
                    <span className="text-lg text-white font-medium">Set Academic Goals</span>
                  </button>
                  <button onClick={() => setShowServiceHoursModal(true)} className="w-full flex items-center gap-5 px-8 py-5 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                    <Heart className="w-7 h-7 text-blue-500" />
                    <span className="text-lg text-white font-medium">Track Service Hours</span>
                  </button>
                </div>
              </div>
            </motion.div>}

          {/* Daily Pulse View */}
          {activeView === 'daily-pulse' && <motion.div key="daily-pulse" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full px-8 py-8 bg-black">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <button onClick={() => setActiveView('home')} className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                    <ArrowLeft className="w-6 h-6 text-white" />
                  </button>
                  <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                    <Search className="w-6 h-6 text-white" />
                  </button>
                </div>
                <h1 className="text-2xl font-bold text-white">Daily Pulse</h1>
                <div className="flex items-center gap-3">
                  <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                    <Bookmark className="w-6 h-6 text-white" />
                  </button>
                  <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                    <Filter className="w-6 h-6 text-white" />
                  </button>
                </div>
              </div>

              {/* Category Navigation Bar */}
              <div className="mb-8 overflow-x-auto pb-2">
                <div className="flex items-center gap-3">
                  {['All', 'Sports', 'School Policy', 'Clubs', 'Academics', 'Events'].map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                        selectedCategory === category
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-900 text-gray-400 hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Article List */}
              <div className="space-y-4">
                {/* Article 1 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1519861531473-9200262c5f09?w=200&h=200&fit=crop" alt="Basketball" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">Panthers edge Jayhawks in overtime thriller</h3>
                    <p className="text-sm text-gray-400">2h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Article 2 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-orange-400 to-pink-600 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=200&h=200&fit=crop" alt="Volleyball" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">Lady Panthers volleyball sweeps quarterfinals with dominant performance</h3>
                    <p className="text-sm text-gray-400">3h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Article 3 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=200&h=200&fit=crop" alt="Classroom" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">New cell phone policy pilot launches next semester</h3>
                    <p className="text-sm text-gray-400">4h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Article 4 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop" alt="Robotics" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">Robotics team advances to state finals with perfect run</h3>
                    <p className="text-sm text-gray-400">1h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Article 5 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1455390582262-044cdead277a?w=200&h=200&fit=crop" alt="Writing" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">AP exam registration closes Friday with late fees after deadline</h3>
                    <p className="text-sm text-gray-400">7h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Article 6 */}
                <div className="flex items-start gap-4 p-4 bg-gray-900 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-green-500 to-teal-600 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&h=200&fit=crop" alt="College" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">College night Thursday with over 50 university representatives</h3>
                    <p className="text-sm text-gray-400">5h ago</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Bookmark className="w-5 h-5 text-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                      <Send className="w-5 h-5 text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>}

          {/* Student OVR View */}
          {activeView === 'student-ovr' && <motion.div key="student-ovr" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full px-8 py-8 bg-black">
              {/* Header */}
              <div className="flex items-center justify-between mb-12">
                <button onClick={() => setActiveView('home')} className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                  <ArrowLeft className="w-6 h-6 text-white" />
                </button>
                <h1 className="text-2xl font-bold text-white">Student Overall</h1>
                <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                  <Info className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Main Score Circle */}
              <div className="flex flex-col items-center mb-12">
                <div className="relative w-64 h-64 mb-4">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    {/* Background circle */}
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="#1f2937"
                      strokeWidth="12"
                    />
                    {/* Progress arc (77%) */}
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 90 * 0.77} ${2 * Math.PI * 90}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-6xl font-bold text-white mb-2">77</span>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-gray-900 text-white text-sm font-medium rounded">Silver</span>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-green-500 text-sm font-medium">1</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Category Cards Grid */}
              <div className="grid grid-cols-2 gap-6 max-w-4xl mx-auto">
                {/* Academics Card */}
                <div className="p-6 bg-gray-900 rounded-xl border-2 border-green-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Book className="w-8 h-8 text-green-500" />
                      <span className="text-lg font-semibold text-white">Academics</span>
                    </div>
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#1f2937"
                          strokeWidth="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#22c55e"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 40 * 0.82} ${2 * Math.PI * 40}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">82</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Extracurriculars Card */}
                <div className="p-6 bg-gray-900 rounded-xl border-2 border-purple-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Users className="w-8 h-8 text-purple-500" />
                      <span className="text-lg font-semibold text-white">Extracurriculars</span>
                    </div>
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#1f2937"
                          strokeWidth="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 40 * 0.75} ${2 * Math.PI * 40}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">75</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Community Service Card */}
                <div className="p-6 bg-gray-900 rounded-xl border-2 border-blue-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Heart className="w-8 h-8 text-blue-500" />
                      <span className="text-lg font-semibold text-white">Community Service</span>
                    </div>
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#1f2937"
                          strokeWidth="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 40 * 0.68} ${2 * Math.PI * 40}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">68</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Improvement Card */}
                <div className="p-6 bg-gray-900 rounded-xl border-2 border-cyan-400">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-8 h-8 text-cyan-400" />
                      <span className="text-lg font-semibold text-white">Improvement</span>
                    </div>
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#1f2937"
                          strokeWidth="6"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="#22d3ee"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${2 * Math.PI * 40 * 0.74} ${2 * Math.PI * 40}`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">74</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>}

          {/* Social View */}
          {activeView === 'social' && <motion.div key="social" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full">
              {/* Header */}
              <div className="border-b border-gray-800 px-6 py-4">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Social</h2>
                  <div className="flex items-center gap-3">
                    <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                      <Plus className="w-6 h-6" />
                    </button>
                    <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                      <Bell className="w-6 h-6" />
                    </button>
                    <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                      <User className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Stories Row */}
              <div className="border-b border-gray-800 p-6">
                <div className="max-w-3xl mx-auto flex gap-4 overflow-x-auto">
                  {stories.map((story, i) => <div key={i} className="flex flex-col items-center gap-2 flex-shrink-0">
                      <div className="relative">
                        <div className={`w-16 h-16 rounded-full p-0.5 ${i === 0 ? 'bg-gray-700' : 'bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500'}`}>
                          <div className="w-full h-full rounded-full border-2 border-black overflow-hidden bg-gray-800 flex items-center justify-center">
                            {story.initials ? <span className="text-white font-bold text-lg">{story.initials}</span> : <img src={story.image} alt={story.name} className="w-full h-full object-cover" />}
                          </div>
                        </div>
                        {story.hasPlus && <div className="absolute bottom-0 right-0 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-black">
                            <Plus className="w-3 h-3 text-white" />
                          </div>}
                      </div>
                      <span className="text-xs text-white">{story.name}</span>
                    </div>)}
                </div>
              </div>

              {/* Feed Content */}
              <div className="max-w-2xl mx-auto py-6">
                {/* Post */}
                <div className="bg-black mb-6">
                  {/* Post Header */}
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-pink-500 p-0.5">
                        <div className="w-full h-full rounded-full border-2 border-black bg-gray-800"></div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">longevityxlab</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-sm text-gray-400">2h</span>
                        </div>
                      </div>
                    </div>
                    <button className="text-white">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="5" r="1.5" />
                        <circle cx="12" cy="12" r="1.5" />
                        <circle cx="12" cy="19" r="1.5" />
                      </svg>
                    </button>
                  </div>
                  
                  {/* Post Image */}
                  <div className="relative w-full aspect-square bg-gradient-to-br from-yellow-600 to-orange-400">
                    <img src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=800&fit=crop" alt="Post content" className="w-full h-full object-cover" />
                  </div>
                  
                  {/* Post Actions */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <button className="hover:text-gray-400 transition-colors">
                          <svg className="w-7 h-7" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                        <button className="hover:text-gray-400 transition-colors">
                          <svg className="w-7 h-7" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </button>
                        <button className="hover:text-gray-400 transition-colors">
                          <Send className="w-6 h-6 text-white" />
                        </button>
                      </div>
                      <button className="hover:text-gray-400 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-white">1,234 likes</p>
                      <p className="text-sm text-white">
                        <span className="font-semibold">longevityxlab</span>{' '}
                        <span className="text-white">Discover the power of education with StudentQuest 📚✨</span>
                      </p>
                      <button className="text-sm text-gray-400">View all 48 comments</button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>}

          {/* Discover View */}
          {activeView === 'discover' && <motion.div key="discover" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full px-10 py-10">
              {/* Header */}
              <div className="flex items-center justify-between mb-12">
                <ClipboardCheck className="w-8 h-8 text-white" />
                <h1 className="text-4xl font-bold text-white">Discover</h1>
                <Heart className="w-8 h-8 text-white" />
              </div>

              {/* AI Assistant Recommendation */}
              <div className="mb-12 max-w-3xl mx-auto">
                <div className="relative">
                  <div className="border-2 border-blue-500 bg-black rounded-3xl px-8 py-6 mb-8">
                    <p className="text-white text-xl">Princeton is worth considering— some aspects fit, others less so.</p>
                  </div>
                  {/* Robot Character */}
                  <div className="flex justify-center mb-10">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                      <svg 
                        width="192" 
                        height="192" 
                        viewBox="0 0 192 192" 
                        fill="none" 
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-full h-full"
                      >
                        {/* Background */}
                        <rect width="192" height="192" fill="#000000" />
                        
                        {/* Academic Gown */}
                        <path 
                          d="M 40 140 L 40 180 L 152 180 L 152 140 L 96 120 Z" 
                          fill="#1E3A8A" 
                          stroke="#0F172A" 
                          strokeWidth="2"
                        />
                        {/* V-neck collar */}
                        <path 
                          d="M 80 140 L 96 130 L 112 140 Z" 
                          fill="#1E3A8A" 
                          stroke="#0F172A" 
                          strokeWidth="2"
                        />
                        
                        {/* Robot Head - White oval */}
                        <ellipse 
                          cx="96" 
                          cy="100" 
                          rx="50" 
                          ry="45" 
                          fill="#FFFFFF" 
                          stroke="#1E3A8A" 
                          strokeWidth="3"
                        />
                        
                        {/* Inner face area - Dark blue */}
                        <ellipse 
                          cx="96" 
                          cy="100" 
                          rx="42" 
                          ry="38" 
                          fill="#1E3A8A"
                        />
                        
                        {/* Left Eye - Bright blue */}
                        <circle 
                          cx="82" 
                          cy="92" 
                          r="8" 
                          fill="#3B82F6"
                        />
                        
                        {/* Right Eye - Bright blue */}
                        <circle 
                          cx="110" 
                          cy="92" 
                          r="8" 
                          fill="#3B82F6"
                        />
                        
                        {/* Smile - Curved dark blue line */}
                        <path 
                          d="M 78 110 Q 96 120 114 110" 
                          stroke="#0F172A" 
                          strokeWidth="3" 
                          fill="none" 
                          strokeLinecap="round"
                        />
                        
                        {/* Graduation Cap */}
                        <rect 
                          x="66" 
                          y="50" 
                          width="60" 
                          height="20" 
                          fill="#1E3A8A" 
                          stroke="#0F172A" 
                          strokeWidth="2"
                          rx="2"
                        />
                        <rect 
                          x="70" 
                          y="30" 
                          width="52" 
                          height="8" 
                          fill="#1E3A8A" 
                          stroke="#0F172A" 
                          strokeWidth="2"
                        />
                        
                        {/* Yellow Tassel */}
                        <line 
                          x1="66" 
                          y1="60" 
                          x2="66" 
                          y2="75" 
                          stroke="#FCD34D" 
                          strokeWidth="3" 
                          strokeLinecap="round"
                        />
                        <circle 
                          cx="66" 
                          cy="75" 
                          r="3" 
                          fill="#FCD34D"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Princeton University Card */}
              <div className="mb-12 max-w-3xl mx-auto">
                <div className="bg-transparent rounded-3xl p-10 relative">
                  <h2 className="text-3xl font-bold text-white mb-8">Princeton</h2>
                  
                  {/* Princeton Shield */}
                  <div className="flex justify-center mb-8">
                    <div className="relative w-64 h-72">
                      <svg viewBox="0 0 200 240" className="w-full h-full" style={{ opacity: 0.5 }}>
                        {/* Bottom orange section */}
                        <rect x="0" y="120" width="200" height="120" fill="#FF8C00" />
                        {/* Top black section */}
                        <rect x="0" y="0" width="200" height="120" fill="#000000" />
                        {/* Chevron pointing up */}
                        <path d="M 0 240 L 100 140 L 200 240 Z" fill="#000000" />
                        {/* Open book */}
                        <g transform="translate(60, 40)">
                          {/* Book base */}
                          <rect x="20" y="30" width="100" height="50" fill="#FFFFFF" rx="2" />
                          {/* Left page text */}
                          <text x="30" y="50" fill="#000000" fontSize="10" fontFamily="serif" fontWeight="bold">
                            <tspan x="30" dy="0">VET</tspan>
                            <tspan x="30" dy="12">TES</tspan>
                            <tspan x="30" dy="12">EN</tspan>
                          </text>
                          {/* Right page text */}
                          <text x="80" y="50" fill="#000000" fontSize="10" fontFamily="serif" fontWeight="bold">
                            <tspan x="80" dy="0">NOV</tspan>
                            <tspan x="80" dy="12">TAM</tspan>
                            <tspan x="80" dy="12">TVM</tspan>
                          </text>
                        </g>
                      </svg>
                    </div>
                  </div>
                  
                  {/* Info Icon */}
                  <div className="absolute bottom-8 right-8">
                    <div className="w-10 h-10 rounded-full bg-white/70 flex items-center justify-center shadow-lg">
                      <Info className="w-6 h-6 text-black" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-10">
                <button className="w-24 h-24 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors shadow-lg">
                  <X className="w-12 h-12 text-white" />
                </button>
                <button className="w-24 h-24 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center transition-colors shadow-lg">
                  <Heart className="w-12 h-12 text-white fill-white" />
                </button>
              </div>
            </motion.div>}

          {/* Profile View */}
          {activeView === 'profile' && <motion.div key="profile" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full px-8 py-8 bg-black">
              {/* Top Bar */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-normal text-white">@{profileUsername}</h2>
                <button onClick={() => setShowSettingsModal(true)} className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                  <Settings className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Profile Information Section */}
              <div className="mb-8">
                <div className="flex items-start gap-8 mb-6">
                  {/* Profile Picture */}
                  <div className="flex-shrink-0">
                    <div className="w-32 h-32 rounded-full border-2 border-blue-600 bg-gray-800 flex items-center justify-center overflow-hidden">
                      {profilePictureMain ? (
                        <img
                          src={profilePictureMain}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl font-bold text-white">
                          {profileName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="flex items-center gap-8 flex-1 mt-2">
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-white">0</div>
                      <div className="text-sm text-gray-400">Posts</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-white">8</div>
                      <div className="text-sm text-gray-400">Friends</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-white">0</div>
                      <div className="text-sm text-gray-400">Likes</div>
                    </div>
                  </div>
                </div>

                {/* User Name and Pronouns */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="text-2xl font-bold text-white">{profileName}</div>
                  <div className="text-lg text-gray-300">{profilePronouns}</div>
                </div>

                {/* Tag/Affiliation */}
                <div className="mb-6">
                  <button
                    onClick={() => setShowSchoolInfoModal(true)}
                    className="inline-flex items-center px-6 py-2.5 rounded-full bg-blue-600/20 hover:bg-blue-600/30 transition-colors"
                  >
                    <span className="text-white text-sm font-medium">{profileGrade}</span>
                  </button>
                </div>

                {/* Edit Profile Button */}
                <button 
                  onClick={() => {
                    // Initialize edit fields with current profile data
                    setEditName(profileName);
                    setEditUsername(profileUsername);
                    setEditPronouns(profilePronouns);
                    setEditGrade(profileGrade);
                    setProfilePicture(profilePictureMain);
                    setShowEditProfileModal(true);
                  }}
                  className="w-full px-6 py-3 bg-gray-900 hover:bg-gray-800 rounded-xl text-white font-semibold transition-colors"
                >
                  Edit Profile
                </button>
              </div>

              {/* Content Navigation Tabs */}
              <div className="mb-6 border-b border-gray-800">
                <div className="flex items-center justify-center gap-12">
                  <button 
                    onClick={() => setProfileTab('posts')}
                    className={`flex items-center gap-2 px-4 py-4 border-b-2 transition-colors ${
                      profileTab === 'posts' 
                        ? 'border-blue-600 text-white' 
                        : 'border-transparent text-gray-400 hover:text-white'
                    }`}
                  >
                    <Grid3x3 className="w-5 h-5" />
                    <span className="text-sm font-semibold uppercase tracking-wider">Posts</span>
                  </button>
                  <button 
                    onClick={() => setProfileTab('liked')}
                    className={`flex items-center gap-2 px-4 py-4 border-b-2 transition-colors ${
                      profileTab === 'liked' 
                        ? 'border-blue-600 text-white' 
                        : 'border-transparent text-gray-400 hover:text-white'
                    }`}
                  >
                    <Heart className="w-5 h-5" />
                    <span className="text-sm font-semibold uppercase tracking-wider">Liked</span>
                  </button>
                </div>
              </div>

              {/* Content Display Area */}
              <div className="flex flex-col items-center justify-center py-16">
                {profileTab === 'posts' ? (
                  <>
                    <div className="mb-4">
                      <svg className="w-24 h-24 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="text-xl text-white">No posts yet</div>
                  </>
                ) : (
                  <>
                    <div className="mb-4">
                      <Heart className="w-24 h-24 text-white" strokeWidth={1.5} />
                    </div>
                    <div className="text-xl text-white">No liked posts yet</div>
                  </>
                )}
              </div>
            </motion.div>}

          {/* AI Pal View */}
          {activeView === 'aipal' && <motion.div key="aipal" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full h-full flex flex-col">
              {/* Header */}
              <div className="border-b border-gray-800 px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                  {/* On/Off Toggle */}
                  <div className="flex items-center gap-2">
                    <button onClick={() => setOnOffToggle(true)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${onOffToggle ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}>
                      On
                    </button>
                    <button onClick={() => setOnOffToggle(false)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${!onOffToggle ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}>
                      Off
                    </button>
                  </div>

                  <h2 className="text-2xl font-bold absolute left-1/2 transform -translate-x-1/2">AI Pal</h2>
                  
                  <div className="flex items-center gap-3">
                    <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                      <User className="w-6 h-6" />
                    </button>
                    <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Content - Centered Emoji */}
              <div className="flex-1 flex flex-col items-center justify-center p-6">
                <button onClick={() => setActiveView('aipal-features')} className="relative group">
                  <div className="w-48 h-48 rounded-full border-4 border-blue-500 flex items-center justify-center bg-black hover:border-blue-400 transition-colors">
                    <span className="text-8xl">🧑‍🎓</span>
                  </div>
                </button>
                <p className="mt-6 text-xl font-medium">Hi {userName}</p>
              </div>

              {/* Bottom Action Buttons */}
              <div className="border-t border-gray-800 p-6">
                <div className="max-w-4xl mx-auto flex gap-3 overflow-x-auto pb-2">
                  {aiPalActions.map((action, i) => <button key={i} className="px-6 py-2.5 bg-gray-900 hover:bg-gray-800 rounded-full text-sm font-medium whitespace-nowrap transition-colors">
                      {action}
                    </button>)}
                </div>
              </div>

              {/* Input Bar */}
              <div className="border-t border-gray-800 p-4">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                  <input type="text" placeholder="Ask anything..." className="flex-1 bg-gray-900 text-white placeholder-gray-400 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button className="p-3 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors">
                    <Send className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </motion.div>}

          {/* AI Pal Features View */}
          {activeView === 'aipal-features' && <motion.div key="aipal-features" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="w-full h-full flex">
              {/* Left Sidebar - Recent Activity & Features */}
              <div className="w-80 border-r border-gray-800 flex flex-col h-full overflow-y-auto">
                {/* Header */}
                <div className="p-4 border-b border-gray-800 flex items-center gap-3">
                  <button onClick={() => setActiveView('aipal')} className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </div>

                {/* Recent Activity */}
                <div className="p-4 border-b border-gray-800">
                  <h3 className="text-sm font-bold mb-4">Recent Activity</h3>
                  <div className="space-y-2">
                    <div className="p-3 bg-gray-900 rounded-xl border-2 border-blue-500">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold">AI Resume Buil...</p>
                          <p className="text-xs text-gray-400">1220 hr 34 min ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* All Features */}
                <div className="p-4 flex-1">
                  <h3 className="text-sm font-bold mb-4">All Features</h3>
                  <div className="space-y-2">
                    {aiPalFeatures.map((feature, i) => <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-900 rounded-lg transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 border-2 border-blue-500">
                            {feature.icon}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{feature.title}</p>
                            <p className="text-xs text-gray-400">{feature.grade}</p>
                          </div>
                        </div>
                        <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                          </svg>
                        </button>
                      </div>)}
                  </div>
                </div>
              </div>

              {/* Right Content Area */}
              <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="border-b border-gray-800 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">AI Pal</h2>
                    <div className="flex items-center gap-3">
                      <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                        <Filter className="w-5 h-5" />
                      </button>
                      <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                        <Grid3x3 className="w-5 h-5" />
                      </button>
                      <button className="p-2 hover:bg-gray-900 rounded-lg transition-colors">
                        <Search className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Empty State / Content */}
                <div className="flex-1 bg-black"></div>
              </div>
            </motion.div>}
        </AnimatePresence>
      </div>

      {/* Grading System Modal */}
      <AnimatePresence>
        {showGradingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowGradingModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-white">Grading System</h2>
                  <button
                    onClick={() => setShowGradingInfoModal(true)}
                    className="p-1 hover:bg-gray-900 rounded-lg transition-colors"
                  >
                    <Info className="w-5 h-5 text-blue-500" />
                  </button>
                </div>
                <button
                  onClick={() => setShowGradingModal(false)}
                  className="text-blue-500 hover:text-blue-400 font-medium"
                >
                  Cancel
                </button>
              </div>

              {/* Graduation Cap Icon */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <GraduationCap className="w-32 h-32 text-blue-500" style={{ filter: 'drop-shadow(0 0 20px rgba(59, 130, 246, 0.5))' }} />
                </div>
              </div>

              {/* Main Title */}
              <h3 className="text-2xl font-bold text-white text-center mb-8">
                Connect Your Grading System
              </h3>

              {/* Select Platform */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Select Platform</label>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPlatformDropdown(!showPlatformDropdown);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors"
                  >
                    <Building2 className="w-5 h-5 text-blue-500" />
                    <span className="flex-1 text-left text-white">{selectedPlatform}</span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showPlatformDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Dropdown Options */}
                  {showPlatformDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-[55]"
                        onClick={() => setShowPlatformDropdown(false)}
                      />
                      <div className="absolute z-[60] w-full mt-2 bg-gray-900 rounded-xl border border-gray-800 shadow-lg max-h-60 overflow-y-auto">
                        {platforms.map((platform) => (
                          <button
                            key={platform}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPlatform(platform);
                              setShowPlatformDropdown(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left ${
                              selectedPlatform === platform ? 'bg-gray-800' : ''
                            }`}
                          >
                            <Building2 className="w-5 h-5 text-blue-500" />
                            <span className="text-white">{platform}</span>
                            {selectedPlatform === platform && (
                              <Check className="w-4 h-4 text-blue-500 ml-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Username */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Username</label>
                <div className="relative">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                    <User className="w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="mb-8">
                <label className="block text-white mb-2 font-medium">Password</label>
                <div className="relative">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                    <Lock className="w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Connect Button */}
              <button
                onClick={() => {
                  // Handle connect logic here
                  setShowGradingModal(false);
                }}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-semibold transition-colors mb-6"
              >
                <Link2 className="w-5 h-5" />
                <span>Connect Securely</span>
              </button>

              {/* Security Message */}
              <div className="flex items-center justify-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm text-white">Your data is encrypted and secure</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Grading System Info Modal */}
      <AnimatePresence>
        {showGradingInfoModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowGradingInfoModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Why We Need Your Login</h2>
                <button
                  onClick={() => setShowGradingInfoModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Content */}
              <div className="space-y-4 mb-6">
                <p className="text-white leading-relaxed">
                  Connecting your grading system allows StudentQuest to provide you with personalized insights and recommendations based on your academic performance.
                </p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-white">Track your grades and academic progress in real-time</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-white">Receive personalized study recommendations based on your performance</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-white">Get early alerts for assignments and upcoming deadlines</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-white">Access detailed analytics to identify areas for improvement</p>
                  </div>
                </div>
                <p className="text-gray-400 text-sm mt-4">
                  Your credentials are encrypted and stored securely. We never share your information with third parties.
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowGradingInfoModal(false)}
                className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-semibold transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Digital Classroom Modal */}
      <AnimatePresence>
        {showClassroomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowClassroomModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">Digital Classroom</h2>
                <button
                  onClick={() => setShowClassroomModal(false)}
                  className="text-blue-500 hover:text-blue-400 font-medium"
                >
                  Cancel
                </button>
              </div>

              {/* Classroom Icon */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <School className="w-32 h-32 text-blue-500" style={{ filter: 'drop-shadow(0 0 20px rgba(59, 130, 246, 0.5))' }} />
                </div>
              </div>

              {/* Main Title */}
              <h3 className="text-2xl font-bold text-white text-center mb-8">
                Connect Your Classroom
              </h3>

              {/* Select Platform */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Select Platform</label>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowClassroomPlatformDropdown(!showClassroomPlatformDropdown);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors"
                  >
                    <School className="w-5 h-5 text-blue-500" />
                    <span className="flex-1 text-left text-white">{selectedClassroomPlatform}</span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showClassroomPlatformDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {/* Dropdown Options */}
                  {showClassroomPlatformDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-[55]"
                        onClick={() => setShowClassroomPlatformDropdown(false)}
                      />
                      <div className="absolute z-[60] w-full mt-2 bg-gray-900 rounded-xl border border-gray-800 shadow-lg max-h-60 overflow-y-auto">
                        {classroomPlatforms.map((platform) => (
                          <button
                            key={platform}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedClassroomPlatform(platform);
                              setShowClassroomPlatformDropdown(false);
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors text-left ${
                              selectedClassroomPlatform === platform ? 'bg-gray-800' : ''
                            }`}
                          >
                            <School className="w-5 h-5 text-blue-500" />
                            <span className="text-white">{platform}</span>
                            {selectedClassroomPlatform === platform && (
                              <Check className="w-4 h-4 text-blue-500 ml-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Username */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Username</label>
                <div className="relative">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                    <User className="w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={classroomUsername}
                      onChange={(e) => setClassroomUsername(e.target.value)}
                      placeholder="Enter your username"
                      className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="mb-8">
                <label className="block text-white mb-2 font-medium">Password</label>
                <div className="relative">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                    <Lock className="w-5 h-5 text-gray-400" />
                    <input
                      type={showClassroomPassword ? 'text' : 'password'}
                      value={classroomPassword}
                      onChange={(e) => setClassroomPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none"
                    />
                    <button
                      onClick={() => setShowClassroomPassword(!showClassroomPassword)}
                      className="text-gray-400 hover:text-white"
                    >
                      {showClassroomPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Connect Button */}
              <button
                onClick={() => {
                  // Handle connect logic here
                  setShowClassroomModal(false);
                }}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-semibold transition-colors mb-6"
              >
                <Link2 className="w-5 h-5" />
                <span>Connect Securely</span>
              </button>

              {/* Security Message */}
              <div className="flex items-center justify-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                <span className="text-sm text-white">Your data is encrypted and secure</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Set Goals Modal */}
      <AnimatePresence>
        {showGoalsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowGoalsModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Star Icon with Checkmark */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <Star className="w-16 h-16 text-blue-500 fill-blue-500" style={{ filter: 'drop-shadow(0 0 20px rgba(59, 130, 246, 0.5))' }} />
                  <Check className="w-8 h-8 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" strokeWidth="3" />
                </div>
              </div>

              {/* Main Title */}
              <h2 className="text-2xl font-bold text-white text-center mb-8">
                Set Your Goals
              </h2>

              {/* Goal Input Fields */}
              <div className="space-y-4 mb-8">
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <div key={num} className="flex items-center gap-3">
                    <span className="text-white font-medium w-6">{num}.</span>
                    <input
                      type="text"
                      value={goals[num - 1]}
                      onChange={(e) => {
                        const newGoals = [...goals];
                        newGoals[num - 1] = e.target.value;
                        setGoals(newGoals);
                      }}
                      placeholder="Enter goal here"
                      className="flex-1 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>

              {/* Save Goals Button */}
              <button
                onClick={() => {
                  // Handle save goals logic here
                  setShowGoalsModal(false);
                }}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-semibold transition-colors mb-6"
              >
                <Check className="w-5 h-5" />
                <span>Save Goals</span>
              </button>

              {/* Security Message */}
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-400">Your data is encrypted and secure</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Service Hours Modal */}
      <AnimatePresence>
        {showServiceHoursModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowServiceHoursModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-2xl font-bold text-white flex-1 text-center">Service Hours</h2>
                <button
                  onClick={() => setShowServiceHoursModal(false)}
                  className="text-blue-500 hover:text-blue-400 font-medium"
                >
                  Cancel
                </button>
              </div>

              {/* Heart Icon */}
              <div className="flex justify-center mb-8">
                <Heart className="w-24 h-24 text-blue-500 fill-blue-500" />
              </div>

              {/* Main Title */}
              <h3 className="text-2xl font-bold text-white text-center mb-8">
                Service Hours Tracker
              </h3>

              {/* Select Platform */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Select Platform</label>
                <div className="relative">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 rounded-xl border border-gray-700">
                    <Heart className="w-5 h-5 text-blue-500" />
                    <span className="flex-1 text-white">{selectedServicePlatform}</span>
                    <ChevronDown className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditProfileModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-black rounded-2xl p-8 max-w-md w-full border border-gray-800 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-blue-600">
                <button
                  onClick={() => setShowEditProfileModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-6 h-6 text-white" />
                </button>
                <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
                <button
                  onClick={() => {
                    // Save changes to profile
                    setProfileName(editName);
                    setProfileUsername(editUsername);
                    setProfilePronouns(editPronouns);
                    setProfileGrade(editGrade);
                    setProfilePictureMain(profilePicture);
                    setShowEditProfileModal(false);
                  }}
                  className="text-gray-400 hover:text-white font-medium"
                >
                  Done
                </button>
              </div>

              {/* Profile Picture */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative mb-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setProfilePicture(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="profile-picture-upload"
                  />
                  <label
                    htmlFor="profile-picture-upload"
                    className="cursor-pointer"
                  >
                    <div className="w-32 h-32 rounded-full border-2 border-blue-600 bg-black flex items-center justify-center overflow-hidden">
                      {profilePicture ? (
                        <img
                          src={profilePicture}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-5xl font-bold text-gray-400">U</span>
                      )}
                    </div>
                  </label>
                </div>
                <label
                  htmlFor="profile-picture-upload"
                  className="text-white text-sm hover:text-blue-400 transition-colors cursor-pointer"
                >
                  Tap to change photo
                </label>
              </div>

              {/* Name Field */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Username Field */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Pronouns Field */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">
                  Pronouns <span className="text-gray-400 text-sm">(optional)</span>
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setEditPronouns('they/them')}
                    className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors ${
                      editPronouns === 'they/them'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    they/them
                  </button>
                  <button
                    onClick={() => setEditPronouns('she/her')}
                    className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors ${
                      editPronouns === 'she/her'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    she/her
                  </button>
                  <button
                    onClick={() => setEditPronouns('he/him')}
                    className={`flex-1 px-4 py-3 rounded-xl font-medium transition-colors ${
                      editPronouns === 'he/him'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-900 text-white hover:bg-gray-800'
                    }`}
                  >
                    he/him
                  </button>
                </div>
              </div>

              {/* Gender Field */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">
                  Gender <span className="text-gray-400 text-sm">(optional)</span>
                </label>
                <input
                  type="text"
                  value={editGender}
                  onChange={(e) => setEditGender(e.target.value)}
                  placeholder="Enter your gender"
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Grade Field */}
              <div className="mb-6">
                <label className="block text-white mb-2 font-medium">Grade</label>
                <div className="relative">
                  <input
                    type="text"
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value)}
                    placeholder="Enter your grade"
                    className="w-full px-4 py-3 pr-12 bg-gray-900 rounded-xl border border-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                  <Lock className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 transform -translate-y-1/2" />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* School Info Modal */}
      <AnimatePresence>
        {showSchoolInfoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowSchoolInfoModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">School Information</h2>
                <button
                  onClick={() => setShowSchoolInfoModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* School Icon */}
              <div className="flex justify-center mb-8">
                <School className="w-24 h-24 text-blue-600" style={{ filter: 'drop-shadow(0 0 20px rgba(37, 99, 235, 0.5))' }} />
              </div>

              {/* School Name */}
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">School</label>
                <div className="px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                  <span className="text-xl font-semibold text-white">{schoolName}</span>
                </div>
              </div>

              {/* Graduation Year */}
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Graduation Year</label>
                <div className="px-4 py-3 bg-gray-900 rounded-xl border border-gray-800">
                  <span className="text-xl font-semibold text-white">{graduationYear}</span>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowSchoolInfoModal(false)}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 ${bgColor} flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-center px-6 py-6 border-b border-gray-800 relative">
              <h2 className="text-2xl font-bold text-white">Settings</h2>
              <button
                onClick={() => {
                  setShowSettingsModal(false);
                  setSettingsSearchQuery('');
                }}
                className="absolute right-6 p-2 hover:bg-gray-900 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 max-w-2xl mx-auto w-full">
                {/* Search Bar */}
                <div className="mb-8">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search settings..."
                      value={settingsSearchQuery}
                      onChange={(e) => setSettingsSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-gray-900 rounded-xl text-white placeholder-gray-500 border border-gray-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* Settings Sections - Dynamically Rendered */}
                {filteredSettings.map((section, sectionIndex) => (
                  <div key={sectionIndex} className="mb-8">
                    <h3 className="text-sm font-bold text-blue-600 uppercase mb-4">{section.section}</h3>
                    <div className="space-y-1">
                      {section.items.map((item, itemIndex) => {
                        const IconComponent = item.icon;
                        
                        // Special handling for Push Notifications with toggle
                        if ('hasToggle' in item && item.hasToggle) {
                          return (
                            <div key={itemIndex} className="w-full flex items-center justify-between px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors">
                              <div className="flex items-center gap-4">
                                <IconComponent className="w-6 h-6 text-white" />
                                <span className="text-white font-medium">{item.name}</span>
                              </div>
                              <button
                                onClick={() => setPushNotificationsEnabled(!pushNotificationsEnabled)}
                                className={`relative w-12 h-6 rounded-full transition-colors ${
                                  pushNotificationsEnabled ? 'bg-blue-600' : 'bg-gray-700'
                                }`}
                              >
                                <div
                                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                                    pushNotificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                          );
                        }
                        
                        // Special handling for Log Out button
                        if ('isDanger' in item && item.isDanger) {
                          return (
                            <button
                              key={itemIndex}
                              onClick={onBack}
                              className="w-full flex items-center justify-center gap-3 px-4 py-4 bg-red-950 border-2 border-red-600 hover:bg-red-900 rounded-xl transition-colors"
                            >
                              <IconComponent className="w-6 h-6 text-red-600" />
                              <span className="text-red-600 font-semibold">{item.name}</span>
                            </button>
                          );
                        }
                        
                        // Special handling for Language with EN indicator
                        if ('extra' in item && item.extra) {
                          return (
                            <button key={itemIndex} className="w-full flex items-center justify-between px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                              <div className="flex items-center gap-4">
                                <IconComponent className="w-6 h-6 text-white" />
                                <span className="text-white font-medium">{item.name}</span>
                              </div>
                              <span className="text-gray-400 text-sm">{item.extra}</span>
                            </button>
                          );
                        }
                        
                        // Regular button
                        return (
                          <button 
                            key={itemIndex} 
                            onClick={() => {
                              if (item.name === 'My Info') {
                                setShowMyInfoModal(true);
                                setShowSettingsModal(false);
                              } else if (item.name === 'Connected Accounts') {
                                setShowConnectedAccountsModal(true);
                                setShowSettingsModal(false);
                              } else if (item.name === 'QR Code') {
                                setShowQRCodeModal(true);
                                setShowSettingsModal(false);
                              } else if (item.name === 'Appearance') {
                                setShowAppearanceModal(true);
                                setShowSettingsModal(false);
                              }
                            }}
                            className="w-full flex items-center gap-4 px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left"
                          >
                            <IconComponent className="w-6 h-6 text-white" />
                            <span className="text-white font-medium">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                
                {/* No Results Message */}
                {filteredSettings.length === 0 && settingsSearchQuery && (
                  <div className="text-center py-12">
                    <p className="text-gray-400 text-lg">No settings found matching "{settingsSearchQuery}"</p>
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* My Info Modal */}
      <AnimatePresence>
        {showMyInfoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 ${bgColor} flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-center px-6 py-6 border-b border-gray-800 relative">
              <button
                onClick={() => setShowMyInfoModal(false)}
                className="absolute left-6 p-2 hover:bg-gray-900 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-white" />
              </button>
              <h2 className="text-2xl font-bold text-white">Profile</h2>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full">
              {/* Name Section */}
              <div className="mb-6 bg-gray-900 rounded-xl p-6">
                <button 
                  onClick={() => {
                    setEditNameValue(myInfoName);
                    setShowEditNameModal(true);
                  }}
                  className="w-full flex items-center justify-between py-3"
                >
                  <div className="flex flex-col items-start">
                    <div className="text-xs text-gray-400 mb-2">Name</div>
                    <div className="text-lg font-bold text-white">{myInfoName}</div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Contact Section */}
              <div className="mb-6 bg-gray-900 rounded-xl p-6">
                <h3 className="text-sm font-bold text-blue-600 uppercase mb-6">CONTACT</h3>
                <div className="space-y-6">
                  {/* Phone Number */}
                  <button 
                    onClick={() => {
                      setEditPhoneValue(myInfoPhone);
                      setShowEditPhoneModal(true);
                    }}
                    className="w-full flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-4">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <span className="text-white">{myInfoPhone}</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>

                  {/* Primary Email */}
                  <div className="pt-4 border-t border-gray-800">
                    <button 
                      onClick={() => {
                        setEditEmailValue(myInfoPrimaryEmail);
                        setShowEditEmailModal(true);
                      }}
                      className="w-full flex items-center justify-between py-3"
                    >
                      <div className="flex items-center gap-4">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <span className="text-white">{myInfoPrimaryEmail}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Backup Email */}
                  <div className="pt-4 border-t border-gray-800">
                    <button 
                      onClick={() => {
                        setEditBackupEmailValue(myInfoBackupEmail);
                        setShowEditBackupEmailModal(true);
                      }}
                      className="w-full flex items-center justify-between py-3"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <Mail className="w-5 h-5 text-gray-400" />
                        <div className="flex flex-col items-start">
                          <span className="text-white">Backup Email</span>
                          <span className="text-sm text-gray-400">
                            {myInfoBackupEmail || 'Add backup email'}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Section */}
              <div className="mb-6 bg-gray-900 rounded-xl p-6">
                <h3 className="text-sm font-bold text-blue-600 uppercase mb-6">SECURITY</h3>
                <div className="space-y-6">
                  {/* Password */}
                  <button 
                    onClick={() => {
                      setEditPasswordValue('');
                      setEditPasswordConfirmValue('');
                      setShowEditPasswordModal(true);
                    }}
                    className="w-full flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-4">
                      <Lock className="w-5 h-5 text-gray-400" />
                      <span className="text-white">Password</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>

                  {/* Password Reset */}
                  <div className="pt-4 border-t border-gray-800">
                    <button 
                      onClick={() => setShowPasswordResetModal(true)}
                      className="w-full flex items-center justify-between py-3"
                    >
                      <div className="flex items-center gap-4">
                        <Key className="w-5 h-5 text-gray-400" />
                        <span className="text-white">Password Reset</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Name Modal */}
      <AnimatePresence>
        {showEditNameModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditNameModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Edit Name</h2>
                <button
                  onClick={() => setShowEditNameModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Name</label>
                <input
                  type="text"
                  value={editNameValue}
                  onChange={(e) => setEditNameValue(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600"
                  placeholder="Enter your name"
                />
              </div>
              <button
                onClick={() => {
                  setMyInfoName(editNameValue);
                  setShowEditNameModal(false);
                }}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Save
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Phone Modal */}
      <AnimatePresence>
        {showEditPhoneModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditPhoneModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Edit Phone Number</h2>
                <button
                  onClick={() => setShowEditPhoneModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Phone Number</label>
                <input
                  type="tel"
                  value={editPhoneValue}
                  onChange={(e) => setEditPhoneValue(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600"
                  placeholder="Enter phone number"
                />
              </div>
              <button
                onClick={() => {
                  setMyInfoPhone(editPhoneValue);
                  setShowEditPhoneModal(false);
                }}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Save
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Email Modal */}
      <AnimatePresence>
        {showEditEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditEmailModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Edit Email</h2>
                <button
                  onClick={() => setShowEditEmailModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Primary Email</label>
                <input
                  type="email"
                  value={editEmailValue}
                  onChange={(e) => setEditEmailValue(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600"
                  placeholder="Enter email address"
                />
              </div>
              <button
                onClick={() => {
                  setMyInfoPrimaryEmail(editEmailValue);
                  setShowEditEmailModal(false);
                }}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Save
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Backup Email Modal */}
      <AnimatePresence>
        {showEditBackupEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditBackupEmailModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Edit Backup Email</h2>
                <button
                  onClick={() => setShowEditBackupEmailModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Backup Email</label>
                <input
                  type="email"
                  value={editBackupEmailValue}
                  onChange={(e) => setEditBackupEmailValue(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600"
                  placeholder="Enter backup email address"
                />
              </div>
              <button
                onClick={() => {
                  setMyInfoBackupEmail(editBackupEmailValue);
                  setShowEditBackupEmailModal(false);
                }}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Save
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Password Modal */}
      <AnimatePresence>
        {showEditPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowEditPasswordModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Change Password</h2>
                <button
                  onClick={() => setShowEditPasswordModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-gray-400 mb-2 text-sm font-medium">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswordInput ? "text" : "password"}
                    value={editPasswordValue}
                    onChange={(e) => setEditPasswordValue(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600 pr-12"
                    placeholder="Enter new password"
                  />
                  <button
                    onClick={() => setShowPasswordInput(!showPasswordInput)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2"
                  >
                    {showPasswordInput ? (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-gray-400 mb-2 text-sm font-medium">Confirm Password</label>
                <input
                  type={showPasswordInput ? "text" : "password"}
                  value={editPasswordConfirmValue}
                  onChange={(e) => setEditPasswordConfirmValue(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 text-white focus:outline-none focus:border-blue-600"
                  placeholder="Confirm new password"
                />
              </div>
              <button
                onClick={() => {
                  if (editPasswordValue === editPasswordConfirmValue && editPasswordValue) {
                    setMyInfoPassword(editPasswordValue);
                    setShowEditPasswordModal(false);
                    setEditPasswordValue('');
                    setEditPasswordConfirmValue('');
                  }
                }}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                Save
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Password Reset Modal */}
      <AnimatePresence>
        {showPasswordResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowPasswordResetModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Password Reset</h2>
                <button
                  onClick={() => setShowPasswordResetModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="mb-6">
                <p className="text-gray-400 text-sm mb-4">
                  We'll send a password reset link to your primary email address: <span className="text-white font-medium">{myInfoPrimaryEmail}</span>
                </p>
                <button
                  onClick={() => {
                    // Handle password reset logic here
                    setShowPasswordResetModal(false);
                  }}
                  className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
                >
                  Send Reset Link
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Connected Accounts Modal */}
      <AnimatePresence>
        {showConnectedAccountsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 ${bgColor} flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-center px-6 py-6 border-b border-gray-800 relative">
              <button
                onClick={() => setShowConnectedAccountsModal(false)}
                className="absolute left-6 p-2 hover:bg-gray-900 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-white" />
              </button>
              <h2 className="text-2xl font-bold text-white">Connected Accounts</h2>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full">
              <div className="space-y-4">
                {/* Apple ID */}
                <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                      <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C1.79 15.25 2.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                      </svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-medium text-lg">Apple ID</span>
                      <span className={`text-sm ${connectedAccounts.apple ? 'text-green-500' : 'text-gray-400'}`}>
                        {connectedAccounts.apple ? 'Connected' : 'Not connected'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConnectedAccounts({...connectedAccounts, apple: !connectedAccounts.apple})}
                    className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                      connectedAccounts.apple
                        ? 'bg-transparent border border-red-600 text-red-600 hover:bg-red-950'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {connectedAccounts.apple ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* Google */}
                <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xl">G</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-medium text-lg">Google</span>
                      <span className={`text-sm ${connectedAccounts.google ? 'text-green-500' : 'text-gray-400'}`}>
                        {connectedAccounts.google ? 'Connected' : 'Not connected'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConnectedAccounts({...connectedAccounts, google: !connectedAccounts.google})}
                    className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                      connectedAccounts.google
                        ? 'bg-transparent border border-red-600 text-red-600 hover:bg-red-950'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {connectedAccounts.google ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* PowerSchool */}
                <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-800 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xl">P</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-medium text-lg">PowerSchool</span>
                      <span className={`text-sm ${connectedAccounts.powerschool ? 'text-green-500' : 'text-gray-400'}`}>
                        {connectedAccounts.powerschool ? 'Connected' : 'Not connected'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConnectedAccounts({...connectedAccounts, powerschool: !connectedAccounts.powerschool})}
                    className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                      connectedAccounts.powerschool
                        ? 'bg-transparent border border-red-600 text-red-600 hover:bg-red-950'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {connectedAccounts.powerschool ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* Naviance */}
                <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xl">N</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-medium text-lg">Naviance</span>
                      <span className={`text-sm ${connectedAccounts.naviance ? 'text-green-500' : 'text-gray-400'}`}>
                        {connectedAccounts.naviance ? 'Connected' : 'Not connected'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConnectedAccounts({...connectedAccounts, naviance: !connectedAccounts.naviance})}
                    className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                      connectedAccounts.naviance
                        ? 'bg-transparent border border-red-600 text-red-600 hover:bg-red-950'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {connectedAccounts.naviance ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* Volunteer Access */}
                <div className="bg-gray-900 rounded-xl p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-xl">V</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-medium text-lg">Volunteer Access</span>
                      <span className={`text-sm ${connectedAccounts.volunteerAccess ? 'text-green-500' : 'text-gray-400'}`}>
                        {connectedAccounts.volunteerAccess ? 'Connected' : 'Not connected'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConnectedAccounts({...connectedAccounts, volunteerAccess: !connectedAccounts.volunteerAccess})}
                    className={`px-6 py-2.5 rounded-lg font-semibold transition-colors ${
                      connectedAccounts.volunteerAccess
                        ? 'bg-transparent border border-red-600 text-red-600 hover:bg-red-950'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {connectedAccounts.volunteerAccess ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQRCodeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 ${bgColor} flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-center px-6 py-6 border-b border-gray-800 relative">
              <button
                onClick={() => setShowQRCodeModal(false)}
                className="absolute left-6 p-2 hover:bg-gray-900 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-white" />
              </button>
              <h2 className="text-2xl font-bold text-white">QR Code</h2>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
              {/* QR Code */}
              <div className="mb-8 p-4 border-2 border-teal-500 bg-white rounded-lg">
                <svg width="200" height="200" viewBox="0 0 200 200" className="w-48 h-48">
                  {/* Background */}
                  <rect width="200" height="200" fill="white" />
                  
                  {/* Finder patterns (corners) */}
                  {/* Top-left */}
                  <rect x="10" y="10" width="40" height="40" fill="black" />
                  <rect x="15" y="15" width="30" height="30" fill="white" />
                  <rect x="20" y="20" width="20" height="20" fill="black" />
                  
                  {/* Top-right */}
                  <rect x="150" y="10" width="40" height="40" fill="black" />
                  <rect x="155" y="15" width="30" height="30" fill="white" />
                  <rect x="160" y="20" width="20" height="20" fill="black" />
                  
                  {/* Bottom-left */}
                  <rect x="10" y="150" width="40" height="40" fill="black" />
                  <rect x="15" y="155" width="30" height="30" fill="white" />
                  <rect x="20" y="160" width="20" height="20" fill="black" />
                  
                  {/* Data pattern (simplified QR code pattern) */}
                  <rect x="60" y="10" width="10" height="10" fill="black" />
                  <rect x="80" y="10" width="10" height="10" fill="black" />
                  <rect x="100" y="10" width="10" height="10" fill="black" />
                  <rect x="120" y="10" width="10" height="10" fill="black" />
                  <rect x="10" y="60" width="10" height="10" fill="black" />
                  <rect x="30" y="60" width="10" height="10" fill="black" />
                  <rect x="50" y="60" width="10" height="10" fill="black" />
                  <rect x="60" y="30" width="10" height="10" fill="black" />
                  <rect x="80" y="30" width="10" height="10" fill="black" />
                  <rect x="100" y="30" width="10" height="10" fill="black" />
                  <rect x="120" y="30" width="10" height="10" fill="black" />
                  <rect x="140" y="30" width="10" height="10" fill="black" />
                  <rect x="60" y="50" width="10" height="10" fill="black" />
                  <rect x="80" y="50" width="10" height="10" fill="black" />
                  <rect x="100" y="50" width="10" height="10" fill="black" />
                  <rect x="120" y="50" width="10" height="10" fill="black" />
                  <rect x="140" y="50" width="10" height="10" fill="black" />
                  <rect x="10" y="80" width="10" height="10" fill="black" />
                  <rect x="30" y="80" width="10" height="10" fill="black" />
                  <rect x="50" y="80" width="10" height="10" fill="black" />
                  <rect x="70" y="80" width="10" height="10" fill="black" />
                  <rect x="90" y="80" width="10" height="10" fill="black" />
                  <rect x="110" y="80" width="10" height="10" fill="black" />
                  <rect x="130" y="80" width="10" height="10" fill="black" />
                  <rect x="150" y="60" width="10" height="10" fill="black" />
                  <rect x="170" y="60" width="10" height="10" fill="black" />
                  <rect x="60" y="100" width="10" height="10" fill="black" />
                  <rect x="80" y="100" width="10" height="10" fill="black" />
                  <rect x="100" y="100" width="10" height="10" fill="black" />
                  <rect x="120" y="100" width="10" height="10" fill="black" />
                  <rect x="140" y="100" width="10" height="10" fill="black" />
                  <rect x="10" y="120" width="10" height="10" fill="black" />
                  <rect x="30" y="120" width="10" height="10" fill="black" />
                  <rect x="50" y="120" width="10" height="10" fill="black" />
                  <rect x="70" y="120" width="10" height="10" fill="black" />
                  <rect x="90" y="120" width="10" height="10" fill="black" />
                  <rect x="110" y="120" width="10" height="10" fill="black" />
                  <rect x="130" y="120" width="10" height="10" fill="black" />
                  <rect x="150" y="120" width="10" height="10" fill="black" />
                  <rect x="170" y="120" width="10" height="10" fill="black" />
                  <rect x="60" y="140" width="10" height="10" fill="black" />
                  <rect x="80" y="140" width="10" height="10" fill="black" />
                  <rect x="100" y="140" width="10" height="10" fill="black" />
                  <rect x="120" y="140" width="10" height="10" fill="black" />
                  <rect x="140" y="140" width="10" height="10" fill="black" />
                  <rect x="10" y="160" width="10" height="10" fill="black" />
                  <rect x="30" y="160" width="10" height="10" fill="black" />
                  <rect x="50" y="160" width="10" height="10" fill="black" />
                  <rect x="70" y="160" width="10" height="10" fill="black" />
                  <rect x="90" y="160" width="10" height="10" fill="black" />
                  <rect x="110" y="160" width="10" height="10" fill="black" />
                  <rect x="130" y="160" width="10" height="10" fill="black" />
                  <rect x="150" y="160" width="10" height="10" fill="black" />
                  <rect x="170" y="160" width="10" height="10" fill="black" />
                  <rect x="60" y="180" width="10" height="10" fill="black" />
                  <rect x="80" y="180" width="10" height="10" fill="black" />
                  <rect x="100" y="180" width="10" height="10" fill="black" />
                  <rect x="120" y="180" width="10" height="10" fill="black" />
                  <rect x="140" y="180" width="10" height="10" fill="black" />
                </svg>
              </div>

              {/* Share Button */}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-3 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-semibold transition-colors"
              >
                <Share2 className="w-5 h-5" />
                <span>Share to a friend</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowShareModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative ${bgColor} rounded-2xl p-8 max-w-md w-full border ${borderColor}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Share QR Code</h2>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              
              <div className="space-y-4">
                <button className="w-full flex items-center gap-4 px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                  <MessageCircle className="w-6 h-6 text-white" />
                  <span className="text-white font-medium">Message</span>
                </button>
                
                <button className="w-full flex items-center gap-4 px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                  <Mail className="w-6 h-6 text-white" />
                  <span className="text-white font-medium">Email</span>
                </button>
                
                <button className="w-full flex items-center gap-4 px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                  <Link2 className="w-6 h-6 text-white" />
                  <span className="text-white font-medium">Copy Link</span>
                </button>
                
                <button className="w-full flex items-center gap-4 px-4 py-4 bg-gray-900 hover:bg-gray-800 rounded-xl transition-colors text-left">
                  <ExternalLink className="w-6 h-6 text-white" />
                  <span className="text-white font-medium">More Options</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Appearance Modal */}
      <AnimatePresence>
        {showAppearanceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 ${bgColor} flex flex-col`}
          >
            {/* Header */}
            <div className={`flex items-center justify-center px-6 py-6 border-b ${borderColor} relative`}>
              <button
                onClick={() => setShowAppearanceModal(false)}
                className={`absolute left-6 p-2 ${hoverBg} rounded-lg transition-colors`}
              >
                <ArrowLeft className={`w-6 h-6 ${textColor}`} />
              </button>
              <h2 className={`text-2xl font-bold ${textColor}`}>Appearance</h2>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full">
              {/* Preview Section */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-blue-600 uppercase mb-4">PREVIEW</h3>
                <div className={`rounded-xl p-12 flex flex-col items-center justify-center min-h-[200px] ${
                  selectedAppearance === 'light' ? 'bg-white' : 'bg-blue-900'
                }`}>
                  {selectedAppearance === 'light' ? (
                    <Sun className="w-16 h-16 text-black mb-4" />
                  ) : (
                    <Moon className="w-16 h-16 text-white mb-4" />
                  )}
                  <div className={`text-xl font-semibold mb-2 ${
                    selectedAppearance === 'light' ? 'text-black' : 'text-white'
                  }`}>
                    {selectedAppearance === 'system' ? 'System' : selectedAppearance === 'light' ? 'Light Mode' : 'Dark Mode'}
                  </div>
                  <div className={`text-sm text-center ${
                    selectedAppearance === 'light' ? 'text-gray-600' : 'text-white/70'
                  }`}>
                    {selectedAppearance === 'system' 
                      ? 'Match device settings'
                      : selectedAppearance === 'light'
                      ? 'White background, black text'
                      : 'Black background, white text'}
                  </div>
                </div>
              </div>

              {/* Appearance Options */}
              <div className="space-y-4">
                {/* System Option */}
                <button
                  onClick={() => setSelectedAppearance('system')}
                  className={`w-full ${cardBg} rounded-xl p-6 flex items-center justify-between ${hoverBg} transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <Monitor className={`w-6 h-6 ${textColor}`} />
                    <div className="flex flex-col items-start">
                      <span className={`${textColor} font-medium text-lg`}>System</span>
                      <span className={grayText + ' text-sm'}>Match device settings</span>
                    </div>
                  </div>
                  {selectedAppearance === 'system' && (
                    <Check className="w-6 h-6 text-blue-600" />
                  )}
                </button>

                {/* Light Option */}
                <button
                  onClick={() => setSelectedAppearance('light')}
                  className={`w-full ${cardBg} rounded-xl p-6 flex items-center justify-between ${hoverBg} transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <Sun className={`w-6 h-6 ${textColor}`} />
                    <div className="flex flex-col items-start">
                      <span className={`${textColor} font-medium text-lg`}>Light</span>
                      <span className={grayText + ' text-sm'}>White background, black text</span>
                    </div>
                  </div>
                  {selectedAppearance === 'light' && (
                    <Check className="w-6 h-6 text-blue-600" />
                  )}
                </button>

                {/* Dark Option */}
                <button
                  onClick={() => setSelectedAppearance('dark')}
                  className={`w-full ${cardBg} rounded-xl p-6 flex items-center justify-between ${hoverBg} transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <Moon className={`w-6 h-6 ${textColor}`} />
                    <div className="flex flex-col items-start">
                      <span className={`${textColor} font-medium text-lg`}>Dark</span>
                      <span className={grayText + ' text-sm'}>Black background, white text</span>
                    </div>
                  </div>
                  {selectedAppearance === 'dark' && (
                    <Check className="w-6 h-6 text-blue-600" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>;
}