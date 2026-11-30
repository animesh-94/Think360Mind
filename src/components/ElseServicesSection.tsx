'use client';

import React, { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  Bag,
  Bulb,
  Camera,
  Chart,
  ChatText,
  ColorPalette,
  Computer,
  Mail,
  MapPin,
  Mic,
  NotifyHeart,
  Target,
  Zoom,
} from '@nobertdev/react-3d-icons/dynamic-premium';

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const POINTER_SPRING = { stiffness: 140, damping: 18, mass: 0.45 };

type PillarKey = 'foundations' | 'growth' | 'beyond';

type ThreeDIconComponent = React.ForwardRefExoticComponent<
  React.ImgHTMLAttributes<HTMLImageElement> & React.RefAttributes<HTMLImageElement>
>;

interface ServiceCardItem {
  id: string;
  title: string;
  description: string;
  Icon: ThreeDIconComponent;
}

function Floating3DIcon({
  Icon,
  index,
  reducedMotion,
  sectionPtrX,
  sectionPtrY,
  localX,
  localY,
}: {
  Icon: ThreeDIconComponent;
  index: number;
  reducedMotion: boolean;
  sectionPtrX: MotionValue<number>;
  sectionPtrY: MotionValue<number>;
  localX: MotionValue<number>;
  localY: MotionValue<number>;
}) {
  const duration = 3.8 + (index % 4) * 0.45;
  const delay = index * 0.28;
  const depth = 0.85 + (index % 3) * 0.18;

  // Combine global section pointer parallax + stronger local card magnetic tracking
  const moveX = useTransform([sectionPtrX, localX], ([sx, lx]: number[]) =>
    reducedMotion ? 0 : sx * 12 * depth + lx * 11
  );
  const moveY = useTransform([sectionPtrY, localY], ([sy, ly]: number[]) =>
    reducedMotion ? 0 : sy * 9 * depth + ly * 9
  );
  const tiltY = useTransform([sectionPtrX, localX], ([sx, lx]: number[]) =>
    reducedMotion ? 0 : sx * 18 * depth + lx * 20
  );
  const tiltX = useTransform([sectionPtrY, localY], ([sy, ly]: number[]) =>
    reducedMotion ? 0 : -(sy * 14 * depth + ly * 16)
  );
  const shadowX = useTransform(moveX, (v) => v * 0.65);

  return (
    <div
      className="relative mx-auto flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center [perspective:900px]"
      aria-hidden="true"
    >
      {/* Subtle studio rim light that wakes up on hover */}
      <motion.div
        style={reducedMotion ? undefined : { x: shadowX }}
        className="pointer-events-none absolute inset-3 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14)_0%,rgba(204,255,0,0.06)_48%,transparent_75%)] opacity-55 blur-xl transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100"
      />

      {/* Outer layer: continuous Y-axis levitation + subtle idle 3D Y-axis sway */}
      <motion.div
        animate={
          reducedMotion
            ? { y: 0, rotateY: 0 }
            : {
                y: [0, -10, 0],
                rotateY: [-10, 10, -10],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                y: {
                  duration,
                  delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
                rotateY: {
                  duration: duration * 1.45,
                  delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }
        }
        style={{ transformStyle: 'preserve-3d' }}
        className="relative z-10 will-change-transform"
      >
        {/* Inner layer: mouse-pointer magnetic 3D parallax & tilt */}
        <motion.div
          style={
            reducedMotion
              ? undefined
              : {
                  x: moveX,
                  y: moveY,
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="will-change-transform"
        >
          <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
            <Icon
              alt=""
              width={76}
              height={76}
              loading="eager"
              decoding="async"
              className="size-16 sm:size-[76px] object-contain select-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.75)]"
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Grounded contact shadow synced to Y-axis float & pointer X parallax */}
      <motion.div
        style={reducedMotion ? undefined : { x: shadowX }}
        animate={
          reducedMotion
            ? { scaleX: 1, opacity: 0.4 }
            : {
                scaleX: [1, 0.72, 1],
                opacity: [0.5, 0.2, 0.5],
              }
        }
        transition={
          reducedMotion
            ? { duration: 0 }
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="pointer-events-none absolute bottom-1.5 h-2.5 w-12 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.22)_0%,transparent_72%)] blur-[3px]"
      />
    </div>
  );
}

function ServiceCard({
  service,
  index,
  reducedMotion,
  sectionPtrX,
  sectionPtrY,
}: {
  service: ServiceCardItem;
  index: number;
  reducedMotion: boolean;
  sectionPtrX: MotionValue<number>;
  sectionPtrY: MotionValue<number>;
}) {
  const rawLocalX = useMotionValue(0);
  const rawLocalY = useMotionValue(0);
  const localX = useSpring(rawLocalX, POINTER_SPRING);
  const localY = useSpring(rawLocalY, POINTER_SPRING);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawLocalX.set(Math.max(-1, Math.min(1, nx)));
    rawLocalY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleCardPointerLeave = () => {
    rawLocalX.set(0);
    rawLocalY.set(0);
  };

  return (
    <div
      onPointerMove={handleCardPointerMove}
      onPointerLeave={handleCardPointerLeave}
      className="group flex flex-col items-center text-center px-2 py-2"
    >
      <Floating3DIcon
        Icon={service.Icon}
        index={index}
        reducedMotion={reducedMotion}
        sectionPtrX={sectionPtrX}
        sectionPtrY={sectionPtrY}
        localX={localX}
        localY={localY}
      />

      <h3 className="mt-4 font-sans text-base font-bold tracking-tight text-white transition-colors duration-400 group-hover:text-[#CCFF00]">
        {service.title}
      </h3>

      <p className="mt-2 max-w-[270px] font-sans text-xs sm:text-sm leading-relaxed text-neutral-300 sm:text-neutral-400">
        {service.description}
      </p>
    </div>
  );
}

const SERVICE_PILLARS: Record<
  PillarKey,
  {
    label: string;
    subtitle: string;
    items: ServiceCardItem[];
  }
> = {
  foundations: {
    label: 'What We Do Best',
    subtitle: 'Brand & Digital Foundations',
    items: [
      {
        id: 'branding',
        title: 'Branding & Creative',
        description: 'Building memorable identities that inspire recognition and trust.',
        Icon: ColorPalette,
      },
      {
        id: 'web-ecom',
        title: 'Website & E-commerce',
        description: 'Creating digital experiences designed for growth.',
        Icon: Computer,
      },
      {
        id: 'production',
        title: 'Creative Production',
        description: 'Producing content that captures attention and tells compelling stories.',
        Icon: Camera,
      },
      {
        id: 'social',
        title: 'Social Media Marketing',
        description: 'Creating consistent social presence and digital experiences designed for growth.',
        Icon: NotifyHeart,
      },
    ],
  },
  growth: {
    label: 'Driving Growth',
    subtitle: 'Discovery & Acquisition',
    items: [
      {
        id: 'influencer',
        title: 'Influencer Marketing',
        description: 'Creating authentic partnerships that spark meaningful conversations.',
        Icon: Mic,
      },
      {
        id: 'performance',
        title: 'Performance Marketing',
        description: 'Scaling businesses through measurable advertising strategies.',
        Icon: Target,
      },
      {
        id: 'seo',
        title: 'Search Engine Optimization (SEO)',
        description: 'Helping brands get discovered by the right audience.',
        Icon: Zoom,
      },
      {
        id: 'ai-marketing',
        title: 'AI Marketing Solutions',
        description: 'Making marketing smarter through automation and intelligent insights.',
        Icon: Bulb,
      },
    ],
  },
  beyond: {
    label: 'Beyond Digital',
    subtitle: 'Retention, PR & Offline',
    items: [
      {
        id: 'email-crm',
        title: 'Email & CRM Marketing',
        description: 'Building lasting customer relationships through personalised communication.',
        Icon: Mail,
      },
      {
        id: 'pr',
        title: 'Public Relations',
        description: 'Strengthening brand credibility through strategic media exposure.',
        Icon: ChatText,
      },
      {
        id: 'media-buying',
        title: 'Media Planning & Buying',
        description: 'Maximising reach through smarter media investments from brief to reporting.',
        Icon: Chart,
      },
      {
        id: 'outdoor',
        title: 'Outdoor Advertising',
        description: 'Creating memorable brand visibility beyond digital platforms.',
        Icon: MapPin,
      },
      {
        id: 'marketplace',
        title: 'Marketplace Marketing',
        description: 'Helping brands grow across leading e-commerce marketplaces.',
        Icon: Bag,
      },
    ],
  },
};

const PILLAR_KEYS: PillarKey[] = ['foundations', 'growth', 'beyond'];

export function ElseServicesSection() {
  const [activePillar, setActivePillar] = useState<PillarKey>('foundations');
  const prefersReducedMotion = useReducedMotion();
  const current = SERVICE_PILLARS[activePillar];

  const rawSectionPtrX = useMotionValue(0);
  const rawSectionPtrY = useMotionValue(0);
  const sectionPtrX = useSpring(rawSectionPtrX, POINTER_SPRING);
  const sectionPtrY = useSpring(rawSectionPtrY, POINTER_SPRING);

  const handleSectionPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawSectionPtrX.set(Math.max(-1, Math.min(1, nx)));
    rawSectionPtrY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleSectionPointerLeave = () => {
    rawSectionPtrX.set(0);
    rawSectionPtrY.set(0);
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      onPointerMove={handleSectionPointerMove}
      onPointerLeave={handleSectionPointerLeave}
      className="relative lg:sticky lg:top-0 z-30 flex lg:min-h-screen w-full items-center bg-black text-white py-20 sm:py-24 border-t border-white/10 shadow-[0_-28px_70px_rgba(0,0,0,0.92)]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 w-full">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: SMOOTH_EASE }}
          className="text-center"
        >
          <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-neutral-400">
            Services
          </p>
          <h2
            id="services-heading"
            className="mt-3 sm:mt-4 font-sans text-[1.95rem] sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.1] text-white"
          >
            Everything your brand needs.{' '}
            <span className="font-display-serif italic font-normal text-white">
              One partner.
            </span>
          </h2>

          {/* Interactive 3-Pillar Tabs */}
          <div
            role="tablist"
            aria-label="Think360 Media service pillars"
            className="mt-8 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.03] p-1.5"
          >
            {PILLAR_KEYS.map((key) => {
              const isSelected = activePillar === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActivePillar(key)}
                  className={`min-h-[40px] cursor-pointer rounded-full px-4 sm:px-6 py-2 font-sans text-xs sm:text-sm font-bold tracking-tight transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFF00] ${
                    isSelected
                      ? 'bg-white text-black'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {SERVICE_PILLARS[key].label}
                </button>
              );
            })}
          </div>
          <p className="mt-3 font-sans text-xs sm:text-sm font-medium text-neutral-400">
            {current.subtitle}
          </p>
        </motion.div>

        {/* Borderless 3D-Icon Grid switching smoothly across all 13 capabilities */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePillar}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className={`mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 ${
              current.items.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
            } gap-y-10 sm:gap-x-8 sm:gap-y-12`}
          >
            {current.items.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={index}
                reducedMotion={Boolean(prefersReducedMotion)}
                sectionPtrX={sectionPtrX}
                sectionPtrY={sectionPtrY}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
