import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { LogOut, Bell, Award, Flame, BookOpen, MessageSquare, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import WebcamEmotionDetection from '@/components/WebcamEmotionDetection.jsx';
import AIDoubtsolvingChatbot from '@/components/AIDoubtsolvingChatbot.jsx';
import VideoLectureSystem from '@/components/VideoLectureSystem.jsx';
import FeedbackSystem from '@/components/FeedbackSystem.jsx';
import pb from '@/lib/pocketbaseClient';

const EMOTION_ACTIVITIES = {
    happy: {
        emoji: '😊',
        message: 'You are doing great!',
        color: 'bg-green-50 border-green-200',
        textColor: 'text-green-700',
        activities: [
            '🎯 Take a quiz to test your understanding',
            '📚 Move to the next topic',
            '⭐ Try an advanced problem',
        ]
    },
    neutral: {
        emoji: '😐',
        message: 'Keep going, you are on track!',
        color: 'bg-blue-50 border-blue-200',
        textColor: 'text-blue-700',
        activities: [
            '📖 Continue watching the lecture',
            '📝 Take notes on key points',
            '💡 Try solving a practice problem',
        ]
    },
    confused: {
        emoji: '🤔',
        message: 'Looks like you need some help!',
        color: 'bg-yellow-50 border-yellow-200',
        textColor: 'text-yellow-700',
        activities: [
            '🤖 Ask the AI Chatbot your doubt',
            '🔄 Replay the last 2 minutes',
            '📖 Review your textbook notes',
        ]
    },
    sad: {
        emoji: '😢',
        message: 'Take it easy, you got this!',
        color: 'bg-purple-50 border-purple-200',
        textColor: 'text-purple-700',
        activities: [
            '☕ Take a 5 minute break',
            '🧘 Try a breathing exercise',
            '🎵 Listen to calm music for a bit',
        ]
    },
    frustrated: {
        emoji: '😤',
        message: 'Take a deep breath, relax!',
        color: 'bg-red-50 border-red-200',
        textColor: 'text-red-700',
        activities: [
            '⏸️ Pause the lecture for now',
            '🚶 Take a short walk',
            '💧 Drink some water and rest',
        ]
    },
    angry: {
        emoji: '😠',
        message: 'Take a break, calm yourself!',
        color: 'bg-red-50 border-red-200',
        textColor: 'text-red-700',
        activities: [
            '⏸️ Pause and take a break',
            '🧘 Do a 2 minute breathing exercise',
            '🚶 Step away from screen for a bit',
        ]
    },
    surprised: {
        emoji: '😲',
        message: 'Interesting reaction! Test yourself!',
        color: 'bg-orange-50 border-orange-200',
        textColor: 'text-orange-700',
        activities: [
            '🎯 Take a quick quiz on this topic',
            '📝 Write down what surprised you',
            '🤖 Ask AI chatbot to explain more',
        ]
    },
    fearful: {
        emoji: '😨',
        message: 'Don\'t worry, you can do this!',
        color: 'bg-indigo-50 border-indigo-200',
        textColor: 'text-indigo-700',
        activities: [
            '💪 Remember: every expert was a beginner',
            '📖 Start with easier topics first',
            '🤖 Ask the AI chatbot for help',
        ]
    }
};

const StudentDashboard = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [enrollments, setEnrollments] = useState([]);
    const [achievements, setAchievements] = useState([]);
    const [streaks, setStreaks] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [messages, setMessages] = useState([]);
    const [currentEmotion, setCurrentEmotion] = useState(null);
    const [emotionHistory, setEmotionHistory] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, [currentUser]);

    const fetchDashboardData = async () => {
        if (!currentUser) return;
        try {
            const [enrollmentsData, achievementsData, streaksData, assignmentsData, notificationsData, announcementsData, messagesData] = await Promise.all([
                pb.collection('enrollments').getFullList({
                    filter: `studentId = "${currentUser.id}"`,
                    expand: 'courseId',
                    $autoCancel: false
                }),
                pb.collection('achievements').getFullList({
                    filter: `studentId = "${currentUser.id}"`,
                    sort: '-earnedDate',
                    $autoCancel: false
                }),
                pb.collection('streaks').getFullList({
                    filter: `studentId = "${currentUser.id}"`,
                    $autoCancel: false
                }),
                pb.collection('assignments').getFullList({
                    sort: 'dueDate',
                    $autoCancel: false
                }),
                pb.collection('notifications').getFullList({
                    filter: `userId = "${currentUser.id}" && isRead = false`,
                    sort: '-createdDate',
                    $autoCancel: false
                }),
                pb.collection('announcements').getFullList({
                    sort: '-createdDate',
                    $autoCancel: false
                }),
                pb.collection('messages').getFullList({
                    filter: `recipientId = "${currentUser.id}"`,
                    sort: '-sentDate',
                    expand: 'senderId',
                    $autoCancel: false
                })
            ]);

            setEnrollments(enrollmentsData);
            setAchievements(achievementsData);
            setStreaks(streaksData[0] || { currentStreak: 0, longestStreak: 0 });
            setAssignments(assignmentsData.slice(0, 5));
            setNotifications(notificationsData);
            setAnnouncements(announcementsData.slice(0, 3));
            setMessages(messagesData.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleEmotionDetected = (emotion, suggestions) => {
        setCurrentEmotion(emotion);
        setEmotionHistory(prev => [...prev.slice(-4), {
            emotion,
            time: new Date().toLocaleTimeString(),
        }]);
        toast({
            title: `${EMOTION_ACTIVITIES[emotion]?.emoji || '😐'} Emotion Detected: ${emotion}`,
            description: EMOTION_ACTIVITIES[emotion]?.message || 'Keep going!',
        });
    };

    const emotionData = currentEmotion ? EMOTION_ACTIVITIES[currentEmotion] : null;

    return (
        <>
            <Helmet>
                <title>Student Dashboard | EduPlatform</title>
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <header className="bg-white shadow-sm border-b">
                    <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="relative">
                                <Bell className="w-5 h-5" />
                                {notifications.length > 0 && (
                                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />
                                )}
                            </Button>
                            <div className="text-right">
                                <p className="font-semibold text-gray-900">{currentUser?.email}</p>
                                <p className="text-sm text-gray-500">Class {currentUser?.class || 'N/A'}</p>
                            </div>
                            <Button variant="outline" onClick={handleLogout}>
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-6 py-8">

                    {/* Emotion Activity Banner */}
                    {emotionData && (
                        <div className={`mb-6 p-4 rounded-xl border-2 ${emotionData.color}`}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className={`text-lg font-bold ${emotionData.textColor} mb-1`}>
                                        {emotionData.emoji} Current Emotion: {currentEmotion?.toUpperCase()}
                                    </h3>
                                    <p className={`text-sm ${emotionData.textColor} mb-3`}>{emotionData.message}</p>
                                    <div className="space-y-1">
                                        <p className={`text-sm font-semibold ${emotionData.textColor}`}>Suggested Activities:</p>
                                        {emotionData.activities.map((activity, i) => (
                                            <p key={i} className={`text-sm ${emotionData.textColor}`}>{activity}</p>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500 mb-2">Recent Emotions:</p>
                                    {emotionHistory.slice(-3).reverse().map((h, i) => (
                                        <p key={i} className="text-xs text-gray-500">
                                            {EMOTION_ACTIVITIES[h.emotion]?.emoji} {h.emotion} - {h.time}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid lg:grid-cols-3 gap-6 mb-8">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="w-5 h-5 text-yellow-500" />
                                    Achievements
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{achievements.length}</p>
                                <p className="text-sm text-gray-500">Badges Earned</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Flame className="w-5 h-5 text-orange-500" />
                                    Current Streak
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{streaks?.currentStreak || 0}</p>
                                <p className="text-sm text-gray-500">Days • Longest: {streaks?.longestStreak || 0}</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-blue-500" />
                                    Enrolled Courses
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{enrollments.length}</p>
                                <p className="text-sm text-gray-500">Active Courses</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Tabs defaultValue="overview" className="space-y-6">
                        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="courses">Courses</TabsTrigger>
                            <TabsTrigger value="videos">Video Lectures</TabsTrigger>
                            <TabsTrigger value="messages">Messages</TabsTrigger>
                            <TabsTrigger value="feedback">Feedback</TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="space-y-6">
                            <div className="grid lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Course Progress</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {enrollments.map(enrollment => (
                                            <div key={enrollment.id}>
                                                <div className="flex justify-between mb-2">
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {enrollment.expand?.courseId?.courseName || 'Course'}
                                                    </span>
                                                    <span className="text-sm text-gray-500">
                                                        {enrollment.completionPercentage || 0}%
                                                    </span>
                                                </div>
                                                <Progress value={enrollment.completionPercentage || 0} />
                                            </div>
                                        ))}
                                        {enrollments.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No enrolled courses yet</p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Clock className="w-5 h-5" />
                                            Upcoming Deadlines
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {assignments.map(assignment => (
                                                <div key={assignment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{assignment.title}</p>
                                                        <p className="text-sm text-gray-500">
                                                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <Badge variant="outline">Pending</Badge>
                                                </div>
                                            ))}
                                            {assignments.length === 0 && (
                                                <p className="text-gray-500 text-center py-4">No upcoming assignments</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Announcements</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {announcements.map(announcement => (
                                            <div key={announcement.id} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                <h4 className="font-semibold text-gray-900 mb-1">{announcement.title}</h4>
                                                <p className="text-sm text-gray-600">{announcement.content}</p>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    {new Date(announcement.created).toLocaleDateString()}
                                                </p>
                                            </div>
                                        ))}
                                        {announcements.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No announcements</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="courses">
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {enrollments.map(enrollment => (
                                    <Card key={enrollment.id}>
                                        <CardHeader>
                                            <CardTitle>{enrollment.expand?.courseId?.courseName || 'Course'}</CardTitle>
                                            <CardDescription>
                                                {enrollment.expand?.courseId?.subject || 'Subject'} • Class {enrollment.expand?.courseId?.class || 'N/A'}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Progress value={enrollment.completionPercentage || 0} className="mb-2" />
                                            <p className="text-sm text-gray-600 mb-4">
                                                {enrollment.completionPercentage || 0}% Complete
                                            </p>
                                            <Badge variant={enrollment.status === 'active' ? 'default' : 'secondary'}>
                                                {enrollment.status || 'Active'}
                                            </Badge>
                                        </CardContent>
                                    </Card>
                                ))}
                                {enrollments.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-gray-500">
                                        No enrolled courses. Contact your teacher to enroll.
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="videos">
                            <VideoLectureSystem />
                        </TabsContent>

                        <TabsContent value="messages">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <MessageSquare className="w-5 h-5" />
                                        Messages
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {messages.map(message => (
                                            <div key={message.id} className="p-4 bg-gray-50 rounded-lg">
                                                <div className="flex justify-between items-start mb-2">
                                                    <p className="font-semibold text-gray-900">{message.subject}</p>
                                                    <Badge variant={message.isRead ? 'secondary' : 'default'}>
                                                        {message.isRead ? 'Read' : 'New'}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-2">{message.content}</p>
                                                <p className="text-xs text-gray-500">
                                                    From: {message.expand?.senderId?.email || 'Unknown'}
                                                </p>
                                            </div>
                                        ))}
                                        {messages.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No messages</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="feedback">
                            <FeedbackSystem />
                        </TabsContent>
                    </Tabs>
                </main>

                <WebcamEmotionDetection onEmotionDetected={handleEmotionDetected} />
                <AIDoubtsolvingChatbot />
            </div>
        </>
    );
};

export default StudentDashboard;