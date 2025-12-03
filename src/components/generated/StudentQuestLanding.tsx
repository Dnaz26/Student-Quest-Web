"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, CheckCircle, Calendar, Zap, GraduationCap, Target, Award, Clock, MessageSquare, TrendingUp, Star, ChevronDown, Menu, X, Play, ArrowRight, Check, Sun, Moon, Briefcase, Users, FileText, DollarSign, Brain, BarChart, BookOpen, Trophy, Lightbulb, UserCheck, Car, Compass, FileCheck, ClipboardList, Send, Newspaper, Building2, Lock, Mail, LogOut, CreditCard, Shield, ChevronLeft, ChevronRight, Home, Flame, User } from 'lucide-react';
import DashboardScreen from './DashboardScreen';
type StudentQuestLandingProps = {};
const fadeInUp = {
  initial: {
    opacity: 0,
    y: 20
  },
  animate: {
    opacity: 1,
    y: 0
  },
  transition: {
    duration: 0.6
  }
};
const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};
const allAIPalFeatures = [{
  id: 1,
  title: 'Dream College',
  icon: <GraduationCap className="w-5 h-5" />,
  subtext: 'Find your perfect match'
}, {
  id: 2,
  title: 'Past Classes',
  icon: <BookOpen className="w-5 h-5" />,
  subtext: 'Track your history'
}, {
  id: 3,
  title: 'Club Finder',
  icon: <Users className="w-5 h-5" />,
  subtext: 'Join your interests'
}, {
  id: 4,
  title: 'Community Service Finder',
  icon: <Award className="w-5 h-5" />,
  subtext: 'Make an impact'
}, {
  id: 5,
  title: 'Internship Finder',
  icon: <Briefcase className="w-5 h-5" />,
  subtext: 'Build experience'
}, {
  id: 6,
  title: 'AI Resume Builder',
  icon: <FileText className="w-5 h-5" />,
  subtext: 'Stand out'
}, {
  id: 7,
  title: 'Buy College Credits',
  icon: <DollarSign className="w-5 h-5" />,
  subtext: 'Save time & money'
}, {
  id: 8,
  title: 'College Fits',
  icon: <Target className="w-5 h-5" />,
  subtext: 'Discover options'
}, {
  id: 9,
  title: 'AI Side-By-Side Comparison',
  icon: <BarChart className="w-5 h-5" />,
  subtext: 'Compare colleges'
}, {
  id: 10,
  title: 'GPA Tracker',
  icon: <TrendingUp className="w-5 h-5" />,
  subtext: 'Monitor progress'
}, {
  id: 11,
  title: 'Class Recommender',
  icon: <Lightbulb className="w-5 h-5" />,
  subtext: 'Choose wisely'
}, {
  id: 12,
  title: 'AI Study Helper',
  icon: <Brain className="w-5 h-5" />,
  subtext: 'Learn smarter'
}, {
  id: 13,
  title: 'Student Perks',
  icon: <Star className="w-5 h-5" />,
  subtext: 'Unlock discounts'
}, {
  id: 14,
  title: 'AI Time Management Coach',
  icon: <Clock className="w-5 h-5" />,
  subtext: 'Master your time'
}, {
  id: 15,
  title: 'Goals',
  icon: <Trophy className="w-5 h-5" />,
  subtext: 'Set & achieve'
}, {
  id: 16,
  title: 'Recommendation Library',
  icon: <Book className="w-5 h-5" />,
  subtext: 'Build your portfolio'
}, {
  id: 17,
  title: 'Driver\'s Education',
  icon: <Car className="w-5 h-5" />,
  subtext: 'Get on the road'
}, {
  id: 18,
  title: 'Career Helper',
  icon: <Compass className="w-5 h-5" />,
  subtext: 'Find your path'
}, {
  id: 19,
  title: 'Majors Explorer',
  icon: <BookOpen className="w-5 h-5" />,
  subtext: 'Explore fields'
}, {
  id: 20,
  title: 'Learn About Application Process',
  icon: <FileCheck className="w-5 h-5" />,
  subtext: 'Navigate admissions'
}, {
  id: 21,
  title: 'Scholarship Finder',
  icon: <DollarSign className="w-5 h-5" />,
  subtext: 'Fund your future'
}, {
  id: 22,
  title: 'SAT / ACT',
  icon: <ClipboardList className="w-5 h-5" />,
  subtext: 'Ace your tests'
}, {
  id: 23,
  title: 'Interview Helper',
  icon: <UserCheck className="w-5 h-5" />,
  subtext: 'Impress them'
}, {
  id: 24,
  title: 'Deadline Tracker',
  icon: <CheckCircle className="w-5 h-5" />,
  subtext: 'Never miss a date'
}] as any[];

