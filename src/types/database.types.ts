export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  city: string;
  category_id: string;
  subcategory_id: string;
  description: string;
  photo_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
};

export type UserRole = 'user' | 'admin';

export type User = {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type UserWithProfile = User & {
  profile?: Profile | null;
};

export type ProfessionalListing = Profile & {
  category: Pick<Category, 'name' | 'slug'>;
  subcategory: Pick<Subcategory, 'name' | 'slug'>;
};
