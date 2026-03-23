import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, BookOpen, FileText, TrendingUp, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import VideoLectureSystem from '@/components/VideoLectureSystem.jsx';
import FeedbackSystem from '@/components/FeedbackSystem.jsx';
import LivePresentationScheduling from '@/components/LivePresentationScheduling.jsx';
import pb from '@/lib/pocketbaseClient';

const TeacherDashboard = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();

    const [courses, setCourses] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [messages, setMessages] = useState([]);
    const [analytics, setAnalytics] = useState([]);

    useEffect(() => {
        fetchDashboardData();
    }, [currentUser]);

    const fetchDashboardData = async () => {
        if (!currentUser) return;
        try {
            const [coursesData, assignmentsData, attendanceData, messagesData, analyticsData, studentsData] = await Promise.all([
                pb.collection('courses').getFullList({
                    sort: '-created', $autoCancel: false
                }),
                pb.collection('assignments').getFullList({
                    sort: '-created', $autoCancel: false
                }),
                pb.collection('attendance').getFullList({
                    filter: `markedBy = "${currentUser.id}"`,
                    sort: '-date', $autoCancel: false
                }),
                pb.collection('messages').getFullList({
                    filter: `recipientId = "${currentUser.id}"`,
                    sort: '-sentDate', $autoCancel: false
                }),
                pb.collection('performanceAnalytics').getFullList({
                    sort: '-lastUpdated', $autoCancel: false
                }),
                pb.collection('users').getFullList({
                    filter: 'role = "student"', $autoCancel: false
                })
            ]);

            const studentMap = {};
            studentsData.forEach(s => { studentMap[s.id] = s; });

            const courseMap = {};
            coursesData.forEach(c => { courseMap[c.id] = c; });

            const enrichedAnalytics = analyticsData.map(record => ({
                ...record,
                studentName: studentMap[record.studentId]?.name || studentMap[record.studentId]?.email || 'Unknown Student',
                courseName: courseMap[record.courseId]?.courseName || courseMap[record.courseId]?.subject || 'Unknown Course',
            }));

            const enrichedAttendance = attendanceData.map(record => ({
                ...record,
                studentName: studentMap[record.studentId]?.name || studentMap[record.studentId]?.email || 'Unknown Student',
            }));

            setCourses(coursesData);
            setAssignments(assignmentsData);
            setAttendance(enrichedAttendance.slice(0, 10));
            setMessages(messagesData.slice(0, 5));
            setAnalytics(enrichedAnalytics);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast({
                title: 'Error',
                description: 'Failed to load dashboard data',
                variant: 'destructive'
            });
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <>
            <Helmet>
                <title>Teacher Dashboard | EduPlatform</title>
            </Helmet>

            <div className="min-h-screen bg-gray-50">
                <header className="bg-white shadow-sm border-b">
                    <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="font-semibold text-gray-900">{currentUser?.name || currentUser?.email}</p>
                                <p className="text-sm text-gray-500">{currentUser?.subject || 'Teacher'}</p>
                            </div>
                            <Button variant="outline" onClick={handleLogout}>
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-6 py-8">
                    <div className="grid lg:grid-cols-4 gap-6 mb-8">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-blue-500" />
                                    Courses
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{courses.length}</p>
                                <p className="text-sm text-gray-500">Active Courses</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-green-500" />
                                    Assignments
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{assignments.length}</p>
                                <p className="text-sm text-gray-500">Total Assignments</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-purple-500" />
                                    Students
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{analytics.length}</p>
                                <p className="text-sm text-gray-500">Enrolled Students</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageSquare className="w-5 h-5 text-orange-500" />
                                    Messages
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-gray-900">{messages.length}</p>
                                <p className="text-sm text-gray-500">Total Messages</p>
                            </CardContent>
                        </Card>
                    </div>

                    <Tabs defaultValue="overview" className="space-y-6">
                        <TabsList className="grid grid-cols-2 md:grid-cols-6 w-full">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="courses">Courses</TabsTrigger>
                            <TabsTrigger value="videos">Video Lectures</TabsTrigger>
                            <TabsTrigger value="presentations">Live Sessions</TabsTrigger>
                            <TabsTrigger value="analytics">Analytics</TabsTrigger>
                            <TabsTrigger value="feedback">Feedback</TabsTrigger>
                        </TabsList>

                        <TabsContent value="overview" className="space-y-6">
                            <div className="grid lg:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recent Assignments</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {assignments.slice(0, 5).map(assignment => (
                                                <div key={assignment.id} className="p-3 bg-gray-50 rounded-lg">
                                                    <p className="font-medium text-gray-900">{assignment.title}</p>
                                                    <p className="text-sm text-gray-500">
                                                        Subject: {assignment.subject} • Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            ))}
                                            {assignments.length === 0 && (
                                                <p className="text-gray-500 text-center py-4">No assignments yet</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Recent Attendance</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {attendance.map(record => (
                                                <div key={record.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {record.studentName}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            {new Date(record.date).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                                        record.status === 'present'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {record.status}
                                                    </span>
                                                </div>
                                            ))}
                                            {attendance.length === 0 && (
                                                <p className="text-gray-500 text-center py-4">No attendance records</p>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        <TabsContent value="courses">
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {courses.map(course => (
                                    <Card key={course.id}>
                                        <CardHeader>
                                            <CardTitle>{course.courseName}</CardTitle>
                                            <CardDescription>
                                                {course.subject} • Class {course.class}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-gray-600">{course.description}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                                {courses.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-gray-500">
                                        No courses created yet.
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="videos">
                            <VideoLectureSystem />
                        </TabsContent>

                        <TabsContent value="presentations">
                            <LivePresentationScheduling />
                        </TabsContent>

                        <TabsContent value="analytics">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5" />
                                        Student Performance Analytics
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {analytics.map(record => (
                                            <div key={record.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <p className="font-semibold text-gray-900 text-lg">
                                                            {record.studentName}
                                                        </p>
                                                        <p className="text-sm text-blue-600 font-medium">
                                                            {record.courseName}
                                                        </p>
                                                    </div>
                                                    <span className={`text-2xl font-bold ${getScoreColor(record.averageScore || 0)}`}>
                                                        {record.averageScore || 0}%
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-3 gap-4 text-sm">
                                                    <div className="bg-white rounded p-2 text-center">
                                                        <p className="text-gray-500">Assignments</p>
                                                        <p className="font-bold text-gray-900">
                                                            {record.completedAssignments || 0}/{record.totalAssignments || 0}
                                                        </p>
                                                    </div>
                                                    <div className="bg-white rounded p-2 text-center">
                                                        <p className="text-gray-500">Attendance</p>
                                                        <p className="font-bold text-gray-900">
                                                            {record.attendancePercentage || 0}%
                                                        </p>
                                                    </div>
                                                    <div className="bg-white rounded p-2 text-center">
                                                        <p className="text-gray-500">Status</p>
                                                        <p className={`font-bold ${getScoreColor(record.averageScore || 0)}`}>
                                                            {record.averageScore >= 80 ? '🟢 Good' : record.averageScore >= 60 ? '🟡 Average' : '🔴 Needs Help'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {analytics.length === 0 && (
                                            <p className="text-gray-500 text-center py-4">No analytics data available</p>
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

export default TeacherDashboard;