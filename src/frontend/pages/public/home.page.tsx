import { Suspense } from "react";
import { getPublicCategoriesWithFirstImage } from "@/backend/actions/category.action";
import {
  getGalleryGlimpseAction,
  getHeroImagesAction,
} from "@/backend/actions/image.action";
import AboutSection from "@/frontend/components/public/home/about/AboutSection";
import CategorySection from "@/frontend/components/public/home/category/CategorySection";
import GalleryGlimpseSection from "@/frontend/components/public/home/galleryGlimpse/GalleryGlimpseSection";
import {
  CategorySectionSkeleton,
  GalleryGlimpseSkeleton,
  HeroSectionSkeleton,
} from "@/frontend/components/public/home/HomeSkeletons";
import HeroSection from "@/frontend/components/public/home/heroSection/HeroSection";

async function HeroSlot() {
  const heroData = await getHeroImagesAction();
  const heroImages = heroData.success ? heroData.images : [];
  return <HeroSection images={heroImages} />;
}

async function FeaturedWorkSlot() {
  const categoriesData = await getPublicCategoriesWithFirstImage();
  const categories =
    categoriesData.success && categoriesData.categories
      ? categoriesData.categories
      : [];
  return <CategorySection categories={categories} />;
}

async function GalleryGlimpseSlot() {
  const galleryGlimpseData = await getGalleryGlimpseAction();
  const galleryGlimpseImages = galleryGlimpseData.success
    ? galleryGlimpseData.images
    : [];
  return <GalleryGlimpseSection images={galleryGlimpseImages} />;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroSectionSkeleton />}>
        <HeroSlot />
      </Suspense>

      <Suspense fallback={<CategorySectionSkeleton />}>
        <FeaturedWorkSlot />
      </Suspense>

      <Suspense fallback={<GalleryGlimpseSkeleton />}>
        <GalleryGlimpseSlot />
      </Suspense>

      <AboutSection />
    </>
  );
}
