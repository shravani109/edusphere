import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Video, Plus, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import pb from '@/lib/pocketbaseClient';

const LivePresentationScheduling = () => {
    const [presentations, setPresentations] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { currentUser } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        fetchPresentations();
    }, []);

    const fetchPresentations = async () => {
        try {
            const records = await pb.collection('livePresentations').getFullList({
                sort: 'scheduledDate,scheduledTime',
                expand: 'teacherId,courseId',
                $autoCancel: false
            });
            setPresentations(records);
        } catch (error) {
            console.error('Error fetching presentations:', error);
        }
    };

    const handleSchedule = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.target);

        try {
            await pb.collection('livePresentations').create({
                title: formData.get('title'),
                teacherId: currentUser.id,
                courseId: formData.get('courseId'),
                scheduledDate: formData.get('scheduledDate'),
                scheduledTime: formData.get('scheduledTime'),
                meetingLink: formData.get('meetingLink'),
                description: formData.get('description'),
                createdDate: new Date().toISOString()
            }, { $autoCancel: false });

            toast({
                title: 'Presentation Scheduled',
                description: 'Live presentation has been scheduled successfully'
            });

            setDialogOpen(false);
            fetchPresentations();
        } catch (error) {
            console.error('Scheduling error:', error);
            toast({
                title: 'Scheduling Failed',
                description: error.message,
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = (meetingLink) => {
        if (meetingLink) {
            window.open(meetingLink, '_blank');
        } else {
            toast({
                title: 'No Meeting Link',
                description: 'Meeting link not available yet',
                variant: 'destructive'
            });
        }
    };

    const isUpcoming = (date, time) => {
        const presentationDateTime = new Date(`${date}T${time}`);
        return presentationDateTime > new Date();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Live Presentations</h2>
                {currentUser?.role === 'teacher' && (
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Schedule Presentation
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Schedule Live Presentation</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSchedule} className="space-y-4">
                                <div>
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" name="title" required className="text-gray-900" />
                                </div>
                                <div>
                                    <Label htmlFor="courseId">Course ID</Label>
                                    <Input id="courseId" name="courseId" required className="text-gray-900" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="scheduledDate">Date</Label>
                                        <Input id="scheduledDate" name="scheduledDate" type="date" required className="text-gray-900" />
                                    </div>
                                    <div>
                                        <Label htmlFor="scheduledTime">Time</Label>
                                        <Input id="scheduledTime" name="scheduledTime" type="time" required className="text-gray-900" />
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="meetingLink">Meeting Link (Zoom/Google Meet)</Label>
                                    <Input
                                        id="meetingLink"
                                        name="meetingLink"
                                        type="url"
                                        placeholder="https://zoom.us/j/..."
                                        required
                                        className="text-gray-900"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        placeholder="What will be covered in this session?"
                                        className="text-gray-900"
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? 'Scheduling...' : 'Schedule Presentation'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {presentations.map(presentation => (
                    <Card key={presentation.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <CardTitle className="text-lg">{presentation.title}</CardTitle>
                                {isUpcoming(presentation.scheduledDate, presentation.scheduledTime) && (
                                    <Badge variant="default">Upcoming</Badge>
                                )}
                            </div>
                            <CardDescription>
                                {presentation.expand?.teacherId?.email || 'Teacher'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(presentation.scheduledDate).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Clock className="w-4 h-4" />
                                    {presentation.scheduledTime}
                                </div>
                                {presentation.description && (
                                    <p className="text-gray-600 mt-2">{presentation.description}</p>
                                )}
                            </div>
                        </CardContent>
                        <CardFooter className="flex gap-2">
                            <Button
                                size="sm"
                                onClick={() => handleJoin(presentation.meetingLink)}
                                disabled={!isUpcoming(presentation.scheduledDate, presentation.scheduledTime)}
                            >
                                <Video className="w-4 h-4 mr-1" />
                                Join
                            </Button>
                            {presentation.recordingLink && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => window.open(presentation.recordingLink, '_blank')}
                                >
                                    <ExternalLink className="w-4 h-4 mr-1" />
                                    Recording
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {presentations.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No presentations scheduled yet.
                    {currentUser?.role === 'teacher' && ' Click "Schedule Presentation" to create one.'}
                </div>
            )}
        </div>
    );
};

export default LivePresentationScheduling;