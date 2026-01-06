import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { supabase, HomepageSettings, GenderSection } from '@/lib/supabase';
import { toast } from 'sonner';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [genderSections, setGenderSections] = useState<GenderSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load homepage settings
      const { data: homepageData } = await supabase
        .from('homepage_settings')
        .select('*')
        .single();

      if (homepageData) {
        setSettings(homepageData);
      }

      // Load gender sections
      const { data: sectionsData } = await supabase
        .from('gender_sections')
        .select('*')
        .eq('enabled', true)
        .order('display_order');

      if (sectionsData) {
        setGenderSections(sectionsData);
      }
    } catch (error) {
      console.error('Error loading homepage data:', error);
      toast.error('Failed to load homepage');
    } finally {
      setLoading(false);
    }
  };

  const defaultHeroImage = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&q=80';

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent mx-auto"></div>
          <p className="mt-4 text-white text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section - Full Screen */}
      <section
        className="relative h-screen bg-cover bg-center"
        style={{
          backgroundImage: `url(${settings?.hero_image_url || defaultHeroImage})`,
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-50" />

        {/* Content */}
        <div className="relative container mx-auto px-4 h-full flex flex-col items-center justify-center text-center">
          {/* Brand Badge */}
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
            <Sparkles className="h-4 w-4 text-white" />
            <span className="text-sm font-medium tracking-wide">PREMIUM FASHION</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 tracking-tight">
            {settings?.title || 'Welcome to MyStore.mu'}
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl lg:text-3xl mb-12 text-gray-200 max-w-3xl font-light">
            {settings?.subtitle || 'Discover Premium Fashion'}
          </p>

          {/* Gender Selection Cards */}
          <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl mt-8">
            {genderSections.map((section) => (
              <Link key={section.id} to={`/${section.slug}`}>
                <Card className="group relative overflow-hidden bg-white/5 backdrop-blur-sm border-white/10 hover:border-white/30 transition-all duration-500 hover:scale-105 cursor-pointer h-64 md:h-80">
                  {/* Background Image */}
                  {section.hero_image_url && (
                    <div
                      className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:opacity-50 transition-opacity duration-500"
                      style={{ backgroundImage: `url(${section.hero_image_url})` }}
                    />
                  )}

                  {/* Content */}
                  <div className="relative h-full flex flex-col items-center justify-center p-8 text-center">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-white">
                      {section.slug === 'men'
                        ? settings?.men_button_text || 'Shop Men'
                        : settings?.women_button_text || 'Shop Women'}
                    </h2>
                    <p className="text-gray-100 mb-6 text-lg font-medium">
                      {section.headline}
                    </p>
                    <Button
                      size="lg"
                      className="bg-white text-black hover:bg-gray-200 group-hover:scale-110 transition-transform duration-300"
                    >
                      Explore Collection
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
              <div className="w-1 h-3 bg-white/50 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Values Section */}
      <section className="py-24 bg-zinc-950">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            <div className="space-y-4">
              <div className="text-4xl font-bold">Premium</div>
              <p className="text-gray-400">Curated collections from top brands</p>
            </div>
            <div className="space-y-4">
              <div className="text-4xl font-bold">Quality</div>
              <p className="text-gray-400">Handpicked for style and durability</p>
            </div>
            <div className="space-y-4">
              <div className="text-4xl font-bold">Service</div>
              <p className="text-gray-400">Fast delivery and easy returns</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}