// @component: StudentQuestLanding
export const StudentQuestLanding = (props: StudentQuestLandingProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isAnnual, setIsAnnual] = React.useState(true);
  const [openFaq, setOpenFaq] = React.useState<number | null>(null);
  const [isDarkTheme, setIsDarkTheme] = React.useState(false);
  const [featuresExpanded, setFeaturesExpanded] = React.useState(false);
  const [showQuestionModal, setShowQuestionModal] = React.useState(false);
  const [questionText, setQuestionText] = React.useState('');
  const [showLoginModal, setShowLoginModal] = React.useState(false);
  const [showSignUpModal, setShowSignUpModal] = React.useState(false);
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [loginError, setLoginError] = React.useState('');
  const [signUpFirstName, setSignUpFirstName] = React.useState('');
  const [signUpLastName, setSignUpLastName] = React.useState('');
  const [signUpEmail, setSignUpEmail] = React.useState('');
  const [signUpPhone, setSignUpPhone] = React.useState('');
  const [signUpPassword, setSignUpPassword] = React.useState('');
  const [signUpError, setSignUpError] = React.useState('');
  const [loggedInUser, setLoggedInUser] = React.useState<{
    name: string;
    email: string;
    subscription: string;
  } | null>(null);
  const [selectedIncludeCard, setSelectedIncludeCard] = React.useState(0);
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const [showEmailPopup, setShowEmailPopup] = React.useState(false);
  const [emailTo, setEmailTo] = React.useState('support@studentquest.com');
  const [emailSubject, setEmailSubject] = React.useState('');
  const [emailBody, setEmailBody] = React.useState('');

  // Theme initialization and persistence
  React.useEffect(() => {
    const savedTheme = localStorage.getItem('studentQuestTheme');
    if (savedTheme === 'dark') {
      setIsDarkTheme(true);
      document.documentElement.classList.add('theme-dark');
    } else {
      document.documentElement.classList.add('theme-light');
    }
  }, []);
  const toggleTheme = () => {
    const newTheme = !isDarkTheme;
    setIsDarkTheme(newTheme);
    if (newTheme) {
      document.documentElement.classList.remove('theme-light');
      document.documentElement.classList.add('theme-dark');
      localStorage.setItem('studentQuestTheme', 'dark');
    } else {
      document.documentElement.classList.remove('theme-dark');
      document.documentElement.classList.add('theme-light');
      localStorage.setItem('studentQuestTheme', 'light');
    }
  };
  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the question to your backend
    window.location.href = `mailto:support@studentquest.com?subject=Question about StudentQuest&body=${encodeURIComponent(questionText)}`;
    setShowQuestionModal(false);
    setQuestionText('');
  };
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Simple validation - just check if fields are filled
    if (loginEmail && loginPassword) {
      setLoggedInUser({
        name: 'User',
        email: loginEmail,
        subscription: 'Premium'
      });
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
    } else {
      setLoginError('Please fill in all fields');
    }
  };
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');

    // Simple validation - just check if fields are filled
    if (signUpFirstName && signUpLastName && signUpEmail && signUpPhone && signUpPassword) {
      setLoggedInUser({
        name: `${signUpFirstName} ${signUpLastName}`,
        email: signUpEmail,
        subscription: 'Free'
      });
      setShowSignUpModal(false);
      setSignUpFirstName('');
      setSignUpLastName('');
      setSignUpEmail('');
      setSignUpPhone('');
      setSignUpPassword('');
    } else {
      setSignUpError('Please fill in all fields');
    }
  };
  const handleLogout = () => {
    setLoggedInUser(null);
  };
  const handleCancelSubscription = () => {
    if (window.confirm('Are you sure you want to cancel your Premium subscription? You will lose access to all premium features.')) {
      setLoggedInUser(prev => prev ? {
        ...prev,
        subscription: 'Free'
      } : null);
    }
  };
  const handleOpenEmail = (subject: string) => {
    setEmailSubject(subject);
    setEmailBody('');
    setShowEmailPopup(true);
  };
  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    // Open the user's default email client with the pre-filled values
    window.location.href = `mailto:${emailTo}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    setShowEmailPopup(false);
    setEmailBody('');
  };
  const partners = [{
    name: 'EdTech Weekly',
    icon: <Newspaper className="w-5 h-5" />
  }, {
    name: 'Campus Times',
    icon: <Building2 className="w-5 h-5" />
  }, {
    name: 'StudyHub',
    icon: <BookOpen className="w-5 h-5" />
  }, {
    name: 'Student Life',
    icon: <Users className="w-5 h-5" />
  }, {
    name: 'Learn Today',
    icon: <Lightbulb className="w-5 h-5" />
  }, {
    name: 'Academic Plus',
    icon: <GraduationCap className="w-5 h-5" />
  }] as any[];
  const initialFeatures = [{
    icon: <Zap className="w-6 h-6" />,
    title: 'One-tap capture',
    description: 'Photo your syllabus or assignment → instant plan.',
    link: 'See how it works →'
  }, {
    icon: <Calendar className="w-6 h-6" />,
    title: 'Smart schedules',
    description: 'Auto-builds weekly study blocks around your life.',
    link: 'See how it works →'
  }, {
    icon: <MessageSquare className="w-6 h-6" />,
    title: 'Coach in your pocket',
    description: 'Ask anything: essays, exams, clubs, apps.',
    link: 'See how it works →'
  }] as any[];
  const testimonials = [{
    name: 'Sarah Chen',
    school: 'Stanford University',
    quote: 'Turned my messy schedule into daily wins.',
    rating: 5
  }, {
    name: 'Marcus Johnson',
    school: 'MIT',
    quote: 'Scholarship matches saved me $$$.',
    rating: 5
  }, {
    name: 'Emma Rodriguez',
    school: 'UC Berkeley',
    quote: 'Scanning notes → instant quiz questions. Wild.',
    rating: 5
  }] as any[];
  const faqs = [{
    question: 'How is my data protected?',
    answer: 'We use bank-level encryption and never share your data with third parties. All information is stored securely and you can delete your account anytime.'
  }, {
    question: 'Does it work with my school?',
    answer: 'Student Quest works with 20,000+ schools worldwide. Our AI adapts to any syllabus format, grading system, or schedule type.'
  }, {
    question: 'Can I use it offline?',
    answer: 'Yes! Core features like viewing your schedule, tasks, and notes work offline. AI features require internet connection.'
  }, {
    question: 'What devices are supported?',
    answer: 'Available on iOS 14+, Android 8+, and web. Your data syncs seamlessly across all devices.'
  }, {
    question: 'Are there parental controls?',
    answer: 'Yes, parents can view progress reports, set study goals, and monitor app usage with our optional parental dashboard.'
  }, {
    question: 'How fast is support?',
    answer: 'Free users get 48-hour email support. Pro users get priority support with 4-hour response time during business hours.'
  }] as any[];
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const cardWidth = carouselRef.current.querySelector('article')?.offsetWidth || 0;
      const gap = 32; // 2rem gap between cards
      const scrollAmount = cardWidth + gap;
      if (direction === 'left') {
        carouselRef.current.scrollBy({
          left: -scrollAmount,
          behavior: 'smooth'
        });
      } else {
        carouselRef.current.scrollBy({
          left: scrollAmount,
          behavior: 'smooth'
        });
      }
    }
  };
  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollCarousel('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollCarousel('right');
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
      }
    } else if (e.key === 'End') {
      e.preventDefault();
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: carouselRef.current.scrollWidth,
          behavior: 'smooth'
        });
      }
    }
  };
  const mediaItems = [{
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&h=300&fit=crop',
    alt: 'Student studying with laptop',
    caption: 'Alex Chen · UCLA'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop',
    alt: 'Students collaborating',
    caption: 'Study Group · MIT'
  }, {
    type: 'video' as const,
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    poster: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop',
    alt: 'Campus life video',
    caption: 'Maria Rodriguez · Stanford'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1498243691581-bb43f82c33c4?w=400&h=300&fit=crop',
    alt: 'Student using app outdoors',
    caption: 'Jordan Kim · Harvard'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1517486808906-8df90110c9f1?w=400&h=300&fit=crop',
    alt: 'Student taking notes',
    caption: 'Taylor Brown · Yale'
  }, {
    type: 'video' as const,
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    poster: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=300&fit=crop',
    alt: 'Student success story',
    caption: 'Sam Lee · Berkeley'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop',
    alt: 'Student on phone',
    caption: 'Casey White · Princeton'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop',
    alt: 'Student using app outdoors',
    caption: 'Ryan Park · Penn'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1523289333742-be1143f6b766?w=400&h=300&fit=crop',
    alt: 'Students celebrating',
    caption: 'Class of 2024 · Brown'
  }, {
    type: 'video' as const,
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    poster: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop',
    alt: 'Campus tour video',
    caption: 'Emma Davis · Duke'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=300&fit=crop',
    alt: 'Student on phone',
    caption: 'Ryan Park · Penn'
  }, {
    type: 'image' as const,
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=300&fit=crop',
    alt: 'Students celebrating',
    caption: 'Class of 2024 · Brown'
  }] as any[];

  // @return
  // If logged in, show dashboard instead of landing page
  if (loggedInUser) {
    return <DashboardScreen userName={loggedInUser.name.split(' ')[0]} onBack={handleLogout} />;
  }
  return <div className="min-h-screen text-[var(--text)] overflow-x-hidden transition-colors duration-300" style={{
    background: isDarkTheme ? 'linear-gradient(135deg, #0A1B2E 0%, #040B14 40%, #000000 100%)' : '#FFFFFF'
  }}>
      {/* Login Modal */}
      <AnimatePresence>
        {showLoginModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => {
          setShowLoginModal(false);
          setLoginError('');
        }} />
            <motion.div initial={{
          opacity: 0,
          scale: 0.9,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.9,
          y: 20
        }} transition={{
          type: "spring",
          damping: 25,
          stiffness: 300
        }} className="relative rounded-2xl shadow-2xl p-8 max-w-md w-full overflow-hidden bg-[#1a1a1a]">
              
              <button onClick={() => {
            setShowLoginModal(false);
            setLoginError('');
          }} className="absolute top-4 right-4 p-2 hover:bg-gray-700 rounded-lg transition-colors z-10">
                <X className="w-5 h-5 text-white" />
              </button>
              
              <div className="relative">
                {/* Logo - Larger and transparent background */}
                <div className="flex items-center justify-center mb-8">
                  <div className="w-32 h-32 flex items-center justify-center">
                    <img src="https://storage.googleapis.com/storage.magicpath.ai/user/317254588875026432/assets/4ec1c6b4-0b96-441a-9580-32b210b8f50f.png" alt="StudentQuest Logo" className="w-full h-full object-contain" />
                  </div>
                </div>
                
                <h3 className="text-3xl font-bold mb-2 text-center text-white">Welcome Back</h3>
                <p className="text-gray-400 mb-8 text-center">
                  Don't have an account yet? <button onClick={() => {
                setShowLoginModal(false);
                setShowSignUpModal(true);
              }} className="text-white hover:underline font-medium">Sign up</button>
                </p>
                
                <form onSubmit={handleLogin} className="space-y-5">
                  {loginError && <div className="bg-red-900/20 border-2 border-red-800 rounded-xl p-4">
                      <p className="text-sm text-red-400 text-center">{loginError}</p>
                    </div>}
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input id="email" type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="email address" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input id="password" type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Password" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full py-4 px-6 bg-blue-600 text-white rounded-lg font-semibold text-base hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                    Login
                  </button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-[#1a1a1a] text-gray-400">OR</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.02 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                      </svg>
                    </button>
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c1.51.02 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                      </svg>
                    </button>
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>

      {/* Sign Up Modal */}
      <AnimatePresence>
        {showSignUpModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => {
          setShowSignUpModal(false);
          setSignUpError('');
        }} />
            <motion.div initial={{
          opacity: 0,
          scale: 0.9,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.9,
          y: 20
        }} transition={{
          type: "spring",
          damping: 25,
          stiffness: 300
        }} className="relative rounded-2xl shadow-2xl p-8 max-w-md w-full overflow-hidden bg-[#1a1a1a]">
              
              <button onClick={() => {
            setShowSignUpModal(false);
            setSignUpError('');
          }} className="absolute top-4 right-4 p-2 hover:bg-gray-700 rounded-lg transition-colors z-10">
                <X className="w-5 h-5 text-white" />
              </button>
              
              <div className="relative">
                {/* Logo - Larger and transparent background */}
                <div className="flex items-center justify-center mb-8">
                  <div className="w-32 h-32 flex items-center justify-center">
                    <img src="https://storage.googleapis.com/storage.magicpath.ai/user/317254588875026432/assets/4ec1c6b4-0b96-441a-9580-32b210b8f50f.png" alt="StudentQuest Logo" className="w-full h-full object-contain" />
                  </div>
                </div>
                
                <h3 className="text-3xl font-bold mb-2 text-center text-white">Create Account</h3>
                <p className="text-gray-400 mb-8 text-center">
                  Already have an account? <button onClick={() => {
                setShowSignUpModal(false);
                setShowLoginModal(true);
              }} className="text-white hover:underline font-medium">Sign in</button>
                </p>
                
                <form onSubmit={handleSignUp} className="space-y-5">
                  {signUpError && <div className="bg-red-900/20 border-2 border-red-800 rounded-xl p-4">
                      <p className="text-sm text-red-400 text-center">{signUpError}</p>
                    </div>}
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input id="firstName" type="text" value={signUpFirstName} onChange={e => setSignUpFirstName(e.target.value)} placeholder="First Name" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input id="lastName" type="text" value={signUpLastName} onChange={e => setSignUpLastName(e.target.value)} placeholder="Last Name" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input id="signupEmail" type="email" value={signUpEmail} onChange={e => setSignUpEmail(e.target.value)} placeholder="Email address" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <input id="phone" type="tel" value={signUpPhone} onChange={e => setSignUpPhone(e.target.value)} placeholder="Phone number" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                      <input id="signupPassword" type="password" value={signUpPassword} onChange={e => setSignUpPassword(e.target.value)} placeholder="Password" required className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-gray-700 bg-[#2a2a2a] text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" />
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full py-4 px-6 bg-blue-600 text-white rounded-lg font-semibold text-base hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                    Sign Up
                  </button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-[#1a1a1a] text-gray-400">OR</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.02 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                      </svg>
                    </button>
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                    </button>
                    <button type="button" className="py-3 px-4 bg-[#2a2a2a] border border-gray-700 rounded-xl hover:bg-gray-700 transition-colors flex items-center justify-center">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="white">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>

      {/* Question Modal */}
      <AnimatePresence>
        {showQuestionModal && <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowQuestionModal(false)} />
            <motion.div initial={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md w-full" style={{
          backgroundColor: isDarkTheme ? 'rgba(30, 30, 30, 0.98)' : '#FFFFFF'
        }}>
              <button onClick={() => setShowQuestionModal(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
              
              <h3 className="text-2xl font-bold mb-2">Ask us a question</h3>
              <p className="text-[var(--text-subtle)] mb-6">
                We'll get back to you as soon as possible
              </p>
              
              <form onSubmit={handleSubmitQuestion} className="space-y-4">
                <textarea value={questionText} onChange={e => setQuestionText(e.target.value)} placeholder="Type your question here..." required rows={5} className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors resize-none" style={{
              backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
              borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : '#E6E6E6',
              color: isDarkTheme ? '#FFFFFF' : '#0A0A0A'
            }} />
                
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowQuestionModal(false)} className="flex-1 px-6 py-3 border-2 border-[var(--accent)] text-[var(--accent)] rounded-xl text-sm font-semibold hover:bg-[var(--accent)]/8 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>}
      </AnimatePresence>

      {/* Email Popup Modal */}
      <AnimatePresence>
        {showEmailPopup && <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-end p-0 md:p-4">
            <motion.div initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowEmailPopup(false)} />
            <motion.div initial={{
          opacity: 0,
          x: 400
        }} animate={{
          opacity: 1,
          x: 0
        }} exit={{
          opacity: 0,
          x: 400
        }} transition={{
          type: "spring",
          damping: 25,
          stiffness: 300
        }} className="relative rounded-t-2xl md:rounded-2xl shadow-2xl p-8 w-full md:max-w-md h-[90vh] md:h-auto overflow-y-auto" style={{
          backgroundColor: isDarkTheme ? 'rgba(30, 30, 30, 0.98)' : '#FFFFFF'
        }}>
              <button onClick={() => setShowEmailPopup(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
                  <Mail className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-2 text-center">Send Email</h3>
              <p className="text-[var(--text-subtle)] mb-6 text-center">
                We'll help you compose your message
              </p>
              
              <form onSubmit={handleSendEmail} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="email-to" className="text-sm font-semibold block">To:</label>
                  <input id="email-to" type="email" value={emailTo} onChange={e => setEmailTo(e.target.value)} required className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : '#E5E7EB',
                color: isDarkTheme ? '#FFFFFF' : '#0A0A0A'
              }} />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email-subject" className="text-sm font-semibold block">Subject:</label>
                  <input id="email-subject" type="text" value={emailSubject} onChange={e => setEmailSubject(e.target.value)} required className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : '#E5E7EB',
                color: isDarkTheme ? '#FFFFFF' : '#0A0A0A'
              }} />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email-body" className="text-sm font-semibold block">Message:</label>
                  <textarea id="email-body" value={emailBody} onChange={e => setEmailBody(e.target.value)} placeholder="Type your message here..." rows={8} className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all resize-none" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : '#E5E7EB',
                color: isDarkTheme ? '#FFFFFF' : '#0A0A0A'
              }} />
                </div>
                
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowEmailPopup(false)} className="flex-1 px-6 py-3 border-2 border-[var(--accent)] text-[var(--accent)] rounded-xl text-sm font-semibold hover:bg-[var(--accent)]/8 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg flex items-center justify-center gap-2">
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>}
      </AnimatePresence>

      {/* Header */}
      <motion.header initial={{
      y: -100
    }} animate={{
      y: 0
    }} className="sticky top-0 z-50 backdrop-blur-sm border-b border-[var(--stroke)] transition-all duration-300" style={{
      backgroundColor: isDarkTheme ? 'rgba(10, 27, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)'
    }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <img src="https://storage.googleapis.com/storage.magicpath.ai/user/317254588875026432/assets/4ec1c6b4-0b96-441a-9580-32b210b8f50f.png" alt="StudentQuest Logo" className="h-16 md:h-16 w-auto object-contain" style={{
              imageRendering: 'auto',
              objectFit: "contain",
              objectPosition: "50% 50%",
              opacity: "1"
            }} />
              <span className="text-3xl font-bold">StudentQuest</span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Home</a>
              <a href="#features" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Features</a>
              <a href="#pricing" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Pricing</a>
              <a href="#press" className="text-sm font-medium hover:text-[var(--accent)] transition-colors" style={{
              display: "none"
            }}>Press</a>
              <button onClick={() => handleOpenEmail('Job Application')} className="text-sm font-medium hover:text-[var(--accent)] transition-colors">
                Jobs
              </button>
              <button onClick={() => setShowLoginModal(true)} className="text-sm font-medium hover:text-[var(--accent)] transition-colors">
                Manage Subscription
              </button>
            </nav>

            {/* Theme Toggle + Login Button Desktop */}
            <div className="hidden md:flex items-center gap-3">
              {/* Theme Toggle Button */}
              <button onClick={toggleTheme} role="switch" aria-checked={isDarkTheme} aria-label={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"} className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-[var(--stroke)] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2" style={{
              minWidth: '44px',
              minHeight: '44px'
            }}>
                {isDarkTheme ? <Sun className="w-6 h-6 text-[var(--text)]" /> : <Moon className="w-6 h-6 text-[var(--text)]" />}
              </button>
              
              {/* Login Button */}
              <button onClick={() => setShowLoginModal(true)} className="px-6 py-2.5 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
                Login
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 hover:bg-[var(--stroke)] rounded-lg transition-colors">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && <motion.div initial={{
          opacity: 0,
          height: 0
        }} animate={{
          opacity: 1,
          height: 'auto'
        }} exit={{
          opacity: 0,
          height: 0
        }} className="md:hidden py-4 border-t border-[var(--stroke)]">
              <nav className="flex flex-col gap-4">
                <a href="#" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Home</a>
                <a href="#features" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Features</a>
                <a href="#pricing" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Pricing</a>
                <a href="#press" className="text-sm font-medium hover:text-[var(--accent)] transition-colors">Press</a>
                <button onClick={() => {
              handleOpenEmail('Job Application');
              setMobileMenuOpen(false);
            }} className="text-sm font-medium hover:text-[var(--accent)] transition-colors">
                  Jobs
                </button>
                <button onClick={() => {
              setShowLoginModal(true);
              setMobileMenuOpen(false);
            }} className="text-sm font-medium hover:text-[var(--accent)] transition-colors">
                  Manage Subscription
                </button>
                
                {/* Theme Toggle Mobile */}
                <button onClick={toggleTheme} role="switch" aria-checked={isDarkTheme} aria-label={isDarkTheme ? "Switch to light theme" : "Switch to dark theme"} className="flex items-center gap-2 text-sm font-medium py-2 px-3 rounded-lg hover:bg-[var(--stroke)] transition-colors">
                  {isDarkTheme ? <>
                      <Sun className="w-5 h-5" />
                      <span>Light Mode</span>
                    </> : <>
                      <Moon className="w-5 h-5" />
                      <span>Dark Mode</span>
                    </>}
                </button>
                
                <div className="flex flex-col gap-2 mt-4">
                  <a href="#" className="hover:opacity-80 transition-opacity">
                    <img src={isDarkTheme ? "https://tools.applemediaservices.com/api/badges/download-on-the-app-store/white/en-us?size=250x83" : "https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83"} alt="Download on App Store" className="h-10" />
                  </a>
                  <a href="#" className="hover:opacity-80 transition-opacity">
                    <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" className="h-14" />
                  </a>
                </div>
              </nav>
            </motion.div>}
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden">
        {isDarkTheme && <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
        background: 'radial-gradient(600px 400px at 75% 40%, rgba(10, 88, 255, 0.16), transparent 70%)'
      }}></div>}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Text (moved more to the left) */}
            <motion.div initial="initial" animate="animate" variants={staggerChildren} className="space-y-8 lg:pr-12">
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-3 rounded-full px-4 py-2" style={{
              backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(10, 88, 255, 0.1)',
              border: `1px solid ${isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(10, 88, 255, 0.2)'}`
            }}>
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white"></div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-white"></div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-white"></div>
                </div>
                <span className="text-sm font-medium" style={{
                color: isDarkTheme ? 'rgba(255,255,255,0.9)' : 'rgba(10,10,10,0.9)'
              }}>
                  Loved by 2M+ students
                </span>
                <span className="text-sm" style={{
                color: isDarkTheme ? 'rgba(255,255,255,0.7)' : 'rgba(10,10,10,0.7)'
              }}>•</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium" style={{
                  color: isDarkTheme ? 'rgba(255,255,255,0.9)' : 'rgba(10,10,10,0.9)'
                }}>
                    4.9 rating
                  </span>
                </div>
              </motion.div>

              <motion.div variants={fadeInUp} className="space-y-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
                  Meet StudentQuest
                </h1>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold leading-tight" style={{
                color: isDarkTheme ? 'rgba(255,255,255,0.7)' : 'rgba(10,10,10,0.6)'
              }}>
                  Unlock your journey and<br />
                  student life all in one place.
                </h2>
              </motion.div>

              <motion.p variants={fadeInUp} className="text-base md:text-lg leading-relaxed max-w-xl" style={{
              color: isDarkTheme ? 'rgba(255,255,255,0.8)' : 'rgba(10,10,10,0.7)'
            }}>
                Manage your assignments, connect with other students, receive guidance and help from AI, and discover institutions.
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <img src={isDarkTheme ? "https://tools.applemediaservices.com/api/badges/download-on-the-app-store/white/en-us?size=250x83" : "https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/en-us?size=250x83"} alt="Download on App Store" className="h-14" />
                </a>
                <a href="#" className="hover:opacity-80 transition-opacity">
                  <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" className="h-20 -my-3" />
                </a>
              </motion.div>
            </motion.div>

            {/* Right Column - Phone Mockups (unchanged) */}
            <motion.div initial={{
            opacity: 0,
            scale: 0.9
          }} animate={{
            opacity: 1,
            scale: 1
          }} transition={{
            duration: 0.8,
            delay: 0.2
          }} className="relative flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-2xl">
                {/* Phone 1 - Scanner */}
                <motion.div animate={{
                y: [0, -10, 0],
                rotate: [-2, -1, -2]
              }} transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }} className="relative z-10 w-64 md:w-80 mx-auto lg:ml-0 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                  <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                    <div className="bg-blue-600 text-white p-4 text-center font-semibold">
                      AI Pal
                    </div>
                    <div className="bg-gray-100 p-6 space-y-4 min-h-[500px] flex flex-col items-center justify-center">
                      <div className="w-full aspect-[3/4] bg-white rounded-2xl border-4 border-blue-500 border-dashed flex items-center justify-center relative overflow-hidden shadow-lg">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white"></div>
                        <div className="relative text-center p-6">
                          <Book className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                          <div className="space-y-2">
                            <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold inline-block">
                              AP Bio Unit 3
                            </div>
                            <div className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold inline-block">
                              Due Friday
                            </div>
                            <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold inline-block">
                              Practice Quiz
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Arrow */}
                <motion.div animate={{
                x: [0, 10, 0]
              }} transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }} className="absolute top-1/2 left-1/2 transform -translate-y-1/2 z-20 hidden lg:block">
                  <ArrowRight className="w-12 h-12" style={{
                  color: isDarkTheme ? 'rgba(255,255,255,0.6)' : 'rgba(10,88,255,0.6)'
                }} />
                </motion.div>

                {/* Phone 2 - Results */}
                <motion.div animate={{
                y: [0, 10, 0],
                rotate: [2, 1, 2]
              }} transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }} className="relative lg:absolute lg:right-0 lg:top-20 w-64 md:w-80 mx-auto lg:mx-0 mt-8 lg:mt-0 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                  <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                    <div className="bg-blue-600 text-white p-4 text-center font-semibold">
                      Social
                    </div>
                    <div className="bg-gray-50 p-6 space-y-4 min-h-[500px]">
                      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                        <div className="flex items-center gap-3 mb-3">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                          <span className="font-semibold text-sm">Study Plan</span>
                        </div>
                        <div className="space-y-2 text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span>Tasks</span>
                            <span className="font-semibold text-gray-900">8 items</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Time</span>
                            <span className="font-semibold text-gray-900">3.5 hours</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Resources</span>
                            <span className="font-semibold text-gray-900">12 links</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-sm">Readiness</span>
                          <span className="text-xl font-bold text-blue-600">7/10</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{
                          width: '70%'
                        }}></div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {['Review Chapter 3', 'Practice Problems', 'Make Flashcards'].map((task, i) => <div key={`task-${i}`} className="bg-white rounded-lg p-3 shadow-sm border border-gray-200 flex items-center gap-3">
                            <div className="w-5 h-5 rounded border-2 border-gray-300"></div>
                            <span className="text-sm text-gray-700">{task}</span>
                          </div>)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section - SAME AS BEFORE */}
      <section id="features" className="py-20 md:py-32 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="initial" whileInView="animate" viewport={{
          once: true
        }} variants={staggerChildren} className="text-center mb-16">
            <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-bold mb-4">
              Our Features
            </motion.h2>
          </motion.div>

          {/* AI Pal Features Carousel */}
          <div className="relative" role="region" aria-label="AI Pal features">
            {/* Carousel Container */}
            <div ref={carouselRef} onKeyDown={handleCarouselKeyDown} tabIndex={0} className="overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 focus:outline-none" style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}>
              <div className="flex gap-8 px-4 lg:px-0" style={{
              width: 'fit-content'
            }}>
                {allAIPalFeatures.map(feature => <article key={`carousel-feature-${feature.id}`} className="snap-start rounded-2xl p-8 shadow-lg border hover:shadow-xl transition-all duration-300 flex-shrink-0" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E6E6E6',
                width: 'calc(100vw - 3rem)',
                maxWidth: '400px',
                willChange: 'transform'
              }}>
                    <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6" aria-hidden="true">
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                    <p className="text-[var(--text-subtle)] mb-4 leading-relaxed">{feature.subtext}</p>
                    <a href="#" className="text-[var(--accent)] font-medium hover:opacity-80 transition-opacity inline-flex items-center gap-1" aria-label={`See how ${feature.title} works`}>
                      <span>See how it works →</span>
                    </a>
                  </article>)}
              </div>
            </div>

            {/* Scroll indicator dots (optional, for mobile) */}
            <div className="flex justify-center gap-2 mt-6 lg:hidden">
              {Array.from({
              length: Math.min(8, allAIPalFeatures.length)
            }).map((_, i) => <div key={`dot-${i}`} className="w-2 h-2 rounded-full" style={{
              backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.3)' : 'rgba(10,10,10,0.3)'
            }} aria-hidden="true" />)}
            </div>
          </div>
        </div>
      </section>

      {/* App Showcase Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Experience the App</h2>
            <p className="text-xl text-[var(--text-subtle)] max-w-2xl mx-auto">
              See how StudentQuest transforms your academic journey with intuitive design and powerful features
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Phone Mockup 1 - Dashboard */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="flex flex-col items-center">
              <div className="w-64 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 text-center font-semibold">
                    Dashboard
                  </div>
                  <div className="bg-gray-50 p-4 space-y-3 min-h-[450px]">
                    <div className="bg-white rounded-xl p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm">Today's Tasks</span>
                        <span className="text-xs text-blue-600 font-semibold">5 left</span>
                      </div>
                      <div className="space-y-2">
                        {['Math Homework', 'Essay Draft', 'Study Biology'].map((task, i) => <div key={`dash-task-${i}`} className="flex items-center gap-2 text-xs">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-gray-700">{task}</span>
                          </div>)}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl p-4">
                      <span className="text-xs font-semibold text-purple-800">Weekly Streak</span>
                      <div className="text-2xl font-bold text-purple-900 mt-1">7 Days 🔥</div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-center font-semibold text-lg">Homescreen</p>
              <p className="text-sm text-[var(--text-subtle)] text-center">Stay on top of your goals</p>
            </motion.div>

            {/* Phone Mockup 2 - AI Assistant */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.2
          }} className="flex flex-col items-center">
              <div className="w-64 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 text-center font-semibold">
                    AI Coach
                  </div>
                  <div className="bg-gray-50 p-4 space-y-3 min-h-[450px]">
                    <div className="bg-blue-500 text-white rounded-2xl rounded-br-sm p-3 text-sm max-w-[80%]">
                      How should I study for my bio exam?
                    </div>
                    <div className="bg-white rounded-2xl rounded-bl-sm p-3 text-sm shadow-sm max-w-[85%] ml-auto">
                      <p className="text-gray-800 mb-2">Based on your schedule, here's your plan:</p>
                      <ul className="space-y-1 text-xs text-gray-600">
                        <li>• Review notes (30 min)</li>
                        <li>• Practice questions</li>
                        <li>• Create flashcards</li>
                      </ul>
                    </div>
                    <div className="flex justify-center py-2">
                      <Brain className="w-6 h-6 text-green-500 animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-center font-semibold text-lg">Campus News</p>
              <p className="text-sm text-[var(--text-subtle)] text-center">Get personalized help anytime</p>
            </motion.div>

            {/* Phone Mockup 3 - Calendar */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.3
          }} className="flex flex-col items-center">
              <div className="w-64 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                  <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-4 text-center font-semibold">
                    Schedule
                  </div>
                  <div className="bg-gray-50 p-4 space-y-2 min-h-[450px]">
                    {[{
                    time: '9:00 AM',
                    event: 'Math Class',
                    color: 'bg-blue-100 text-blue-700'
                  }, {
                    time: '11:00 AM',
                    event: 'Study Session',
                    color: 'bg-green-100 text-green-700'
                  }, {
                    time: '2:00 PM',
                    event: 'Club Meeting',
                    color: 'bg-purple-100 text-purple-700'
                  }, {
                    time: '4:00 PM',
                    event: 'Homework',
                    color: 'bg-orange-100 text-orange-700'
                  }].map((item, i) => <div key={`cal-${i}`} className={`${item.color} rounded-lg p-3`}>
                        <div className="text-xs font-semibold">{item.time}</div>
                        <div className="text-sm font-bold">{item.event}</div>
                      </div>)}
                  </div>
                </div>
              </div>
              <p className="mt-6 text-center font-semibold text-lg">Discover</p>
              <p className="text-sm text-[var(--text-subtle)] text-center">Organize your entire day</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Used by people you know Section */}
      <section className="py-20 md:py-32" aria-label="People using StudentQuest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 id="used-by-people-you-know" className="text-4xl md:text-5xl font-bold">
              Used by people you know
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {mediaItems.map((media, index) => <motion.figure key={`media-${index}`} initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.05
          }} role="figure" className="group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1" style={{
            backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            border: `1px solid ${isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
            aspectRatio: '4/3',
            contentVisibility: 'auto'
          }}>
                {media.type === 'image' ? <img src={media.src} alt={media.alt} loading="lazy" className="w-full h-full object-cover" /> : <video muted autoPlay loop playsInline preload="none" poster={media.poster} aria-label={media.alt} className="w-full h-full object-cover">
                    <source src={media.src} type="video/mp4" />
                  </video>}
                
                {media.caption && <figcaption className="absolute bottom-0 left-0 right-0 p-3 text-sm text-white font-medium bg-gradient-to-t from-black/80 to-transparent">
                    {media.caption}
                  </figcaption>}
              </motion.figure>)}
          </div>
        </div>
      </section>

      {/* What does StudentQuest include? Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              What does StudentQuest include?
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Phone Mock */}
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="order-2 lg:order-1 flex justify-center">
              <div className="w-72 md:w-80 bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                <div className="bg-gray-800 rounded-[2.5rem] overflow-hidden">
                  {/* Dynamic phone header based on selected card */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 text-center font-semibold">
                    {selectedIncludeCard === 0 && <span>AI Pal</span>}
                    {selectedIncludeCard === 1 && <span>Social</span>}
                    {selectedIncludeCard === 2 && <span>Home</span>}
                    {selectedIncludeCard === 3 && <span>Discover</span>}
                    {selectedIncludeCard === 4 && <span>Campus</span>}
                  </div>

                  {/* Phone content area */}
                  <div className="bg-gray-50 p-6 space-y-4 min-h-[520px]">
                    {/* Card 0: AI Pal */}
                    {selectedIncludeCard === 0 && <div className="space-y-4">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <Brain className="w-5 h-5 text-blue-500" />
                            <span className="font-semibold text-sm">Assignment Coach • Smart tips • 1/1</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-blue-700">Skills</div>
                              <div className="text-blue-600 text-lg font-semibold">8/10</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-green-700">Progress</div>
                              <div className="text-green-600 text-lg font-semibold">75%</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-purple-700">Time</div>
                              <div className="text-purple-600 text-lg font-semibold">2h</div>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{
                        width: '60%'
                      }}></div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                            Continue
                          </button>
                          <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold">
                            Skip
                          </button>
                        </div>
                      </div>}

                    {/* Card 1: Social */}
                    {selectedIncludeCard === 1 && <div className="space-y-4">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <Users className="w-5 h-5 text-blue-500" />
                            <span className="font-semibold text-sm">Today on StudentQuest • 1/1</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-blue-700">Posts</div>
                              <div className="text-blue-600 text-lg font-semibold">24</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-green-700">Replies</div>
                              <div className="text-green-600 text-lg font-semibold">16</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-purple-700">Clubs</div>
                              <div className="text-purple-600 text-lg font-semibold">5</div>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{
                        width: '80%'
                      }}></div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                            View Feed
                          </button>
                          <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold">
                            Post
                          </button>
                        </div>
                      </div>}

                    {/* Card 2: Home */}
                    {selectedIncludeCard === 2 && <div className="space-y-4">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <Calendar className="w-5 h-5 text-blue-500" />
                            <span className="font-semibold text-sm">Today's Plan • 1/1</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-blue-700">Tasks</div>
                              <div className="text-blue-600 text-lg font-semibold">12</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-green-700">Events</div>
                              <div className="text-green-600 text-lg font-semibold">3</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-purple-700">Focus</div>
                              <div className="text-purple-600 text-lg font-semibold">2h</div>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-orange-600 h-2 rounded-full" style={{
                        width: '45%'
                      }}></div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                            Start Day
                          </button>
                          <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold">
                            Schedule
                          </button>
                        </div>
                      </div>}

                    {/* Card 3: Discover */}
                    {selectedIncludeCard === 3 && <div className="space-y-4">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <GraduationCap className="w-5 h-5 text-blue-500" />
                            <span className="font-semibold text-sm">Campus Spotlight • 1/1</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-blue-700">Majors</div>
                              <div className="text-blue-600 text-lg font-semibold">150+</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-green-700">Tuition</div>
                              <div className="text-green-600 text-lg font-semibold">$$$</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-purple-700">Visits</div>
                              <div className="text-purple-600 text-lg font-semibold">Open</div>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-purple-600 h-2 rounded-full" style={{
                        width: '90%'
                      }}></div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                            Explore
                          </button>
                          <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold">
                            Compare
                          </button>
                        </div>
                      </div>}

                    {/* Card 4: Campus */}
                    {selectedIncludeCard === 4 && <div className="space-y-4">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                          <div className="flex items-center gap-3 mb-3">
                            <Newspaper className="w-5 h-5 text-blue-500" />
                            <span className="font-semibold text-sm">Morning Brief • 1/1</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-blue-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-blue-700">Sports</div>
                              <div className="text-blue-600 text-lg font-semibold">5</div>
                            </div>
                            <div className="bg-green-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-green-700">Clubs</div>
                              <div className="text-green-600 text-lg font-semibold">12</div>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-3 text-center">
                              <div className="font-bold text-purple-700">Notices</div>
                              <div className="text-purple-600 text-lg font-semibold">8</div>
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{
                        width: '70%'
                      }}></div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold">
                            Read More
                          </button>
                          <button className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold">
                            Share
                          </button>
                        </div>
                      </div>}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right: Card Stack */}
            <motion.div initial={{
            opacity: 0,
            x: 30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="order-1 lg:order-2">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Card 1: Academic Help with AI */}
                <button onClick={() => setSelectedIncludeCard(0)} aria-pressed={selectedIncludeCard === 0} className="rounded-xl p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                border: `2px solid ${selectedIncludeCard === 0 ? isDarkTheme ? '#3B82F6' : '#3B82F6' : isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)'}`,
                boxShadow: selectedIncludeCard === 0 ? '0 4px 12px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-4" aria-hidden="true">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Academic Help with AI</h3>
                  <p className="text-sm text-[var(--text-subtle)] leading-relaxed">
                    Get step-by-step help on classes, essays, study plans, and practice questions that adapt to you. It breaks tasks down, gives examples, and shows how to improve—fast.
                  </p>
                </button>

                {/* Card 2: Connect with peers */}
                <button onClick={() => setSelectedIncludeCard(1)} aria-pressed={selectedIncludeCard === 1} className="rounded-xl p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                border: `2px solid ${selectedIncludeCard === 1 ? isDarkTheme ? '#3B82F6' : '#3B82F6' : isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)'}`,
                boxShadow: selectedIncludeCard === 1 ? '0 4px 12px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-4" aria-hidden="true">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Connect with peers</h3>
                  <p className="text-sm text-[var(--text-subtle)] leading-relaxed">
                    Join real classmates and nearby students, share posts, ask questions, and get feedback. Build your circle and learn together, safely and respectfully.
                  </p>
                </button>

                {/* Card 3: Manage Tasks */}
                <button onClick={() => setSelectedIncludeCard(2)} aria-pressed={selectedIncludeCard === 2} className="rounded-xl p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                border: `2px solid ${selectedIncludeCard === 2 ? isDarkTheme ? '#3B82F6' : '#3B82F6' : isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)'}`,
                boxShadow: selectedIncludeCard === 2 ? '0 4px 12px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600 mb-4" aria-hidden="true">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Manage Tasks</h3>
                  <p className="text-sm text-[var(--text-subtle)] leading-relaxed">
                    Track homework, tests, and deadlines in one clean list. Set reminders, mark progress, and see what to do next without the clutter.
                  </p>
                </button>

                {/* Card 4: Discover Institutions */}
                <button onClick={() => setSelectedIncludeCard(3)} aria-pressed={selectedIncludeCard === 3} className="rounded-xl p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                border: `2px solid ${selectedIncludeCard === 3 ? isDarkTheme ? '#3B82F6' : '#3B82F6' : isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)'}`,
                boxShadow: selectedIncludeCard === 3 ? '0 4px 12px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-4" aria-hidden="true">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Discover Institutions</h3>
                  <p className="text-sm text-[var(--text-subtle)] leading-relaxed">
                    Explore high schools, colleges, and programs with clear snapshots—requirements, majors, deadlines, tours, and links—so you can compare and decide with confidence.
                  </p>
                </button>

                {/* Card 5: News - Spans both columns on desktop */}
                <button onClick={() => setSelectedIncludeCard(4)} aria-pressed={selectedIncludeCard === 4} className="md:col-span-2 rounded-xl p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2" style={{
                backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
                border: `2px solid ${selectedIncludeCard === 4 ? isDarkTheme ? '#3B82F6' : '#3B82F6' : isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)'}`,
                boxShadow: selectedIncludeCard === 4 ? '0 4px 12px rgba(59, 130, 246, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
              }}>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 mb-4" aria-hidden="true">
                    <Newspaper className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">News</h3>
                  <p className="text-sm text-[var(--text-subtle)] leading-relaxed">
                    Daily student-focused briefs—from school sports and clubs to academic updates—so you know what matters on campus and nearby, at a glance.
                  </p>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section id="jobs" className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              Jobs
            </h2>
            <p className="text-xl text-[var(--text-subtle)] max-w-2xl mx-auto">
              Ways to make money with StudentQuest.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Card 1: New Feature Ideas */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="rounded-2xl p-8 shadow-lg border hover:shadow-xl transition-all duration-300" style={{
            backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E6E6E6'
          }}>
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Give Us New Ideas for Our App</h3>
              <p className="text-[var(--text-subtle)] mb-6 leading-relaxed">
                Create posts or videos showcasing your ideas for new features, improvements, or design updates. If your idea gets selected, you get paid for helping shape StudentQuest.
              </p>
              <button onClick={() => handleOpenEmail('New feature ideas')} className="w-full py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                Interested
              </button>
            </motion.div>

            {/* Card 2: Marketing & Content */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.2
          }} className="rounded-2xl p-8 shadow-lg border hover:shadow-xl transition-all duration-300" style={{
            backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E6E6E6'
          }}>
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <Play className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Work With Us to Make Advertising Content</h3>
              <p className="text-[var(--text-subtle)] mb-6 leading-relaxed">
                Record videos, make creative content, appear in promotional material, or help us create ads for TikTok, Instagram, YouTube, and more. Earn money for each piece of content you produce.
              </p>
              <button onClick={() => handleOpenEmail('Marketing Job')} className="w-full py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                Interested
              </button>
            </motion.div>

            {/* Card 3: Software Development */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.3
          }} className="rounded-2xl p-8 shadow-lg border hover:shadow-xl transition-all duration-300" style={{
            backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E6E6E6'
          }}>
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Programmer • Designer • Backend Developer</h3>
              <p className="text-[var(--text-subtle)] mb-6 leading-relaxed">
                Help us build StudentQuest. Code new features, design UI, create backend systems, improve performance, or work on customer service tools. Various roles available depending on skills.
              </p>
              <button onClick={() => handleOpenEmail('Development Job')} className="w-full py-3 px-6 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl">
                Interested
              </button>
            </motion.div>
          </div>

          {/* Footer text */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          delay: 0.4
        }} className="text-center">
            <p className="text-[var(--text-subtle)]">
              Email us for any questions, concerns, or if you want to work together!
            </p>
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 md:py-32 relative overflow-hidden">
        {isDarkTheme && <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
        background: 'radial-gradient(800px 600px at 50% 50%, rgba(10, 88, 255, 0.1), transparent 70%)'
      }}></div>}
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Pricing</h2>
            <p className="text-xl text-[var(--text-subtle)] max-w-2xl mx-auto">
              Choose the plan that works best for your academic journey
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }} className="rounded-2xl p-8 shadow-lg border relative hover:shadow-xl transition-all duration-300" style={{
            backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : '#E6E6E6'
          }}>
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Free</h3>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-5xl font-bold">$0</span>
                  <span className="text-[var(--text-subtle)]">/month</span>
                </div>
                <p className="text-[var(--text-subtle)]">Perfect for getting started with StudentQuest</p>
              </div>

              <ul className="space-y-4 mb-8">
                {['Basic task management', 'Calendar integration', 'Up to 3 classes tracked', 'Basic AI study helper (10 questions/day)', 'GPA tracker', 'Mobile app access', 'Community support'].map((feature, i) => <li key={`free-feature-${i}`} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-[var(--text)]">{feature}</span>
                </li>)}
              </ul>

              <button className="w-full py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 border-2" style={{
              borderColor: isDarkTheme ? 'rgba(255,255,255,0.3)' : '#D1D5DB',
              color: isDarkTheme ? '#FFFFFF' : '#0A0A0A',
              backgroundColor: 'transparent'
            }}>
                Get Started Free
              </button>
            </motion.div>

            {/* Premium Plan */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.2
          }} className="rounded-2xl p-8 shadow-2xl border-2 relative hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1" style={{
            backgroundColor: isDarkTheme ? 'rgba(10, 88, 255, 0.15)' : '#FFFFFF',
            borderColor: '#3B82F6'
          }}>
              {/* Popular Badge */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
                  Most Popular
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Premium</h3>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-5xl font-bold">$9.99</span>
                  <span className="text-[var(--text-subtle)]">/month</span>
                </div>
                <p className="text-[var(--text-subtle)]">Unlock your full potential with all features</p>
              </div>

              <ul className="space-y-4 mb-8">
                {['Everything in Free', 'Unlimited classes tracked', 'Unlimited AI questions & coaching', 'Advanced study plans & recommendations', 'College fit analysis & comparison', 'Resume builder & interview prep', 'Scholarship & internship finder', 'Club & community service finder', 'Priority support (4-hour response)', 'Offline mode', 'Custom themes & personalization', 'Early access to new features'].map((feature, i) => <li key={`premium-feature-${i}`} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span className="text-[var(--text)]">{feature}</span>
                </li>)}
              </ul>

              <button className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold text-base hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl">
                Start Premium Trial
              </button>

              <p className="text-center text-sm text-[var(--text-subtle)] mt-4">
                7-day free trial • Cancel anytime
              </p>
            </motion.div>
          </div>

          {/* Additional Info */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          delay: 0.4
        }} className="text-center mt-12">
            <p className="text-[var(--text-subtle)] mb-4">
              All plans include bank-level security and data encryption
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--text-subtle)]">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>No credit card required for Free</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Cancel anytime</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Student discounts available</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - Same as before */}
      <footer className="bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              Product
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Download</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Updates</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#jobs" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Guides</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookies</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Social</h4>
              <div className="flex gap-3">
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                  𝕏
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                  in
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors">
                  IG
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                SQ
              </div>
              <span className="font-bold">Student Quest</span>
            </div>
            <p className="text-sm text-gray-400">
              © 2024 Student Quest. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>;
};