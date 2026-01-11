import { createServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createServerClient();
    
    // First, get all approved profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved')
      .order('name', { ascending: true });

    if (profilesError) {
      console.error('Profiles query error:', profilesError);
      return NextResponse.json(
        { error: profilesError.message },
        { status: 400 }
      );
    }

    if (!profiles?.length) {
      return NextResponse.json([]);
    }

    // Get profile IDs
    const profileIds = profiles.map(p => p.id);

    // Get professional categories with their relationships
    const { data: professionalCategories, error: pcError } = await supabase
      .from('professional_categories')
      .select(`
        profile_id,
        category:categories(id, name),
        subcategory:subcategories(id, name)
      `)
      .in('profile_id', profileIds);

    if (pcError) {
      console.error('Professional categories query error:', pcError);
      return NextResponse.json(
        { error: pcError.message },
        { status: 400 }
      );
    }

    // Combine the data
    const result = profiles.map(profile => ({
      ...profile,
      professional_categories: professionalCategories
        ?.filter(pc => pc.profile_id === profile.id)
        .map(({ category, subcategory }) => ({
          category,
          subcategory: subcategory || null
        })) || []
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in /api/professionals:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const profileData = await request.json();
    
    // Check if user already has a profile
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', session.user.id)
      .single();
    
    let data;
    
    if (existingProfile) {
      // Update existing profile
      const { data: updatedProfile, error: updateError } = await supabase
        .from('profiles')
        .update({
          ...profileData,
          status: 'pending', // Reset status to pending on update
          updated_at: new Date().toISOString()
        })
        .eq('id', existingProfile.id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      data = updatedProfile;
    } else {
      // Create new profile
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert([{
          ...profileData,
          user_id: session.user.id,
          status: 'pending',
        }])
        .select()
        .single();
      
      if (createError) throw createError;
      data = newProfile;
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in POST /api/professionals:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
