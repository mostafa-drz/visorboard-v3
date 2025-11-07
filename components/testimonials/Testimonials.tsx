'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { testimonials, type Testimonial } from '@/lib/data/testimonials';
import Image from 'next/image';

interface TestimonialsProps {
  items?: Testimonial[];
  autoSlideInterval?: number;
  className?: string;
}

export function Testimonials({
  items = testimonials,
  autoSlideInterval = 5000,
  className,
}: TestimonialsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [imageError, setImageError] = useState<Record<string, boolean>>({});

  // Auto-slide functionality
  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
        setIsTransitioning(false);
      }, 300);
    }, autoSlideInterval);

    return () => clearInterval(interval);
  }, [items.length, autoSlideInterval]);

  const goToSlide = (index: number) => {
    if (index === currentIndex) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setIsTransitioning(false);
    }, 300);
  };

  const handleImageError = (testimonialId: string) => {
    setImageError((prev) => ({ ...prev, [testimonialId]: true }));
  };

  const currentTestimonial = items[currentIndex];

  if (!currentTestimonial) {
    return null;
  }

  const hasImageError = imageError[currentTestimonial.id];

  return (
    <div className={cn('w-full', className)}>
      {/* Testimonial Card */}
      <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div
          className={cn(
            'grid grid-cols-1 gap-0 transition-opacity duration-300 md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_400px]',
            isTransitioning && 'opacity-0'
          )}
        >
          {/* Left Section - Text Content */}
          <div className="flex flex-col justify-between p-8 md:p-12">
            <div className="space-y-6">
              {/* Main Quote */}
              <blockquote className="text-2xl font-bold leading-tight text-foreground md:text-3xl lg:text-4xl">
                &ldquo;{currentTestimonial.quote}&rdquo;
              </blockquote>

              {/* Supporting Text */}
              <div className="flex items-center gap-3">
                <p className="text-base text-foreground md:text-lg">
                  {currentTestimonial.supportingTextLink ? (
                    <a
                      href={currentTestimonial.supportingTextLink}
                      className="underline hover:text-foreground/80"
                    >
                      {currentTestimonial.supportingText}
                    </a>
                  ) : (
                    currentTestimonial.supportingText
                  )}
                </p>
                {/* Icon placeholder - can be replaced with actual logo */}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-green-700 text-white">
                  <span className="text-sm font-bold">G</span>
                </div>
              </div>
            </div>

            {/* Author Information */}
            <div className="mt-8">
              <p className="text-base font-semibold text-foreground">
                {currentTestimonial.authorName}
              </p>
              <p className="text-sm text-muted-foreground">
                {currentTestimonial.authorTitle}, {currentTestimonial.authorCompany}
              </p>
            </div>
          </div>

          {/* Right Section - Image */}
          <div className="relative h-64 w-full overflow-hidden md:h-auto md:rounded-r-xl">
            {hasImageError ? (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted-foreground/10">
                  <span className="text-2xl font-semibold text-muted-foreground">
                    {currentTestimonial.authorName.charAt(0)}
                  </span>
                </div>
              </div>
            ) : (
              <Image
                src={currentTestimonial.imageUrl}
                alt={currentTestimonial.imageAlt}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 400px"
                priority={currentIndex === 0}
                onError={() => handleImageError(currentTestimonial.id)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Navigation Dots */}
      {items.length > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'h-2 w-2 rounded-full transition-all duration-200',
                index === currentIndex
                  ? 'h-2.5 w-2.5 bg-foreground'
                  : 'bg-border hover:bg-muted-foreground'
              )}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

