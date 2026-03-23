import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, TrendingUp, Calendar, MessageSquare, FileText, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import FeedbackSystem from '@/components/FeedbackSystem.jsx';
import pb from '@/lib/pocketbaseClient';

const ParentDashboard = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [childData, setChildData] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [messages, setMessages] = useState([]);
    const [feedback, setFeedback] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, [currentUser]);

    const safeFetch = async (fn) => {
        try { return await fn(); } catch (e) { console.warn('Fetch failed:', e); return null; }
    };

    const safeFetchList = async (fn) => {
        try { return await fn(); } catch (e) { console.warn('Fetch failed:', e); return []; }
    };

    const fetchDashboardData = async () => {
        if (!currentUser) return;

        try {
            const freshParent = await pb.collection('users').getOne(currentUser.id, {
                $autoCancel: false
            });

            const childId = freshParent.childId;

            if (!childId) {
                toast({
                    title: 'No Child Linked',
                    description: 'Please contact administration to link your child account',
                    variant: 'destructive'
                });
                return;
            }

            // Fetch each collection independently so one failure doesn't block others
            const child = await safeFetch(() =>
                pb.collection('users').getOne(childId, { $autoCancel: false })
            );

            const coursesData = await safeFetchList(() =>
                pb.collection('courses').getFullList({ $autoCancel: false })
            );

            const enrollmentsData = await safeFetchList(() =>
                pb.collection('enrollments').getFullList({
                    filter: `studentId = "${childId}"`,
                    $autoCancel: false
                })
            );

            const assignmentsData = await safeFetchList(() =>
                pb.collection('assignments').getFullList({
                    sort: 'dueDate',
                    $autoCancel: false
                })
            );

            const attendanceData = await safeFetchList(() =>
                pb.collection('attendance').getFullList({
                    filter: `studentId = "${childId}"`,
                    sort: '-date',
                    $autoCancel: false
                })
            );

            const analyticsData = await safeFetchList(() =>
                pb.collection('performanceAnalytics').getFullList({
                    filter: `studentId = "${childId}"`,
                    $autoCancel: false
                })
            );

            const messagesData = await safeFetchList(() =>
                pb.collection('messages').getFullList({
                    filter: `recipientId = "${currentUser.id}"`,
                    sort: '-sentDate',
                    $autoCancel: false
                })
            );

            const feedbackData = await safeFetchList(() =>
                pb.collection('feedback').getFullList({
                    filter: `submittedFor = "${childId}"`,
                    sort: '-submittedDate',
                    $autoCancel: false
                })
            );

            // Build course map
            const cMap = {};
            coursesData.forEach(c => { cMap[c.id] = c; });

            // Enrich enrollments with course names
            const enrichedEnrollments = enrollmentsData.map(e => ({
                ...e,
                courseName: cMap[e.courseId]?.courseName || cMap[e.courseId]?.subject || 'Course'
            }));

            if (child) setChildData(child);
            setEnrollments(enrichedEnrollments);
            setAssignments(assignmentsData.slice(0, 5));
            setAttendance(attendanceData.slice(0, 10));
            setAnalytics(analyticsData[0] || null);
            setMessages(messagesData.slice(0, 5));
            setFeedback(feedbackData.slice(0, 5));

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const calculateAttendancePercentage = () => {
        if (attendance.length === 0) return 0;
        const present = attendance.filter(a => a.status === 'present').length;
        return Math.round((present / attendance.length) * 100);
    };

    return (
        <>
            <Helmet>
                <title>Parent Dashboard | EduPlatform</title>
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <header className="bg-white shadow-sm border-b">
                    <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">Parent Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="font-semibold text-gray-900">{currentUser?.name || currentUser?.email}</p>
                                <p className="text-sm text-gray-500">Parent Account</p>
                            </div>
                            <Button variant="outline" onClick={handleLogout}>
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-6 py-8">

                    {childData ? (
                        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white">
                                    <User className="w-6 h-6" />
                                    {childData.name || childData.email}
                                </CardTitle>
                                <CardDescription className="text-white/80">
                                    Class {childData.class || 'N/A'} • {enrollments.length} Enrolled Courses
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    ) : (
                        <Card className="mb-8 border-yellow-200 bg-yellow-50">
                            <CardContent className="py-4">
                                <p className="text-yellow-800 text-center font-medium">
                                    ⚠️ No child account linked. Please contact administration.
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    <div className="grid lg:grid-cols-4 gap-6 mb-8">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-blue-500" />
                                    Average Score
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{analytics?.averageScore || 0}%</p>
                                <p className="text-sm text-gray-500">Overall Performance</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-green-500" />
                                    Attendance
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{calculateAttendancePercentage()}%</p>
                                <p className="text-sm text-gray-500">Present Days</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-purple-500" />
                                    Assignments
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">
                                    {analytics?.completedAssignments || 0}/{analytics?.totalAssignments || 0}
                                </p>
                                <p className="text-sm text-gray-500">Completed</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="w-5 h-5 text-orange-500" />
                                    Courses
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{enrollments.length}</p>
                                <p className="text-sm text-gray-500">Active Enrollments</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Tabs defaultValue="overview" className="space-y-6">
                        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="progress">Progress</TabsTrigger>
                            <TabsTrigger value="attendance">Attendance</TabsTrigger>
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
                                                        {enrollment.courseName}
                                                    </span>
                                                    <span className="text-sm text-gray-500">
                                                        {enrollment.completionPercentage || 0}%
                                                    </span>
                                                </div>
                                                <Progress value={enrollment.completionPercentage || 0} />
                                            </div>
                                        ))}
                                        {enrollments.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No enrolled courses</p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Upcoming Assignments</CardTitle>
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
                                    <CardTitle>Teacher Feedback</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {feedback.map(fb => (
                                            <div key={fb.id} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                <div className="flex justify-between items-start mb-2">
                                                    <p className="font-semibold text-gray-900">
                                                        Progress Rating: {fb.studentProgress}/10
                                                    </p>
                                                    <Badge variant={fb.reviewed ? 'default' : 'secondary'}>
                                                        {fb.reviewed ? 'Reviewed' : 'New'}
                                                    </Badge>
                                                </div>
                                                {fb.laggingAreas && (
                                                    <p className="text-sm text-gray-600 mb-2">
                                                        <span className="font-semibold">Areas for improvement:</span> {fb.laggingAreas}
                                                    </p>
                                                )}
                                                <p className="text-xs text-gray-500">
                                                    {new Date(fb.submittedDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                        ))}
                                        {feedback.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No feedback available</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="progress">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Detailed Performance Analytics</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {analytics ? (
                                        <div className="space-y-6">
                                            <div className="grid md:grid-cols-3 gap-4">
                                                <div className="p-4 bg-blue-50 rounded-lg text-center">
                                                    <p className="text-sm text-gray-600 mb-1">Average Score</p>
                                                    <p className="text-3xl font-bold text-blue-600">{analytics.averageScore}%</p>
                                                </div>
                                                <div className="p-4 bg-green-50 rounded-lg text-center">
                                                    <p className="text-sm text-gray-600 mb-1">Attendance</p>
                                                    <p className="text-3xl font-bold text-green-600">{analytics.attendancePercentage}%</p>
                                                </div>
                                                <div className="p-4 bg-purple-50 rounded-lg text-center">
                                                    <p className="text-sm text-gray-600 mb-1">Assignments</p>
                                                    <p className="text-3xl font-bold text-purple-600">
                                                        {analytics.completedAssignments}/{analytics.totalAssignments}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm font-medium text-gray-700 mb-2">Overall Status</p>
                                                <p className={`text-lg font-bold ${analytics.averageScore >= 80 ? 'text-green-600' : analytics.averageScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                                                    {analytics.averageScore >= 80 ? '🟢 Performing Well' : analytics.averageScore >= 60 ? '🟡 Average Performance' : '🔴 Needs Improvement'}
                                                </p>
                                            </div>
                                            <p className="text-xs text-gray-400">
                                                Last updated: {new Date(analytics.lastUpdated).toLocaleDateString()}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-center py-4">No analytics data available</p>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="attendance">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Attendance Records</CardTitle>
                                    <CardDescription>
                                        Overall: {calculateAttendancePercentage()}% present
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {attendance.map(record => (
                                            <div key={record.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                <span className="text-sm text-gray-900">
                                                    {new Date(record.date).toLocaleDateString()}
                                                </span>
                                                <Badge variant={record.status === 'present' ? 'default' : 'destructive'}>
                                                    {record.status}
                                                </Badge>
                                            </div>
                                        ))}
                                        {attendance.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No attendance records</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="messages">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <MessageSquare className="w-5 h-5" />
                                        Messages from Teachers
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
                                                    {new Date(message.sentDate).toLocaleDateString()}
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
            </div>
        </>
    );
};

export default ParentDashboard;