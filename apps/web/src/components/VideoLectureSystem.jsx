import React, { useState, useEffect } from 'react';
import { Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import pb from '@/lib/pocketbaseClient';
import WebcamEmotionDetection from './WebcamEmotionDetection';

const VideoLectureSystem = () => {
    const [lectures, setLectures] = useState([]);
    const [filteredLectures, setFilteredLectures] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('all');
    const [selectedClass, setSelectedClass] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [emotionLog, setEmotionLog] = useState([]);
    const { currentUser } = useAuth();
    const { toast } = useToast();

    const subjects = ['Physics', 'Maths', 'Chemistry', 'Biology', 'English', 'Marathi'];
    const classes = [8, 9, 10];

    useEffect(() => {
        fetchLectures();
    }, []);

    useEffect(() => {
        filterLectures();
    }, [lectures, selectedSubject, selectedClass, searchQuery]);

    const fetchLectures = async () => {
        try {
            const records = await pb.collection('videoLectures').getFullList({
                sort: '-uploadedDate',
                $autoCancel: false
            });
            setLectures(records);
        } catch (error) {
            console.error('Error fetching lectures:', error);
            toast({
                title: 'Error',
                description: 'Failed to load video lectures',
                variant: 'destructive'
            });
        }
    };

    const filterLectures = () => {
        let filtered = lectures;
        if (selectedSubject !== 'all') {
            filtered = filtered.filter(l => l.subject === selectedSubject);
        }
        if (selectedClass !== 'all') {
            filtered = filtered.filter(l => l.class === parseInt(selectedClass));
        }
        if (searchQuery) {
            filtered = filtered.filter(l =>
                l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                l.topic?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        setFilteredLectures(filtered);
    };

    const handleEmotionDetected = (emotion, suggestions) => {
        setEmotionLog(prev => [...prev, {
            emotion,
            time: new Date().toLocaleTimeString(),
            suggestions
        }]);
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold">Video Lectures</h2>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search lectures..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 text-gray-900"
                        />
                    </div>
                </div>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger className="w-full md:w-48">
                        <SelectValue placeholder="All Subjects" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Subjects</SelectItem>
                        {subjects.map(subject => (
                            <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger className="w-full md:w-32">
                        <SelectValue placeholder="All Classes" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Classes</SelectItem>
                        {classes.map(cls => (
                            <SelectItem key={cls} value={cls.toString()}>Class {cls}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Tabs defaultValue={subjects[0]} className="w-full">
                <TabsList className="grid grid-cols-3 md:grid-cols-6 w-full">
                    {subjects.map(subject => (
                        <TabsTrigger key={subject} value={subject}>{subject}</TabsTrigger>
                    ))}
                </TabsList>
                {subjects.map(subject => (
                    <TabsContent key={subject} value={subject} className="space-y-4">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredLectures
                                .filter(l => l.subject === subject)
                                .map(lecture => (
                                    <Card key={lecture.id} className="hover:shadow-lg transition-shadow">
                                        <CardHeader>
                                            <CardTitle className="text-lg">{lecture.title}</CardTitle>
                                            <CardDescription>
                                                Class {lecture.class} • {lecture.topic || 'General'}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-gray-600 mb-4">{lecture.description}</p>
                                            <Button
                                                size="sm"
                                                onClick={() => setSelectedVideo(lecture)}
                                            >
                                                <Play className="w-4 h-4 mr-1" />
                                                Play with Emotion Detection
                                            </Button>
                                        </CardContent>
                                    </Card>
                                ))}
                        </div>
                        {filteredLectures.filter(l => l.subject === subject).length === 0 && (
                            <div className="text-center py-12 text-gray-500">
                                No lectures available for {subject}.
                            </div>
                        )}
                    </TabsContent>
                ))}
            </Tabs>

            {selectedVideo && (
                <Dialog open={!!selectedVideo} onOpenChange={() => {
                    setSelectedVideo(null);
                    setEmotionLog([]);
                }}>
                    <DialogContent className="max-w-5xl">
                        <DialogHeader>
                            <DialogTitle>{selectedVideo.title}</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2">
                                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                                    {selectedVideo.youtubeUrl ? (
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            src={selectedVideo.youtubeUrl}
                                            title={selectedVideo.title}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-white">
                                            No video available
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-gray-600 mt-2">{selectedVideo.description}</p>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3">
                                <h4 className="font-semibold mb-2 text-sm">📊 Emotion Log</h4>
                                {emotionLog.length === 0 ? (
                                    <p className="text-xs text-gray-500">Enable webcam to start detecting emotions...</p>
                                ) : (
                                    <div className="space-y-2 max-h-64 overflow-y-auto">
                                        {emotionLog.slice(-10).reverse().map((log, i) => (
                                            <div key={i} className="text-xs bg-white rounded p-2 shadow-sm">
                                                <span className="font-semibold">{log.emotion}</span>
                                                <span className="text-gray-400 ml-2">{log.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {selectedVideo && (
                <WebcamEmotionDetection onEmotionDetected={handleEmotionDetected} />
            )}
        </div>
    );
};

export default VideoLectureSystem;