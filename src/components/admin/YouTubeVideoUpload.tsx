import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Upload, Loader2, X, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface YouTubeVideoUploadProps {
  lessonId: string | null;
  onUploadComplete?: (videoId: string) => void;
}

const YouTubeVideoUpload = ({ lessonId, onUploadComplete }: YouTubeVideoUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    categoryId: '27', // Education category
    privacy: 'unlisted' as 'private' | 'unlisted' | 'public'
  });
  const [tagList, setTagList] = useState<string[]>([]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
        toast({
          title: "Video selected",
          description: `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`,
        });
      } else {
        toast({
          title: "Invalid file type",
          description: "Please select a video file",
          variant: "destructive"
        });
      }
    }
  };

  const addTag = () => {
    if (formData.tags.trim() && !tagList.includes(formData.tags.trim())) {
      setTagList([...tagList, formData.tags.trim()]);
      setFormData({ ...formData, tags: '' });
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTagList(tagList.filter(tag => tag !== tagToRemove));
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data:video/...;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleUpload = async () => {
    if (!lessonId) {
      toast({
        title: "Error",
        description: "No lesson ID provided",
        variant: "destructive"
      });
      return;
    }

    if (!videoFile) {
      toast({
        title: "No video selected",
        description: "Please select a video file to upload",
        variant: "destructive"
      });
      return;
    }

    if (!formData.title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your video",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      toast({
        title: "Preparing upload",
        description: "Converting video file..."
      });

      // Convert file to base64
      const base64Video = await convertFileToBase64(videoFile);
      setUploadProgress(25);

      toast({
        title: "Uploading to YouTube",
        description: "This may take a few minutes..."
      });

      // Call the YouTube upload edge function
      const { data, error } = await supabase.functions.invoke('youtube-upload', {
        body: {
          title: formData.title,
          description: formData.description,
          tags: tagList,
          categoryId: formData.categoryId,
          privacy: formData.privacy,
          videoFile: base64Video,
          lessonId: lessonId
        }
      });

      if (error) {
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Upload failed');
      }

      setUploadProgress(100);
      
      toast({
        title: "Upload successful!",
        description: `Video uploaded to YouTube: ${data.videoId}`,
      });

      // Reset form
      setVideoFile(null);
      setFormData({
        title: '',
        description: '',
        tags: '',
        categoryId: '27',
        privacy: 'unlisted'
      });
      setTagList([]);

      if (onUploadComplete) {
        onUploadComplete(data.videoId);
      }

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload video to YouTube",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  if (!lessonId) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            Please save the lesson first to enable YouTube upload
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          YouTube Video Upload
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File Upload */}
        <div className="space-y-2">
          <Label htmlFor="video-file">Video File</Label>
          <div className="border-2 border-dashed border-muted rounded-lg p-4 text-center">
            <input
              id="video-file"
              type="file"
              accept="video/*"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
            <label htmlFor="video-file" className="cursor-pointer">
              {videoFile ? (
                <div className="space-y-2">
                  <CheckCircle className="h-8 w-8 mx-auto text-green-500" />
                  <p className="font-medium">{videoFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p>Click to select video file</p>
                  <p className="text-xs text-muted-foreground">
                    Supports MP4, MOV, AVI and other video formats
                  </p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Video Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Video Title *</Label>
          <Input
            id="title"
            placeholder="Enter video title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            disabled={isUploading}
          />
        </div>

        {/* Video Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Enter video description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            disabled={isUploading}
            rows={3}
          />
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <div className="flex gap-2">
            <Input
              id="tags"
              placeholder="Add a tag"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              disabled={isUploading}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <Button type="button" onClick={addTag} disabled={isUploading} variant="outline">
              Add
            </Button>
          </div>
          {tagList.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {tagList.map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1">
                  {tag}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeTag(tag)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Privacy Setting */}
        <div className="space-y-2">
          <Label htmlFor="privacy">Privacy</Label>
          <Select value={formData.privacy} onValueChange={(value: any) => setFormData({ ...formData, privacy: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="unlisted">Unlisted</SelectItem>
              <SelectItem value="public">Public</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Upload Progress */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Upload Progress</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Upload Button */}
        <Button 
          onClick={handleUpload} 
          disabled={isUploading || !videoFile || !formData.title.trim()}
          className="w-full"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Uploading to YouTube...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload to YouTube
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default YouTubeVideoUpload;