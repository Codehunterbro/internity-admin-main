import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UploadRequest {
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  privacy: 'private' | 'unlisted' | 'public';
  videoFile: string; // base64 encoded video data
  lessonId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const youtubeApiKey = Deno.env.get('YOUTUBE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    if (!youtubeApiKey) {
      throw new Error('YouTube API key not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { title, description, tags, categoryId, privacy, videoFile, lessonId }: UploadRequest = await req.json();

    console.log(`Starting YouTube upload for lesson ${lessonId}: ${title}`);

    // Convert base64 to binary
    const videoData = Uint8Array.from(atob(videoFile), c => c.charCodeAt(0));

    // Step 1: Initialize upload session
    const initResponse = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${youtubeApiKey}`,
        'Content-Type': 'application/json',
        'X-Upload-Content-Type': 'video/*',
        'X-Upload-Content-Length': videoData.length.toString(),
      },
      body: JSON.stringify({
        snippet: {
          title,
          description,
          tags,
          categoryId,
        },
        status: {
          privacyStatus: privacy,
        },
      }),
    });

    if (!initResponse.ok) {
      throw new Error(`Failed to initialize upload: ${initResponse.statusText}`);
    }

    const uploadUrl = initResponse.headers.get('Location');
    if (!uploadUrl) {
      throw new Error('No upload URL returned from YouTube');
    }

    console.log('Upload session initialized, uploading video data...');

    // Step 2: Upload video data
    const uploadResponse = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'video/*',
      },
      body: videoData,
    });

    if (!uploadResponse.ok) {
      throw new Error(`Failed to upload video: ${uploadResponse.statusText}`);
    }

    const uploadResult = await uploadResponse.json();
    console.log('Video uploaded successfully:', uploadResult.id);

    // Step 3: Update lesson with YouTube video ID
    const { error: updateError } = await supabase
      .from('lessons')
      .update({
        video_id: uploadResult.id,
        video_type: 'youtube'
      })
      .eq('id', lessonId);

    if (updateError) {
      console.error('Error updating lesson:', updateError);
      throw updateError;
    }

    console.log(`Lesson ${lessonId} updated with YouTube video ID: ${uploadResult.id}`);

    return new Response(JSON.stringify({
      success: true,
      videoId: uploadResult.id,
      videoUrl: `https://www.youtube.com/watch?v=${uploadResult.id}`,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in youtube-upload function:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});