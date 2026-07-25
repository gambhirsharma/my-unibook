export type SellerType = "individual" | "store";
export type ListingCondition = "new" | "used" | "worn_out";
export type ListingPriceType = "fixed" | "negotiable";
export type ListingKind = "sale" | "donation";
export type ListingStatus = "active" | "sold" | "removed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          phone: string | null;
          address: string | null;
          avatar_url: string | null;
          seller_type: SellerType;
          bio: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
          username: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      universities: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["universities"]["Row"]> & {
          name: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["universities"]["Row"]>;
        Relationships: [];
      };
      listings: {
        Row: {
          id: string;
          seller_id: string;
          university_id: string | null;
          title: string;
          slug: string;
          description: string | null;
          price_cents: number;
          price_type: ListingPriceType;
          condition: ListingCondition;
          listing_type: ListingKind;
          status: ListingStatus;
          tags: string[];
          views: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["listings"]["Row"]> & {
          seller_id: string;
          title: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["listings"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "listings_seller_id_fkey";
            columns: ["seller_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listings_university_id_fkey";
            columns: ["university_id"];
            isOneToOne: false;
            referencedRelation: "universities";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_images: {
        Row: {
          id: string;
          listing_id: string;
          storage_path: string;
          position: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["listing_images"]["Row"]> & {
          listing_id: string;
          storage_path: string;
        };
        Update: Partial<Database["public"]["Tables"]["listing_images"]["Row"]>;
        Relationships: [
          {
            foreignKeyName: "listing_images_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          message: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["contact_messages"]["Row"]> & {
          name: string;
          email: string;
          message: string;
        };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Row"]>;
        Relationships: [];
      };
    };
    Views: {
      public_profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string | null;
          avatar_url: string | null;
          seller_type: SellerType;
          bio: string | null;
          created_at: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      increment_listing_views: {
        Args: { listing_slug: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
