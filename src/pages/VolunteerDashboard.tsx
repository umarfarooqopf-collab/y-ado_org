import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVolunteerAuth } from '@/contexts/VolunteerAuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { apiPost, errorText } from '@/lib/api';
import { useTitle } from '@/lib/site';
import { useToast } from '@/hooks/use-toast';
import { LogOut, User, Settings, Lightbulb, Eye, EyeOff, Upload } from 'lucide-react';

const VolunteerDashboard = () => {
  useTitle('Volunteer dashboard');
  const { volunteer, logout, updateProfile, updatePassword, uploadPhoto, loading } = useVolunteerAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Profile form state
  const [profileData, setProfileData] = useState({
    email: '',
    phone: '',
    address: '',
    skills: '',
    district: ''
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState(false);

  // Ideas form state
  const [ideaData, setIdeaData] = useState({
    title: '',
    description: ''
  });

  // Photo upload state
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !volunteer) {
      navigate('/volunteer/login');
      return;
    }

    if (volunteer) {
      setProfileData({
        email: volunteer.email || '',
        phone: volunteer.phone || '',
        address: volunteer.address || '',
        skills: volunteer.skills || '',
        district: volunteer.district || ''
      });
    }
  }, [volunteer, loading, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await updateProfile(profileData);

    if (result.success) {
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
    } else {
      toast({
        title: "Update Failed",
        description: result.error,
        variant: "destructive",
      });
    }

    setIsSubmitting(false);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "New password and confirm password do not match.",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const result = await updatePassword(passwordData.newPassword);

    if (result.success) {
      toast({
        title: "Password Updated",
        description: "Your password has been updated successfully.",
      });
      setPasswordData({ newPassword: '', confirmPassword: '' });
    } else {
      toast({
        title: "Update Failed",
        description: result.error,
        variant: "destructive",
      });
    }

    setIsSubmitting(false);
  };

  const handleIdeaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!ideaData.title.trim() || !ideaData.description.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both title and description for your idea.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await apiPost('volunteer_auth.php', {
        action: 'submit_idea',
        idea_title: ideaData.title,
        description: ideaData.description,
      });
      toast({
        title: "Idea Submitted",
        description: "Your idea has been submitted successfully!",
      });
      setIdeaData({ title: '', description: '' });
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: errorText(error),
        variant: "destructive",
      });
    }

    setIsSubmitting(false);
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !volunteer) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingPhoto(true);

    const result = await uploadPhoto(file);

    if (result.success) {
      toast({
        title: "Photo Updated",
        description: "Your profile photo has been updated successfully.",
      });
    } else {
      toast({
        title: "Upload Failed",
        description: result.error || "Failed to upload photo. Please try again.",
        variant: "destructive",
      });
    }

    setIsUploadingPhoto(false);
    event.target.value = '';
  };

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!volunteer) {
    return null;
  }

  return (
    <div className="bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Volunteer Dashboard</h1>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <Card className="mb-8 flex flex-col items-center space-y-4">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl text-primary">Welcome back</h2>
            <Avatar className="w-24 h-24 mx-auto mt-2">
              <AvatarImage src={volunteer.photo_url || ''} alt={volunteer.name || 'Volunteer'} />
              <AvatarFallback className="text-2xl font-bold">
                {(volunteer.name || 'Volunteer')?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p className="text-xl font-semibold text-foreground mt-2">
              {volunteer.name || 'Volunteer'}!
            </p>
            <p className="text-muted-foreground">
              Thank you for your continued dedication to our cause.
            </p>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">
              <User className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="ideas">
              <Lightbulb className="w-4 h-4 mr-2" />
              Submit Ideas
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>
                  Update your profile details (your name cannot be changed)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={volunteer.name || ''}
                        disabled
                        className="bg-muted"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="district">District</Label>
                      <Input
                        id="district"
                        value={profileData.district}
                        onChange={(e) => setProfileData({...profileData, district: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={profileData.address}
                      onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills</Label>
                    <Textarea
                      id="skills"
                      value={profileData.skills}
                      onChange={(e) => setProfileData({...profileData, skills: e.target.value})}
                      placeholder="Describe your skills and expertise"
                      rows={3}
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Updating...' : 'Update Profile'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>
                  Update your password to keep your account secure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={showPasswords ? 'text' : 'password'}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        required
                        minLength={6}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type={showPasswords ? 'text' : 'password'}
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      required
                      minLength={6}
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Updating...' : 'Update Password'}
                  </Button>
                </form>

                {/* Photo */}
                <div className="mt-8 border-t pt-6">
                  <Label className="text-sm font-medium mb-3 block">Update Profile Photo</Label>
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={volunteer.photo_url || ''} alt={volunteer.name || 'Volunteer'} />
                      <AvatarFallback className="text-lg">
                        {(volunteer.name || 'Volunteer')?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={isUploadingPhoto}
                      />
                      <label htmlFor="photo-upload">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isUploadingPhoto}
                          className="cursor-pointer"
                          asChild
                        >
                          <span>
                            <Upload className="w-4 h-4 mr-2" />
                            {isUploadingPhoto ? 'Uploading...' : 'Change Photo'}
                          </span>
                        </Button>
                      </label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Max file size: 5MB. Supported formats: JPG, PNG, GIF
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Ideas Tab */}
          <TabsContent value="ideas">
            <Card>
              <CardHeader>
                <CardTitle>Submit Your Ideas</CardTitle>
                <CardDescription>
                  Share your innovative ideas to help improve our organization and community impact
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleIdeaSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ideaTitle">Idea Title</Label>
                    <Input
                      id="ideaTitle"
                      value={ideaData.title}
                      onChange={(e) => setIdeaData({...ideaData, title: e.target.value})}
                      placeholder="Enter a brief title for your idea"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ideaDescription">Description</Label>
                    <Textarea
                      id="ideaDescription"
                      value={ideaData.description}
                      onChange={(e) => setIdeaData({...ideaData, description: e.target.value})}
                      placeholder="Describe your idea in detail. Include the problem it solves, how it can be implemented, and its potential impact."
                      rows={6}
                      required
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit Idea'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
