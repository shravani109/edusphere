import React, { useState, useEffect } from 'react';
import { Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { useToast } from '@/hooks/use-toast';
import pb from '@/lib/pocketbaseClient';

const FeedbackSystem = () => {
    const { currentUser } = useAuth();
    const { toast } = useToast();
    const [canSubmit, setCanSubmit] = useState(true);
    const [lastSubmission, setLastSubmission] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkLastSubmission();
    }, [currentUser]);

    const checkLastSubmission = async () => {
        if (!currentUser) return;

        try {
            const currentMonth = new Date().toISOString().slice(0, 7);
            const records = await pb.collection('feedback').getFullList({
                filter: `submittedBy = "${currentUser.id}" && month = "${currentMonth}"`,
                sort: '-submittedDate',
                $autoCancel: false
            });

            if (records.length > 0) {
                setCanSubmit(false);
                setLastSubmission(records[0]);
            }
        } catch (error) {
            console.error('Error checking feedback:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!canSubmit) {
            toast({
                title: 'Already Submitted',
                description: 'You can only submit feedback once per month',
                variant: 'destructive'
            });
            return;
        }

        setLoading(true);
        const formData = new FormData(e.target);
        const currentMonth = new Date().toISOString().slice(0, 7);

        try {
            const data = {
                feedbackType: currentUser.role,
                submittedBy: currentUser.id,
                month: currentMonth,
                submittedDate: new Date().toISOString(),
                reviewed: false
            };

            if (currentUser.role === 'student') {
                data.lectureQuality = parseInt(formData.get('lectureQuality'));
                data.learningEffectiveness = parseInt(formData.get('learningEffectiveness'));
                data.improvements = formData.get('improvements');
                data.facilityFeedback = formData.get('facilityFeedback');
            } else if (currentUser.role === 'teacher') {
                data.submittedFor = formData.get('studentId');
                data.studentProgress = parseInt(formData.get('studentProgress'));
                data.laggingAreas = formData.get('laggingAreas');
            } else if (currentUser.role === 'parent') {
                data.submittedFor = currentUser.childId;
                data.studentProgress = parseInt(formData.get('studentProgress'));
                data.laggingAreas = formData.get('laggingAreas');
                data.facilityFeedback = formData.get('facilityFeedback');
            }

            await pb.collection('feedback').create(data, { $autoCancel: false });

            toast({
                title: 'Feedback Submitted',
                description: 'Thank you for your valuable feedback!'
            });

            setCanSubmit(false);
            checkLastSubmission();
        } catch (error) {
            console.error('Feedback submission error:', error);
            toast({
                title: 'Submission Failed',
                description: error.message,
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    if (!canSubmit && lastSubmission) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        Feedback Already Submitted
                    </CardTitle>
                    <CardDescription>
                        You submitted feedback on {new Date(lastSubmission.submittedDate).toLocaleDateString()}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-gray-600">
                        You can submit new feedback next month. Thank you for your participation!
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Monthly Feedback</CardTitle>
                <CardDescription>
                    Help us improve by sharing your feedback (once per month)
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {currentUser?.role === 'student' && (
                        <>
                            <div>
                                <Label>Lecture Quality (1-10)</Label>
                                <Slider
                                    name="lectureQuality"
                                    defaultValue={[7]}
                                    max={10}
                                    min={1}
                                    step={1}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label>Learning Effectiveness (1-10)</Label>
                                <Slider
                                    name="learningEffectiveness"
                                    defaultValue={[7]}
                                    max={10}
                                    min={1}
                                    step={1}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label htmlFor="improvements">Desired Improvements</Label>
                                <Textarea
                                    id="improvements"
                                    name="improvements"
                                    placeholder="What would you like to see improved?"
                                    className="text-gray-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="facilityFeedback">Facility Feedback</Label>
                                <Textarea
                                    id="facilityFeedback"
                                    name="facilityFeedback"
                                    placeholder="Comments about facilities and resources"
                                    className="text-gray-900"
                                />
                            </div>
                        </>
                    )}

                    {currentUser?.role === 'teacher' && (
                        <>
                            <div>
                                <Label htmlFor="studentId">Student ID</Label>
                                <Input
                                    id="studentId"
                                    name="studentId"
                                    placeholder="Enter student ID"
                                    required
                                    className="text-gray-900"
                                />
                            </div>
                            <div>
                                <Label>Student Progress (1-10)</Label>
                                <Slider
                                    name="studentProgress"
                                    defaultValue={[7]}
                                    max={10}
                                    min={1}
                                    step={1}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label htmlFor="laggingAreas">Areas Needing Improvement</Label>
                                <Textarea
                                    id="laggingAreas"
                                    name="laggingAreas"
                                    placeholder="Identify areas where student needs more support"
                                    className="text-gray-900"
                                />
                            </div>
                        </>
                    )}

                    {currentUser?.role === 'parent' && (
                        <>
                            <div>
                                <Label>Child's Progress (1-10)</Label>
                                <Slider
                                    name="studentProgress"
                                    defaultValue={[7]}
                                    max={10}
                                    min={1}
                                    step={1}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <Label htmlFor="laggingAreas">Areas of Concern</Label>
                                <Textarea
                                    id="laggingAreas"
                                    name="laggingAreas"
                                    placeholder="Areas where your child needs more attention"
                                    className="text-gray-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="facilityFeedback">Facility Feedback</Label>
                                <Textarea
                                    id="facilityFeedback"
                                    name="facilityFeedback"
                                    placeholder="Comments about school facilities"
                                    className="text-gray-900"
                                />
                            </div>
                        </>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                        <Send className="w-4 h-4 mr-2" />
                        {loading ? 'Submitting...' : 'Submit Feedback'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};

export default FeedbackSystem;